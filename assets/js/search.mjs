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

// The part of the text around the query, or around the fuzzy match when the query is not in it as typed.
function snippet(text, query, length, position = 0) {
    const match = text.toLocaleLowerCase().indexOf(query.toLocaleLowerCase());
    const start = Math.max(0, (match < 0 ? position : match) - Math.floor(length / 5));
    return (start ? '…' : '') + text.slice(start, start + length);
}

// The text of a section starts with its heading, which the result shows on its own line.
function withoutHeading(text = '', heading = '') {
    return heading && text.startsWith(heading) ? text.slice(heading.length).replace(/^\.?\s+/, '') : text;
}

function plainExcerpt(excerpt = '') {
    return excerpt.replace(/<\/?mark>/g, '').replace(/&(lt|gt|quot|#39|amp);/g, (_, name) => ({ lt: '<', gt: '>', quot: '"', '#39': "'", amp: '&' })[name]);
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

    // Whether a record opens at its heading instead of the top of the page. `fuzzy` tells that
    // the engine matched its section in some other way than word for word.
    opensSection({ anchor, heading, title, content }, query, fuzzy) {
        if (!anchor) return false;
        const fold = text => this.config.type === 'fuse' && this.config.fuseOpts?.isCaseSensitive ? String(text || '') : String(text || '').toLowerCase();
        const needle = fold(query);
        if (fold(heading).includes(needle)) return true;
        if (fold(title).includes(needle)) return false;
        const text = fold(`${heading} ${content}`);
        return fuzzy || needle.split(/\s+/).every(word => text.includes(word));
    }

    async search(query) {
        query = query.trim();
        if (!query) return [];
        const engine = await this.load();
        const max = this.config.maxResultLength || 10;
        const length = this.config.snippetLength || 50;
        const toRow = (item, fuzzy, position) => {
            const section = this.opensSection(item, query, fuzzy);
            const content = String(item.content || '');
            const text = withoutHeading(content, item.heading);
            return {
                page: item.uri, anchor: section ? item.anchor : '', heading: section ? item.heading : '',
                item, text, position: Math.max(0, position - (content.length - text.length)) || 0,
            };
        };
        let rows;
        if (this.config.type === 'fuse') {
            rows = engine.search(query).map(({ item, matches = [] }) => toRow(
                item,
                matches.length > 0 && matches.every(({ key }) => key === 'heading' || key === 'content'),
                matches.find(({ key }) => key === 'content')?.indices[0]?.[0],
            ));
        } else if (this.config.type === 'pagefind') {
            const response = await engine.search(query);
            const pages = await Promise.all(response.results.slice(0, max).map(result => result.data()));
            rows = pages.flatMap(page => {
                const item = { title: page.meta?.title || '', date: page.meta?.date || '' };
                // Pagefind lists the sections in the order of the page.
                const score = ({ weighted_locations: locations = [] }) => locations.reduce((sum, location) => sum + location.balanced_score, 0);
                const sections = [...page.sub_results || []].sort((a, b) => score(b) - score(a));
                if (!sections.length) return [{ page: page.url, anchor: '', heading: '', item, text: page.content || '' }];
                return sections.map(section => ({
                    page: page.url, anchor: section.anchor?.id || '', heading: section.anchor ? section.title : '',
                    // Pagefind before 1.5.0 has no plain_excerpt.
                    item, text: withoutHeading(section.plain_excerpt ?? plainExcerpt(section.excerpt), section.title),
                }));
            });
        } else {
            const { results: [{ hits }] } = await engine.search({ requests: [{
                indexName: this.config.algoliaIndex, query, offset: 0, length: max * 8,
                attributesToHighlight: [], attributesToSnippet: ['heading:1', 'content:1'],
            }] });
            // "full" also covers typos and other word forms.
            rows = hits.map(item => toRow(item, ['heading', 'content'].some(key => item._snippetResult?.[key]?.matchLevel === 'full')));
        }
        return selectRows(rows, max).map(({ page, anchor, heading, item, text, position }) => ({
            uri: anchor ? `${page}#${encodeURIComponent(anchor)}` : page,
            title: item.title, heading, date: item.date, context: snippet(text, query, length, position),
        }));
    }
}
