import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { SearchClient } from '../assets/js/search.mjs';
import { getHugo, root, toolEnv } from '../scripts/tools.mjs';

const { binary, version } = await getHugo();
const minor = Number(version.match(/v0\.(\d+)/)[1]);
const temporary = mkdtempSync(path.join(os.tmpdir(), 'loveit-search-index-'));
test.after(() => rmSync(temporary, { recursive: true, force: true }));

// Builds a site with JSON in the outputs of home.
function run(name, config, files = {}) {
  const directory = path.join(temporary, name);
  for (const [file, text] of Object.entries({
    'content/posts/post.en.md': '---\ntitle: Post\n---\nSecret body text.\n',
    'content/posts/post.zh-cn.md': '---\ntitle: 文章\n---\n正文。\n',
    ...files,
  })) {
    mkdirSync(path.dirname(path.join(directory, file)), { recursive: true });
    writeFileSync(path.join(directory, file), text);
  }
  writeFileSync(path.join(directory, 'hugo.toml'), [
    'baseURL = "https://example.org/"',
    'title = "Test Site"',
    `themesDir = ${JSON.stringify(path.dirname(path.resolve(root)))}`,
    `theme = ${JSON.stringify(path.basename(path.resolve(root)))}`,
    'defaultContentLanguage = "en"',
    'disableKinds = ["taxonomy", "term"]',
    '[outputs]\nhome = ["HTML", "JSON"]',
    config,
  ].join('\n'));
  const { status, stdout, stderr } = spawnSync(binary, ['--source', directory, '--environment', 'production', '--noBuildLock', '--panicOnWarning'], {
    cwd: directory, env: toolEnv, encoding: 'utf8',
  });
  return { directory, status, output: `${stdout}\n${stderr}` };
}

// Returns the parsed index.json of each language and a reader of the published files.
function build(name, config, files) {
  const { directory, status, output } = run(name, config, files);
  assert.equal(status, 0, output);
  const read = file => readFileSync(path.join(directory, 'public', file), 'utf8');
  return { en: JSON.parse(read('index.json')), zh: JSON.parse(read('zh-cn/index.json')), read };
}

const languages = '[languages.en]\nweight = 1\n[languages.zh-cn]\nweight = 2';

test('index.json holds no content while search is off, which is the theme default', () => {
  for (const site of [build('default', languages), build('off', `[params.search]\nenable = false\n${languages}`)]) {
    assert.deepEqual([site.en, site.zh], [[], []]);
  }
});

test('index.json indexes the pages for Fuse.js and Algolia', () => {
  for (const type of ['fuse', 'algolia']) {
    const { en, zh } = build(type, `[params.search]\nenable = true\ntype = "${type}"\n${languages}`);
    assert.deepEqual(en.map(item => item.content), ['Secret body text. '], type);
    assert.deepEqual(zh.map(item => item.title), ['文章'], type);
  }
});

test('index.json gives each section down to h6 the anchor and text of its heading', () => {
  const { en } = build('sections', `[params.search]\nenable = true\n${languages}`, {
    'content/posts/post.en.md': [
      '---\ntitle: Post\ndescription: About.\n---', 'Intro.', '## 中文 `<a>` & *b*', 'One.', '### Custom {#it-s-1.2}', 'Two.',
      '#### Deep', 'Three.', '###### Deeper', 'Four.', '## Custom', 'Five.', '',
    ].join('\n\n'),
  });
  assert.deepEqual(en.map(({ objectID, anchor, heading, content }) => [objectID.replace('/posts/post/', ''), anchor, heading, content.trim()]), [
    ['', undefined, undefined, 'About.'],
    [':0:0', undefined, undefined, 'Intro.'],
    [':1:0', '中文-a--b', '中文 <a> & b', '中文 <a> & b One.'],
    [':1:1', 'it-s-1.2', 'Custom', 'Custom Two.'],
    [':1:1:1', 'deep', 'Deep', 'Deep Three.'],
    [':1:1:2', 'deeper', 'Deeper', 'Deeper Four.'],
    [':2:0', 'custom', 'Custom', 'Custom Five.'],
  ]);
  assert.ok(en.every(item => item.uri === '/posts/post/'));
});

