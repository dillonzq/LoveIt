import assert from 'node:assert/strict';
import test from 'node:test';
import { SearchClient, escapeHTML, highlight } from '../assets/js/search.mjs';

test('search text and regex characters are rendered literally', () => {
    assert.equal(highlight('a <img> & a.b', 'a.b'), 'a &lt;img&gt; &amp; <em>a.b</em>');
    assert.equal(highlight('<script>', '<script>', 'script'), '<em>&lt;script&gt;</em>');
    assert.equal(highlight('a[b]', '['), 'a<em>[</em>b]');
    // The words of a query that is not found as typed, from the start of a word.
    assert.equal(highlight('Engine in 搜索设置 & search', 'search in 设置'), 'Engine <em>in</em> 搜索<em>设置</em> &amp; <em>search</em>');
    assert.equal(escapeHTML('"quoted"'), '&quot;quoted&quot;');
});

test('simultaneous first queries share one fetch and index', async () => {
    let fetches = 0;
    let indexes = 0;
    let release;
    const pending = new Promise(resolve => { release = resolve; });
    const client = new SearchClient({ type: 'fuse', fuseIndexURL: '/index.json' }, {
        fetcher: async () => { fetches++; await pending; return { ok: true, json: async () => [] }; },
        globals: { Fuse: class { constructor() { indexes++; } search() { return []; } } },
    });
    const first = client.search('alpha');
    const second = client.search('beta');
    release();
    await Promise.all([first, second]);
    assert.equal(fetches, 1);
    assert.equal(indexes, 1);
});

test('Fuse.js is imported once from fuseURL, and a failed import retries with a fresh URL', async () => {
    const imports = [];
    const client = new SearchClient({ type: 'fuse', fuseURL: '/lib/fuse/fuse.min.mjs', fuseIndexURL: '/index.json' }, {
        globals: {},
        fetcher: async () => ({ ok: true, json: async () => [{ uri: '/post/', title: 'Post', content: 'needle' }] }),
        importer: async url => {
            imports.push(url);
            // Like browsers before Chrome 156, the first URL keeps failing once its load failed.
            if (url === '/lib/fuse/fuse.min.mjs') throw new Error('offline');
            return { default: class { constructor(records) { this.records = records; } search() {
                return this.records.map(item => ({ item }));
            } } };
        },
    });
    await assert.rejects(client.search('needle'), /offline/);
    assert.deepEqual((await client.search('needle')).map(item => item.uri), ['/post/']);
    await client.search('needle');
    assert.deepEqual(imports, ['/lib/fuse/fuse.min.mjs', '/lib/fuse/fuse.min.mjs?retry=1']);
});

test('a UMD fuseURL override works through the Fuse global it sets', async () => {
    const globals = {};
    const client = new SearchClient({ type: 'fuse', fuseURL: 'https://cdn.example/fuse.js@7.0.0/dist/fuse.min.js' }, {
        globals,
        fetcher: async () => ({ ok: true, json: async () => [{ uri: '/post/', title: 'Post', content: 'needle' }] }),
        importer: async () => {
            globals.Fuse = class { constructor(records) { this.records = records; } search() {
                return this.records.map(item => ({ item }));
            } };
            return {};
        },
    });
    assert.deepEqual((await client.search('needle')).map(item => item.uri), ['/post/']);
});

test('failed index loads retry, and empty queries do not fetch', async () => {
    let calls = 0;
    const client = new SearchClient({ type: 'fuse' }, {
        fetcher: async () => (++calls === 1 ? { ok: false, status: 503 } : { ok: true, json: async () => [] }),
        globals: { Fuse: class { search() { return []; } } },
    });
    assert.deepEqual(await client.search(' '), []);
    assert.equal(calls, 0);
    await assert.rejects(client.search('alpha'), /503/);
    assert.deepEqual(await client.search('alpha'), []);
    assert.equal(calls, 2);
});

test('results keep ranking while deduplicating chunks and limiting count', async () => {
    const client = new SearchClient({ type: 'fuse', maxResultLength: 2 }, {
        fetcher: async () => ({ ok: true, json: async () => [] }),
        globals: { Fuse: class { search() {
            return ['/first/', '/first/', '/second/', '/third/'].map(uri => ({ item: { uri, title: uri, content: 'needle' } }));
        } } },
    });
    assert.deepEqual((await client.search('needle')).map(item => item.uri), ['/first/', '/second/']);
});

