import engines from './search-engines.mjs';

export function escapeHTML(value = '') {
    return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}

// Where the text has the query as typed, or else its words, as [start, end].
// Letters with spaces between words match from the start of a word: "in" is not a match in "engine".
function findMatches(text, query) {
    const find = terms => {
        const source = terms.map(term => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
        return [...text.matchAll(new RegExp(source, 'gi'))].map(({ 0: match, index }) => [index, index + match.length]);
    };
    const matches = find([query]);
    if (matches.length) return matches;
    const inWord = /^[\p{Script=Latin}\p{Script=Cyrillic}\p{N}]{2}/u;
    return find(query.split(/\s+/).sort((a, b) => b.length - a.length))
        .filter(([start]) => !start || !inWord.test(text.slice(start - 1)));
}

export function highlight(text, query, tag = 'em') {
    text = String(text || '');
    if (!query) return escapeHTML(text);
    if (!['em', 'mark', 'strong', 'b', 'span'].includes(tag)) tag = 'em';
    let html = '';
    let end = 0;
    for (const [from, to] of findMatches(text, query)) {
        html += `${escapeHTML(text.slice(end, from))}<${tag}>${escapeHTML(text.slice(from, to))}</${tag}>`;
        end = to;
    }
    return html + escapeHTML(text.slice(end));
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

// One client is shared by the desktop/mobile inputs. A failed load or query can be retried.
export class SearchClient {
    constructor(config, { globals = typeof window === 'undefined' ? globalThis : window, fetcher = (...args) => fetch(...args), importer = url => import(url) } = {}) {
        this.config = config;
        this.failures = 0;
        // Browsers before Chrome 156 cache a failed module load, and Pagefind keeps a failed start, so a retry needs a distinct URL.
        const importModule = url => importer(this.failures ? `${url}${url.includes('?') ? '&' : '?'}retry=${this.failures}` : url);
        this.env = { globals, fetcher, importModule };
    }

    // The hits of the engine, which is loaded once, and again after an error.
    async query(query, max) {
        const { load, search } = engines[this.config.type];
        const loading = this.loading ??= load(this.config, this.env);
        try {
            return await search(await loading, query, this.config, max);
        } catch (error) {
            if (this.loading === loading) {
                this.loading = undefined;
                this.failures++;
            }
            throw error;
        }
    }

    fold(text) {
        text = String(text || '');
        return this.config.fuseOpts?.isCaseSensitive ? text : text.toLowerCase();
    }

    // Whether a hit opens at its heading instead of the top of the page.
    opensSection({ item: { anchor, heading, title, content }, fuzzy }, query) {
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
        const max = this.config.maxResultLength || 10;
        const length = this.config.snippetLength || 50;
        const rows = (await this.query(query, max)).map(hit => {
            const { item, starts = [] } = hit;
            const section = this.opensSection(hit, query);
            const content = String(item.content || '');
            // Without an anchor, the heading is the page title of a Pagefind result, which also has its own line.
            const text = section || !item.anchor ? withoutHeading(content, item.heading) : content;
            // Matches in the removed heading do not count.
            const offset = content.length - text.length;
            return {
                page: item.uri, anchor: section ? item.anchor : '', heading: section ? item.heading : '',
                item, text, start: starts.map(start => start - offset).find(start => start >= 0),
            };
        });
        return selectRows(rows, max).map(({ page, anchor, heading, item, text, start }) => {
            // The query as typed, or else one of its words, or where the engine found something like it.
            const typed = this.fold(text).indexOf(this.fold(query));
            const position = typed < 0 ? findMatches(text, query)[0]?.[0] ?? start ?? 0 : typed;
            return {
                uri: anchor ? `${page}#${encodeURIComponent(anchor)}` : page,
                title: item.title, heading, date: item.date, context: snippet(text, length, position),
            };
        });
    }
}
