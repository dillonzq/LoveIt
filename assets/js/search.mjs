export function escapeHTML(value = '') {
    return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}

export function highlight(text, query, tag = 'em') {
    text = String(text || '');
    if (!query) return escapeHTML(text);
    if (!['em', 'mark', 'strong', 'b', 'span'].includes(tag)) tag = 'em';
    const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return text.split(new RegExp(`(${escaped})`, 'gi')).map((part, i) =>
        i % 2 ? `<${tag}>${escapeHTML(part)}</${tag}>` : escapeHTML(part)).join('');
}

// The part of the text around the match at this position.
function snippet(text, length, position) {
    const start = Math.max(0, position - Math.floor(length / 5));
    return (start ? '…' : '') + text.slice(start, start + length);
}

// The text of a section starts with its heading, which the result shows on its own line.
// Pagefind ends the heading with a period.
function withoutHeading(text, heading) {
    const rest = heading && text.startsWith(heading) ? text.slice(heading.length).match(/^\.?(?:\s+|$)(.*)/s) : null;
    return rest ? rest[1] : text;
}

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

// One row for each page first, then more sections of these pages while there is room, in the order of the engine.
// Rows of a page stay together.
function selectRows(rows, max, maxPerPage = 3) {
    const pages = new Map();
    for (const row of rows) {
        const page = pages.get(row.page) || [];
        if (!page.length && pages.size === max) continue;
        if (page.length < maxPerPage && !page.some(({ anchor }) => anchor === row.anchor)) pages.set(row.page, [...page, row]);
    }
    const groups = [...pages.values()];
    const selected = new Set(groups.map(([first]) => first));
    const candidates = new Set(groups.flat());
    for (const row of rows) {
        if (selected.size === max) break;
        if (candidates.has(row)) selected.add(row);
    }
    return groups.flat().filter(row => selected.has(row));
}

// One client is shared by the desktop/mobile inputs. A failed load can be retried.
export class SearchClient {
    constructor(config, { globals = typeof window === 'undefined' ? globalThis : window, fetcher = (...args) => fetch(...args), importer = url => import(url) } = {}) {
        this.config = config;
        this.globals = globals;
        this.fetcher = fetcher;
        this.importer = importer;
    }

    async load() {
        if (!this.loading) this.loading = this.initialize().catch(error => {
            this.loading = undefined;
            throw error;
        });
        return this.loading;
    }

    async initialize() {
        const config = this.config;
        if (config.type === 'pagefind') {
            const pagefind = await this.importer(`${config.pagefindBasePath || '/_pagefind/'}pagefind.js`);
            await pagefind.options({ baseUrl: config.pagefindBaseURL || '/' });
            await pagefind.init();
            return pagefind;
        }
        if (config.type === 'algolia') {
            return this.globals['algoliasearch/lite'].liteClient(config.algoliaAppID, config.algoliaSearchKey);
        }
        if (config.type !== 'fuse') throw new Error(`Search: unknown engine ${config.type}`);
        // Fuse.js only ships ES modules, so it is imported in parallel with the index fetch.
        // Browsers before Chrome 156 cache a failed module load, so a retry needs a distinct URL.
        const url = this.fuseImportFailures
            ? `${config.fuseURL}${config.fuseURL.includes('?') ? '&' : '?'}retry=${this.fuseImportFailures}`
            : config.fuseURL;
        const fuse = this.globals.Fuse
            ? Promise.resolve(this.globals.Fuse)
            // A UMD build (e.g. an old `fuseJS` CDN override) has no default export but sets `Fuse` globally.
            : this.importer(url).then(module => module.default || this.globals.Fuse, error => {
                this.fuseImportFailures = (this.fuseImportFailures || 0) + 1;
                throw error;
            });
        // Awaited below; this only avoids an unhandled rejection if the fetch fails first.
        fuse.catch(() => {});
        const response = await this.fetcher(config.fuseIndexURL);
        if (!response.ok) throw new Error(`Search index: HTTP ${response.status}`);
        const records = await response.json();
        return new (await fuse)(records, {
            isCaseSensitive: false, minMatchCharLength: 2, threshold: 0.3,
            keys: [{ name: 'title', weight: 5 }, { name: 'heading', weight: 2 }, { name: 'tags', weight: 2 }, { name: 'categories', weight: 2 }, { name: 'content', weight: 1 }],
            ...config.fuseOpts, includeMatches: true,
        });
    }