test('Algolia receives the query and returns plain data for safe rendering', async () => {
    let request;
    const client = new SearchClient({ type: 'algolia', algoliaIndex: 'posts', maxResultLength: 1 }, {
        globals: { 'algoliasearch/lite': { liteClient: () => ({ search: async input => {
            request = input;
            return { results: [{ hits: [{ uri: '/post/', title: '<unsafe>', content: 'needle', date: '2026-01-01' }] }] };
        } }) } },
    });
    const result = await client.search('needle');
    assert.equal(request.requests[0].query, 'needle');
    assert.equal(result[0].title, '<unsafe>');
    assert.equal(highlight(result[0].title, 'needle'), '&lt;unsafe&gt;');
});

test('results open at the section that matches, or at the top of a page whose title matches', async () => {
    const { default: Fuse } = await import(new URL('../assets/lib/fuse/fuse.min.mjs', import.meta.url).href);
    const record = (page, heading, content, meta) => ({
        uri: `/${page}/`, title: page, content: `${heading} ${content}`, ...heading && { anchor: heading.toLowerCase(), heading }, ...meta,
    });
    const search = async (query, records, options) => (await new SearchClient({ type: 'fuse', fuseIndexURL: '/index.json', fuseOpts: { ignoreLocation: true }, ...options }, {
        fetcher: async () => ({ ok: true, json: async () => records }), globals: { Fuse },
    }).search(query)).map(({ uri, heading, context }) => [uri, heading, context]);
    // The heading is not repeated in the text, and its characters are encoded in the URL.
    assert.deepEqual(await search(' 100%设置 ', [record('guide', '100%设置', 'Body.')]), [['/guide/#100%25%E8%AE%BE%E7%BD%AE', '100%设置', 'Body.']]);
    // A page title found word for word wins over sections that only resemble or mention it, but not over a heading.
    const sections = ['Node', 'Mode', 'Core'].map(heading => record('Code', heading, 'About code.'));
    assert.deepEqual((await search('code', sections)).map(([uri]) => uri), ['/Code/']);
    assert.deepEqual((await search('code', [...sections, record('Code', 'Code', 'Text.')])).map(([uri]) => uri).sort(), ['/Code/', '/Code/#code']);
    // A tag says nothing about the section; a typo in the text still finds it.
    assert.deepEqual((await search('docker', [record('page', 'Setup', 'Text.', { tags: ['docker'] })])).map(([uri]) => uri), ['/page/']);
    assert.deepEqual(await search('HTTP', [record('page', 'Setup', `http ${'x '.repeat(40)}HTTP.`)], { snippetLength: 10, fuseOpts: { ignoreLocation: true, isCaseSensitive: true } }),
        [['/page/#setup', 'Setup', '…x HTTP.']]);
    assert.deepEqual((await search('transpnder', [record('page', 'Setup', 'The transponder answers.')])).map(([uri]) => uri), ['/page/#setup']);
});

test('every page gets a row before the sections of a page fill the remaining ones, up to three', async () => {
    const hit = (page, anchor) => ({ item: { uri: `/${page}/`, title: page, anchor, heading: anchor, content: 'needle' } });
    const search = max => new SearchClient({ type: 'fuse', maxResultLength: max }, {
        fetcher: async () => ({ ok: true, json: async () => [] }),
        globals: { Fuse: class { search() { return [hit('a', '1'), hit('a', '2'), hit('b', '1'), hit('a', '3'), hit('a', '4'), hit('c', '1')]; } } },
    }).search('needle');
    const uris = async max => (await search(max)).map(item => item.uri);
    assert.deepEqual(await uris(2), ['/a/#1', '/b/#1']);
    assert.deepEqual(await uris(4), ['/a/#1', '/a/#2', '/b/#1', '/c/#1']);
    assert.deepEqual(await uris(10), ['/a/#1', '/a/#2', '/a/#3', '/b/#1', '/c/#1']);
});

test('Algolia opens a section on a full match and works with an index without headings', async () => {
    const hit = (slug, matchLevel, extra = { anchor: 'setup', heading: 'Setup' }) => ({
        uri: `/${slug}/`, title: slug, content: 'Setup Installing it.', _snippetResult: { content: { matchLevel } }, ...extra,
    });
    const client = new SearchClient({ type: 'algolia' }, { globals: { 'algoliasearch/lite': { liteClient: () => ({ search: async () => ({
        results: [{ hits: [hit('full', 'full'), hit('partial', 'partial'), hit('old', 'full', {})] }],
    }) }) } } });
    assert.deepEqual((await client.search('instaled')).map(item => item.uri), ['/full/#setup', '/partial/', '/old/']);
});

