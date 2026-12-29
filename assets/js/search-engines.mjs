// The search engines of `params.search.type`. Each has:
// - async load(config, { fetcher, globals, importModule }): what `search` needs, on the first query.
// - async search(engine, query, config, max): the hits in the order of the engine, with enough of them for `max` pages.
//   A hit has an `item` with `uri`, `title`, `date` and `content`, and also `anchor` and `heading` for a section,
//   whose content starts with the heading.
//   `fuzzy` tells that the engine matched the section in some way, maybe not word for word,
//   and `starts` are the positions of the matches in the content, if the engine gives them.

// The text of an excerpt of the engine, where Pagefind escapes only angle brackets, and the positions of its matches.
function parseExcerpt(excerpt = '') {
    let content = '';
    const starts = [];
    excerpt.split('<mark>').forEach((part, i) => {
        if (i) starts.push(content.length);
        content += part.replace('</mark>', '').replaceAll('&lt;', '<').replaceAll('&gt;', '>');
    });
    return { content, starts };
}

const fuse = {
    async load(config, { fetcher, globals, importModule }) {
        const [Fuse, records] = await Promise.all([
            // Fuse.js only ships ES modules. A UMD build (e.g. an old `fuseJS` CDN override) has no default export but sets `Fuse` globally.
            globals.Fuse || importModule(config.fuseURL).then(module => module.default || globals.Fuse),
            fetcher(config.fuseIndexURL).then(response => {
                if (!response.ok) throw new Error(`Search index: HTTP ${response.status}`);
                return response.json();
            }),
        ]);
        return new Fuse(records, {
            isCaseSensitive: false, minMatchCharLength: 2, threshold: 0.3,
            keys: [{ name: 'title', weight: 5 }, { name: 'heading', weight: 2 }, { name: 'tags', weight: 2 }, { name: 'categories', weight: 2 }, { name: 'content', weight: 1 }],
            ...config.fuseOpts, includeMatches: true,
        });
    },
    search: async (engine, query) => engine.search(query).map(({ item, matches = [] }) => ({
        item,
        fuzzy: matches.length > 0 && matches.every(({ key }) => key === 'heading' || key === 'content'),
        starts: matches.find(({ key }) => key === 'content')?.indices.map(([start]) => start),
    })),
};

const algolia = {
    load: async (config, { globals }) => globals['algoliasearch/lite'].liteClient(config.algoliaAppID, config.algoliaSearchKey),
    async search(engine, query, config, max) {
        const { results: [{ hits }] } = await engine.search({ requests: [{
            indexName: config.algoliaIndex, query, offset: 0, length: max * 8,
            attributesToHighlight: [], attributesToSnippet: ['heading:1', 'content:10'],
            highlightPreTag: '<mark>', highlightPostTag: '</mark>', snippetEllipsisText: '',
        }] });
        return hits.map(item => {
            const { heading, content } = item._snippetResult || {};
            const excerpt = parseExcerpt(content?.value);
            const start = String(item.content || '').indexOf(excerpt.content);
            return {
                item,
                // "full" also covers typos and other word forms.
                fuzzy: heading?.matchLevel === 'full' || content?.matchLevel === 'full',
                starts: start < 0 ? [] : excerpt.starts.map(position => start + position),
            };
        });
    },
};

const pagefind = {
    async load(config, { importModule }) {
        const module = await importModule(`${config.pagefindBasePath || '/_pagefind/'}pagefind.js`);
        await module.options({ baseUrl: config.pagefindBaseURL || '/' });
        await module.init();
        return module;
    },
    async search(engine, query, config, max) {
        const { results } = await engine.search(query);
        const pages = await Promise.all(results.slice(0, max).map(result => result.data()));
        // Pagefind lists the sections in the order of the page.
        const score = ({ weighted_locations: locations = [] }) => locations.reduce((sum, location) => sum + location.balanced_score, 0);
        return pages.flatMap(({ url: uri, meta, content, sub_results: sections = [] }) => {
            const page = { uri, title: meta?.title || '', date: meta?.date || '' };
            if (!sections.length) return [{ item: { ...page, content } }];
            return [...sections].sort((a, b) => score(b) - score(a)).map(({ anchor, title, excerpt }) => {
                const { content, starts } = parseExcerpt(excerpt);
                return { item: { ...page, anchor: anchor?.id, heading: title, content }, fuzzy: true, starts };
            });
        });
    },
};

const hugo = {
    async load(config, { importModule }) {
        const client = (await importModule(config.clientURL)).createSearch();
        await client.init();
        return client;
    },
    async search(engine, query, config, max) {
        const pages = [];
        // The index also has the pages hidden from search, so batches are read until there are
        // enough others (layouts/_build/search-meta.html).
        for (let offset = 0, total = 1; offset < total && pages.length < max; offset += max) {
            const response = await engine.search(query, { groupByPage: true, limit: max, offset });
            total = response.total;
            pages.push(...response.results.filter(page => page.meta?.visible));
        }
        return pages.flatMap(({ url: uri, meta, hits }) => hits.map(({ anchor, title, snippet }) => ({
            // A hit without an anchor is the page itself. The snippet of a section leaves out its heading.
            item: { uri, title: meta.title, date: meta.date, anchor, heading: anchor && title, content: anchor ? `${title} ${snippet}` : snippet },
            fuzzy: true,
        })));
    },
};

export default { fuse, algolia, pagefind, hugo };