    fold(text) {
        text = String(text || '');
        return this.config.type === 'fuse' && this.config.fuseOpts?.isCaseSensitive ? text : text.toLowerCase();
    }

    // Whether a record opens at its heading instead of the top of the page. `fuzzy` tells that
    // the engine matched its section in some other way than word for word.
    opensSection({ anchor, heading, title, content }, query, fuzzy) {
        if (!anchor) return false;
        const needle = this.fold(query);
        if (this.fold(heading).includes(needle)) return true;
        if (this.fold(title).includes(needle)) return false;
        const text = this.fold(`${heading} ${content}`);
        return fuzzy || needle.split(/\s+/).every(word => text.includes(word));
    }

    async search(query) {
        query = query.trim();
        if (!query) return [];
        const engine = await this.load();
        const max = this.config.maxResultLength || 10;
        const length = this.config.snippetLength || 50;
        // `starts` are the positions of the matches in the content. Those in the removed heading do not count.
        // Without an anchor, the heading is the page title of a Pagefind result, which also has its own line.
        const toRow = (item, section, starts = []) => {
            const content = String(item.content || '');
            const text = section || !item.anchor ? withoutHeading(content, item.heading) : content;
            const offset = content.length - text.length;
            return {
                page: item.uri, anchor: section ? item.anchor : '', heading: section ? item.heading : '',
                item, text, position: (starts.find(start => start >= offset) ?? offset) - offset,
            };
        };
        let rows;
        if (this.config.type === 'fuse') {
            rows = engine.search(query).map(({ item, matches = [] }) => toRow(
                item,
                this.opensSection(item, query, matches.length > 0 && matches.every(({ key }) => key === 'heading' || key === 'content')),
                matches.find(({ key }) => key === 'content')?.indices.map(([start]) => start),
            ));
        } else if (this.config.type === 'pagefind') {
            const response = await engine.search(query);
            const pages = await Promise.all(response.results.slice(0, max).map(result => result.data()));
            rows = pages.flatMap(page => {
                const item = { uri: page.url, title: page.meta?.title || '', date: page.meta?.date || '' };
                // Pagefind lists the sections in the order of the page.
                const score = ({ weighted_locations: locations = [] }) => locations.reduce((sum, location) => sum + location.balanced_score, 0);
                const sections = [...page.sub_results || []].sort((a, b) => score(b) - score(a));
                if (!sections.length) return [toRow({ ...item, content: page.content }, false)];
                return sections.map(({ anchor, title, excerpt }) => {
                    const { content, starts } = parseExcerpt(excerpt);
                    const record = { ...item, anchor: anchor?.id, heading: title, content };
                    return toRow(record, this.opensSection(record, query, true), starts);
                });
            });
        } else {
            const { results: [{ hits }] } = await engine.search({ requests: [{
                indexName: this.config.algoliaIndex, query, offset: 0, length: max * 8,
                attributesToHighlight: [], attributesToSnippet: ['heading:1', 'content:10'],
                highlightPreTag: '<mark>', highlightPostTag: '</mark>', snippetEllipsisText: '',
            }] });
            rows = hits.map(item => {
                const { heading, content } = item._snippetResult || {};
                const excerpt = parseExcerpt(content?.value);
                const start = String(item.content || '').indexOf(excerpt.content);
                // "full" also covers typos and other word forms.
                const section = this.opensSection(item, query, heading?.matchLevel === 'full' || content?.matchLevel === 'full');
                return toRow(item, section, start < 0 ? [] : excerpt.starts.map(position => start + position));
            });
        }
        return selectRows(rows, max).map(({ page, anchor, heading, item, text, position }) => {
            // The query as typed, or else where the engine found something like it.
            const match = this.fold(text).indexOf(this.fold(query));
            return {
                uri: anchor ? `${page}#${encodeURIComponent(anchor)}` : page,
                title: item.title, heading, date: item.date, context: snippet(text, length, match < 0 ? position : match),
            };
        });
    }
}