test('Algolia results show the text around the match that its snippet marks', async () => {
    const context = async value => {
        const client = new SearchClient({ type: 'algolia', snippetLength: 20 }, { globals: { 'algoliasearch/lite': { liteClient: () => ({ search: async () => ({
            results: [{ hits: [{ uri: '/page/', title: 'Page', anchor: 'setup', heading: 'Setup', content: `Setup ${'x '.repeat(20)}install a theme.`, _snippetResult: { content: { matchLevel: 'full', value } } }] }],
        }) }) } } });
        return (await client.search('installing'))[0].context;
    };
    assert.equal(await context('x x <mark>install</mark> a <mark>theme</mark>.'), '…x x install a theme.');
    // Matches in the heading, or a snippet that is not in the text, leave the start of the section.
    assert.equal(await context('<mark>Setup</mark> x x'), 'x x x x x x x x x x ');
    assert.equal(await context('<mark>gone</mark>'), 'x x x x x x x x x x ');
});

test('Pagefind sections are ordered by score and show the text around the match', async () => {
    const section = (title, id, score, excerpt) => ({ title, ...id && { anchor: { id } }, weighted_locations: [{ balanced_score: score }], excerpt });
    const client = new SearchClient({ type: 'pagefind', snippetLength: 20 }, { importer: async () => ({ options() {}, init() {}, search: async () => ({ results: [{ data: async () => ({
        url: '/page/', meta: { title: 'Page' }, content: 'Page. Text.', sub_results: [
            section('Page', undefined, 1, 'Page. Intro.'),
            section('Config', 'low', 2, `<mark>Config.</mark> Configuration ${'x '.repeat(20)}<mark>configure.</mark>`),
            section('Use <img>', 'high', 9, 'Use &lt;img&gt;. &lt;b&gt; <mark>configuring.</mark>'),
        ],
    }) }, { data: async () => ({ url: '/other/', meta: { title: 'Other' }, content: 'Text.', sub_results: [section('Only', 'only', 1, '<mark>Only.</mark>')] }) }, { data: async () => ({
        url: '/title/', meta: { title: 'Configuring it' }, sub_results: [section('Setup', 'setup', 1, 'Setup. <mark>Configuring.</mark>')],
    }) }] }) }) });
    assert.deepEqual((await client.search('configuring')).map(item => [item.uri, item.heading, item.context]), [
        ['/page/#high', 'Use <img>', '<b> configuring.'],
        ['/page/#low', 'Config', '…x x configure.'],
        ['/page/', '', 'Intro.'],
        ['/other/#only', 'Only', ''],
        ['/title/', '', '…up. Configuring.'],
    ]);
});

test('a failed query of Hugo, whose client keeps the failure, loads a new client', async () => {
    let clients = 0;
    const imports = [];
    const client = new SearchClient({ type: 'hugo', clientURL: '/client.js' }, { importer: async url => imports.push(url) && ({ createSearch: () => {
        const broken = ++clients === 1;
        return { init() {}, search: async () => {
            if (broken) throw new Error('chunk');
            return { total: 0, results: [] };
        } };
    } }) });
    await assert.rejects(client.search('text'), /chunk/);
    assert.deepEqual(await client.search('text'), []);
    assert.deepEqual(imports, ['/client.js', '/client.js?retry=1']);
});

test('with the theme defaults, the bundled Fuse.js finds a word far into the content', async () => {
    const { readFileSync } = await import('node:fs');
    // Line endings may be CRLF on some checkouts.
    const section = readFileSync(new URL('../hugo.toml', import.meta.url), 'utf8').match(/\[params\.search\.fuse\]\r?\n([\s\S]*?)\r?\n\s*\[/)[1];
    const fuseOpts = Object.fromEntries([...section.matchAll(/^\s*(\w+) = ([^\r\n]+?)\s*$/gm)].map(([, key, value]) => [key, JSON.parse(value)]));
    assert.equal(fuseOpts.ignoreLocation, true);
    const { default: Fuse } = await import(new URL('../assets/lib/fuse/fuse.min.mjs', import.meta.url).href);
    const content = `${'Lorem ipsum dolor sit amet, consectetur adipiscing elit. '.repeat(20)}The transponder answers.`;
    const client = new SearchClient({ type: 'fuse', fuseIndexURL: '/index.json', fuseOpts }, {
        fetcher: async () => ({ ok: true, json: async () => [{ uri: '/post/', title: 'Post', content }] }),
        globals: { Fuse },
    });
    const results = await client.search('transponder');
    assert.deepEqual(results.map(result => result.uri), ['/post/']);
    assert.match(results[0].context, /transponder/);
});