test('the search indexes listed pages and sections with content', () => {
  const files = {
    'content/guides/_index.en.md': '---\ntitle: Guides\n---\nOverview.\n',
    'content/guides/page.en.md': '---\ntitle: Page\ndate: 2025-01-01\n---\nPage text.\n',
    'content/guides/hidden/_index.en.md': '---\ntitle: Hidden\nhiddenFromSearch: true\n---\nHidden.\n',
    'content/guides/empty/_index.en.md': '---\ntitle: Empty\n---\n',
    'content/guides/unpublished/_index.en.md': '---\ntitle: Unpublished\nbuild:\n  render: never\n---\nUnpublished.\n',
    'content/guides/unlisted.en.md': '---\ntitle: Unlisted\nbuild:\n  list: never\n---\nUnlisted.\n',
  };
  const { en } = build('section-content', `[params.search]\nenable = true\n${languages}`, files);
  // The section has no date of its own, only that of its page. Neither does the post.
  assert.deepEqual(en.map(({ title, uri, date, content }) => [title, uri, date, content.trim()]), [
    ['Page', '/guides/page/', '2025-01-01', 'Page text.'],
    ['Post', '/posts/post/', undefined, 'Secret body text.'],
    ['Guides', '/guides/', undefined, 'Overview.'],
  ]);
  const { read } = build('section-pagefind', `[params.search]\nenable = true\ntype = "pagefind"\n${languages}`, files);
  assert.match(read('guides/index.html'), /<body[^>]* data-title="?Guides"? data-date=""[^>]*>[\s\S]*<div class="single" data-pagefind-body>\s*<div class="content"><p>Overview\./);
  for (const page of ['posts', 'guides/hidden', 'guides/empty', 'guides/unlisted']) {
    const html = read(`${page}/index.html`);
    assert.match(html, /<body[^>]* data-pagefind-ignore="?all/, page);
    assert.doesNotMatch(html, /data-pagefind-body/, page);
  }
});

test('index.json holds no content for Pagefind, which builds its own index', () => {
  const { en, zh } = build('pagefind', `[params.search]\nenable = true\ntype = "pagefind"\n${languages}`);
  assert.deepEqual([en, zh], [[], []]);
});

test('a language that turns search on or off gets its own index.json', () => {
  const { en, zh } = build('per-language', [
    '[params.search]\nenable = true',
    languages,
    '[languages.zh-cn.params.search]\nenable = false',
  ].join('\n'));
  assert.equal(en.length, 1);
  assert.deepEqual(zh, []);
  const reversed = build('per-language-on', [
    '[params.search]\nenable = false',
    languages,
    '[languages.zh-cn.params.search]\nenable = true\ntype = "fuse"',
  ].join('\n'));
  assert.deepEqual(reversed.en, []);
  assert.equal(reversed.zh.length, 1);
});

test('only the pages of a language whose search is on with Pagefind are marked for Pagefind', () => {
  const pagefind = build('pagefind-per-language', [
    '[params.search]\nenable = true\ntype = "pagefind"',
    languages,
    '[languages.zh-cn.params.search]\nenable = false',
  ].join('\n'));
  assert.match(pagefind.read('posts/post/index.html'), /data-pagefind-body/);
  assert.doesNotMatch(pagefind.read('zh-cn/posts/post/index.html'), /data-pagefind-body/);
  assert.match(pagefind.read('zh-cn/posts/post/index.html'), /<body[^>]* data-pagefind-ignore="?all/);
  const fuse = build('fuse-attributes', `[params.search]\nenable = true\ntype = "fuse"\n${languages}`);
  assert.doesNotMatch(fuse.read('posts/post/index.html'), /data-pagefind-body/);
});

test('a search that could not work fails the build', () => {
  for (const [name, type, message, page = {}] of [
    // Without an index of Hugo, or with one that would show hidden pages.
    ['hugo-invalid', 'hugo', minor < 173 ? /needs Hugo 0\.173\.0 or later/ : /set enable = true in \[search\]/],
    ['unknown-type', 'pagefnd', /Unknown params\.search\.type "pagefnd"/],
    ['fuse-without-json', 'fuse', /add "JSON" to home in \[outputs\]/, { 'content/_index.en.md': '---\noutputs: [html]\n---\n' }],
  ]) {
    const { status, output } = run(name, `[params.search]\nenable = true\ntype = "${type}"\n${languages}`, page);
    assert.notEqual(status, 0, name);
    assert.match(output, message);
  }
});

test('the search finds the pages in the index of Hugo that are not hidden', { skip: minor < 173 && 'needs Hugo 0.173.0' }, async () => {
  const site = build('hugo', [
    '[params.page]\nhiddenFromSearch = true',
    '[params.search]\nenable = true\ntype = "hugo"',
    '[search]\nenable = true\nfragments = true\n[search.fields]\ntitle = 5\ncontent = 1\n"params.tags" = 2\n"params.hero.title" = 5',
    languages,
  ].join('\n'), {
    'content/posts/post.en.md': '---\ntitle: Full title\nlinkTitle: Short\ndate: 2025-01-02\ntags: [gadget]\nhiddenFromSearch: false\n---\nIntro.\n\n## Setup\n\nSetup a needle.\n',
    'content/posts/post.zh-cn.md': '---\ntitle: 文章\nhiddenFromSearch: false\n---\n## 安装\n\n安装主题。\n',
    'content/start/_index.en.md': '---\ntitle: Start\nlayout: landing\nhiddenFromSearch: false\nhero:\n  title: Welcome aboard\n---\n',
    'content/posts/unlisted.en.md': '---\ntitle: Unlisted needle\nhiddenFromSearch: false\nbuild:\n  list: never\n---\nneedle\n',
    // More hidden pages than fit in a batch of results, with a better match.
    ...Object.fromEntries(Array.from({ length: 12 }, (_, i) => [`content/posts/hidden-${i}.en.md`, '---\ntitle: Needle\n---\nneedle\n'])),
  });
  assert.deepEqual([site.en, site.zh], [[], []]);
  const search = async (home, query) => {
    const clientURL = site.read(home).match(/"?clientURL"?:\s*"([^"]+)"/)[1];
    const { createSearch } = await import(`data:text/javascript;base64,${Buffer.from(site.read(clientURL)).toString('base64')}`);
    const fetchJSON = async name => JSON.parse(site.read(path.posix.join(path.posix.dirname(clientURL), name)));
    return new SearchClient({ type: 'hugo', clientURL }, { importer: async () => ({ createSearch: () => createSearch({ fetchJSON }) }) }).search(query);
  };
  assert.deepEqual(await search('index.html', 'needle'), [{ uri: '/posts/post/#setup', title: 'Full title', heading: 'Setup', date: '2025-01-02', context: 'Setup a needle.' }]);
  for (const [home, query, uri] of [
    ['index.html', 'gadget', '/posts/post/'],
    ['index.html', 'welcome aboard', '/start/'],
    ['zh-cn/index.html', '安装主题', '/zh-cn/posts/post/#安装'],
  ]) assert.deepEqual((await search(home, query)).map(result => decodeURI(result.uri)), [uri]);
});
