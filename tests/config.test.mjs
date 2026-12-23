import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { getHugo, root, toolEnv } from '../scripts/tools.mjs';

// Sites that use the theme from the repository root, with two languages and several pages each,
// so that a warning printed per page or per language would show up more than once.
const { binary } = await getHugo();
const temporary = mkdtempSync(path.join(os.tmpdir(), 'loveit-config-'));
test.after(() => rmSync(temporary, { recursive: true, force: true }));

const ids = ['params-compatibility-polyfill', 'params-compatibility-objectfit', 'params-cdn-autocompletejs']
  .map(key => `loveit-deprecated-${key}`);
// The libraries behind the deprecated keys are gone; no page may load them.
const removed = /polyfill\.min\.js|ofi\.min\.js|object-fit-images|autocomplete\.js/;

function site(name, config, files = {}) {
  const directory = path.join(temporary, name);
  const pages = {};
  for (let i = 1; i <= 3; i++) {
    for (const language of ['en', 'zh-cn']) pages[`content/posts/post-${i}.${language}.md`] = `---\ntitle: Post ${i}\n---\nText ${i}.\n`;
  }
  for (const [file, content] of Object.entries({ ...pages, ...files })) {
    mkdirSync(path.dirname(path.join(directory, file)), { recursive: true });
    writeFileSync(path.join(directory, file), content);
  }
  writeFileSync(path.join(directory, 'hugo.toml'), [
    'baseURL = "https://example.org/"',
    `themesDir = ${JSON.stringify(path.dirname(path.resolve(root)))}`,
    `theme = ${JSON.stringify(path.basename(path.resolve(root)))}`,
    'defaultContentLanguage = "en"',
    // Before the language tables, so that top-level keys stay top-level.
    config,
    '[languages.en]\nweight = 1',
    '[languages.zh-cn]\nweight = 2',
  ].join('\n'));
  return directory;
}

function build(directory, ...args) {
  const result = spawnSync(binary, ['--source', directory, '--environment', 'production', '--noBuildLock', ...args], {
    cwd: directory, env: toolEnv, encoding: 'utf8',
  });
  return { status: result.status, output: `${result.stdout}\n${result.stderr}` };
}

const count = (text, search) => text.split(search).length - 1;
const page = (directory, file) => readFileSync(path.join(directory, 'public', file), 'utf8');

test('theme defaults and explicit false values do not warn', () => {
  const directory = site('defaults', '[params.compatibility]\npolyfill = false\nobjectFit = false\n[params.cdn]\nautocompleteJS = ""');
  const { status, output } = build(directory, '--panicOnWarning');
  assert.equal(status, 0, output);
  assert.doesNotMatch(output, /loveit-deprecated/);
  assert.doesNotMatch(page(directory, 'index.html'), removed);
});

test('each deprecated key warns once per build and no longer loads anything', () => {
  const config = '[params.compatibility]\npolyfill = true\nobjectFit = true\n[params.search]\nenable = true\n'
    + '[params.cdn]\ndata = ""\nautocompleteJS = "https://cdn.example.org/autocomplete.js"';
  const directory = site('deprecated', config);
  const { status, output } = build(directory);
  assert.equal(status, 0, output);
  for (const id of ids) assert.equal(count(output, `'${id}'`), 1, `${id}\n${output}`);
  assert.equal(count(output, 'is deprecated since v0.4.2 and will be removed in v0.5.0'), 3, output);
  assert.equal(count(output, '已于 v0.4.2 弃用, 将在 v0.5.0 移除'), 3, output);
  assert.equal(count(output, 'https://hugoloveit.com/theme-documentation-basics/#deprecated-options'), 3, output);
  for (const file of ['index.html', 'zh-cn/index.html', 'posts/post-1/index.html']) {
    // The Polyfill service, object-fit-images and autocomplete.js are gone, so the old keys only warn.
    assert.doesNotMatch(page(directory, file), removed, file);
  }

  // They are warnings: builds that panic on warnings fail unless ignoreLogs silences them.
  assert.notEqual(build(directory, '--panicOnWarning').status, 0);
  const ignored = site('ignored', `ignoreLogs = ${JSON.stringify(ids)}\n${config}`);
  const quiet = build(ignored, '--panicOnWarning');
  assert.equal(quiet.status, 0, quiet.output);
  assert.doesNotMatch(quiet.output, /loveit-deprecated/);
});

test('the colors of the obsolete icons warn once and add no tags', () => {
  const config = '[params.app]\niconColor = "#5bbad5"\ntileColor = "#da532c"';
  const directory = site('icons', config);
  const { status, output } = build(directory);
  assert.equal(status, 0, output);
  for (const key of ['iconColor', 'tileColor']) {
    assert.equal(count(output, `'loveit-deprecated-params-app-${key.toLowerCase()}'`), 1, output);
    assert.equal(count(output, `LoveIt: "params.app.${key}" is deprecated since v0.4.3 and will be removed in v0.5.0.`), 1, output);
  }
  for (const file of ['index.html', 'zh-cn/index.html', 'posts/post-1/index.html']) {
    const html = page(directory, file);
    assert.doesNotMatch(html, /mask-icon|safari-pinned-tab|msapplication/, file);
    // The icons that browsers use stay.
    for (const rel of ['icon', 'apple-touch-icon', 'manifest']) assert.match(html, new RegExp(`rel="?${rel}["\\s]`), `${file} ${rel}`);
  }
});

test('search defaults to Fuse.js, and the deprecated "lunr" warns once and searches with Fuse.js', () => {
  const outputs = '[outputs]\nhome = ["HTML", "JSON"]\n';
  // From the CDN data file, or the bundled copy without one.
  const fuseURL = /fuse\.js@[^"]*\/fuse\.min\.mjs|lib\/fuse\/fuse\.min\./;
  // Other engines do not warn either.
  for (const type of [undefined, 'fuse', 'algolia', 'pagefind']) {
    const directory = site(`search-${type || 'default'}`, `${outputs}[params.search]\nenable = true${type ? `\ntype = "${type}"` : ''}`);
    const { status, output } = build(directory, '--panicOnWarning');
    assert.equal(status, 0, `${type}\n${output}`);
    assert.doesNotMatch(page(directory, 'index.html'), /lunr/i, type);
    if (!type || type === 'fuse') assert.match(page(directory, 'index.html'), fuseURL, type);
  }

  // Set for one language only, it still warns once per build.
  const lunr = site('search-lunr', `${outputs}[params.search]\nenable = true\n[languages.zh-cn.params.search]\ntype = "lunr"`);
  const { status, output } = build(lunr);
  assert.equal(status, 0, output);
  assert.equal(count(output, "'loveit-deprecated-params-search-type-lunr'"), 1, output);
  assert.equal(count(output, 'LoveIt: params.search.type = "lunr" is deprecated since v0.4.3 and will be removed in v0.5.0.'), 1, output);
  assert.equal(count(output, 'LoveIt: params.search.type = "lunr" 已于 v0.4.3 弃用, 将在 v0.5.0 移除.'), 1, output);
  for (const file of ['index.html', 'zh-cn/index.html']) {
    const html = page(lunr, file);
    assert.match(html, fuseURL, file);
    assert.match(html, /"type":"fuse"/, file);
    assert.match(html, /Search by <a href="https:\/\/www\.fusejs\.io\/"/, file);
    assert.doesNotMatch(html, /lunr/i, file);
  }
});

test('a deprecated value warns only when the key is set to it', () => {
  const table = [
    '- key: params.mode\n  value: old\n  since: 0.4.2\n  removal: 0.5.0',
    '- key: params.level\n  value: 3\n  since: 0.4.2\n  removal: 0.5.0',
    // A missing section or key never equals a value, not even false.
    '- key: params.optional.flag\n  value: false\n  since: 0.4.2\n  removal: 0.5.0',
  ].join('\n');
  const files = { 'assets/data/deprecations.yml': table };
  for (const [name, config, warned] of [
    ['value-other', '[params]\nmode = "new"\nlevel = 2', []],
    ['value-case', '[params]\nmode = "OLD"', []],
    ['value-missing', '[params.optional]\nunrelated = true', []],
    ['value-match', '[params]\nmode = "old"\nlevel = 3\n[params.optional]\nflag = false', ['params-mode-old', 'params-level-3', 'params-optional-flag-false']],
  ]) {
    const { status, output } = build(site(name, config, files));
    assert.equal(status, 0, output);
    assert.equal(count(output, 'loveit-deprecated-'), warned.length, `${name}\n${output}`);
    for (const id of warned) assert.equal(count(output, `'loveit-deprecated-${id}'`), 1, `${name}\n${output}`);
  }
  // The value matches case-sensitively; the ID keeps its dots and is lowercase, as the documentation gives it.
  const dotted = { 'assets/data/deprecations.yml': '- key: params.mode\n  value: V1.0\n  since: 0.4.2\n  removal: 0.5.0' };
  const other = build(site('value-dotted-other', '[params]\nmode = "v1.0"', dotted), '--panicOnWarning');
  assert.equal(other.status, 0, other.output);
  const loud = build(site('value-dotted', '[params]\nmode = "V1.0"', dotted), '--panicOnWarning');
  assert.notEqual(loud.status, 0);
  assert.match(loud.output, /params\.mode = "V1\.0" is deprecated/);
  assert.match(loud.output, /ignoreLogs = \['loveit-deprecated-params-mode-v1\.0'\]/);
  const silenced = build(site('value-dotted-ignored', 'ignoreLogs = ["loveit-deprecated-params-mode-v1.0"]\n[params]\nmode = "V1.0"', dotted), '--panicOnWarning');
  assert.equal(silenced.status, 0, silenced.output);
  assert.doesNotMatch(silenced.output, /loveit-deprecated/);

  // Values that do not compare reliably fail the build.
  for (const [name, value] of Object.entries({ null: 'null', map: '{ key: A }', list: '[a]' })) {
    const invalid = build(site(`value-${name}`, '[params]\nmode = "old"', {
      'assets/data/deprecations.yml': `- key: params.mode\n  value: ${value}\n  since: 0.4.2\n  removal: 0.5.0`,
    }));
    assert.notEqual(invalid.status, 0, name);
    assert.match(invalid.output, /the value of "params\.mode" must be a string, number or boolean/, name);
  }

  for (const replacement of ['params.newMode', '""']) {
    const both = site(`value-replacement-${replacement.length}`, '[params]\nmode = "old"', {
      'assets/data/deprecations.yml': `- key: params.mode\n  value: old\n  replacement: ${replacement}\n  since: 0.4.2\n  removal: 0.5.0`,
    });
    const failed = build(both);
    assert.notEqual(failed.status, 0, replacement);
    assert.match(failed.output, /"params\.mode" cannot have both a value and a replacement/, replacement);
  }
});

test('the deprecated "lightgallery" still turns the lightbox on, after the front matter and "lightbox"', () => {
  const image = '\n![Logo](/logo.png "The logo")\n';
  // Front matter: whether the lightbox is on with it when the site turns the lightbox off and on.
  const posts = { none: ['', false, true], on: ['lightbox: true\n', true, true], off: ['lightbox: false\n', false, false] };
  const old = { 'old-on': ['lightgallery: true\n', true, true], 'old-off': ['lightgallery: false\n', false, false], both: ['lightbox: true\nlightgallery: false\n', true, true] };
  const files = entries => Object.fromEntries(Object.entries(entries).map(([name, [matter]]) => [`content/posts/${name}.en.md`, `---\ntitle: ${name}\n${matter}---\n${image}`]));
  for (const [name, params, on, keys, entries] of [
    ['lightbox-unset', '', false, [], posts],
    ['lightbox-new', 'lightbox = true', true, [], posts],
    ['lightbox-old', 'lightgallery = true', true, ['params-page-lightgallery', 'front-matter-lightgallery'], { ...posts, ...old }],
    ['lightbox-both', 'lightbox = false\nlightgallery = true', false, ['params-page-lightgallery', 'front-matter-lightgallery'], { ...posts, ...old }],
  ]) {
    const directory = site(name, `[params.page]\n${params}`, files(entries));
    const { status, output } = build(directory);
    assert.equal(status, 0, output);
    assert.equal(count(output, 'loveit-deprecated-'), keys.length, `${name}\n${output}`);
    for (const key of keys) assert.equal(count(output, `'loveit-deprecated-${key}'`), 1, `${name}\n${output}`);
    for (const [post, [, whenOff, whenOn]] of Object.entries(entries)) {
      assert.equal(/"lightbox":{/.test(page(directory, `posts/${post}/index.html`)), on ? whenOn : whenOff, `${name}: ${post}`);
    }
  }

  // Links that a site's own templates and content write for lightGallery.
  const link = '<a class="lightgallery" href="/logo.png" data-sub-html="<h2>Logo</h2>">Logo</a>';
  const legacy = site('lightbox-legacy', '[params.page]\nlightbox = true', {
    'layouts/_shortcodes/logo.html': `{{ .Page.Store.SetInMap "contentAssets" "lightgallery" true }}${link}`,
    'content/posts/logo.en.md': '---\ntitle: Logo\n---\n{{< logo >}}\n',
  });
  const { status, output } = build(legacy);
  assert.equal(status, 0, output);
  assert.match(page(legacy, 'posts/logo/index.html'), /"lightbox":{/);
});

test('language params follow Hugo merging and warn once', () => {
  const directory = site('language', '[languages.zh-cn.params.compatibility]\npolyfill = true');
  const { status, output } = build(directory);
  assert.equal(status, 0, output);
  assert.equal(count(output, `'${ids[0]}'`), 1, output);
  assert.doesNotMatch(output, new RegExp(`${ids[1]}|${ids[2]}`));
  for (const file of ['index.html', 'zh-cn/index.html']) assert.doesNotMatch(page(directory, file), removed, file);
});

test('the normalized configuration maps old keys to unset new keys', () => {
  const table = [
    '- key: params.oldSection.someFlag\n  replacement: params.newSection.someFlag\n  since: 0.4.2\n  removal: 0.5.0',
    '- key: params.oldTop\n  replacement: params.newTop\n  since: 0.4.2\n  removal: 0.5.0',
    '- key: params.oldMap\n  replacement: params.newMap\n  since: 0.4.2\n  removal: 0.5.0',
    '- key: params.oldBoth\n  replacement: params.newBoth\n  since: 0.4.2\n  removal: 0.5.0\n  hint:\n    en: Custom hint.\n    zh: 自定义提示.',
    // Paths through missing sections and non-map values are unset.
    '- key: params.title.sub\n  replacement: params.newTitle\n  since: 0.4.2\n  removal: 0.5.0',
    '- key: params.missing.key\n  since: 0.4.2\n  removal: 0.5.0',
  ].join('\n');
  const show = '{{ $c := partialCached "function/config.html" .Site .Site.Language.Lang }}'
    + '{{ $c.newSection.someFlag }}|{{ $c.newsection.someflag }}|{{ $c.newSection.other }}|{{ $c.newTop }}|{{ $c.newtop }}'
    + '|{{ $c.newMap.current }}{{ $c.newMap.obsolete }}|{{ $c.newBoth }}|{{ $c.newTitle }}|{{ $c.header.desktopMode }}|{{ $c.defaultTheme }}|{{ $c.oldBoth }}\n';
  const directory = site('replacement', [
    'disableKinds = ["page", "section", "taxonomy", "term", "rss", "sitemap", "robotsTXT", "404"]',
    '[params]\ntitle = "Site"\noldTop = "top"\noldBoth = "old"\nnewBoth = "new"',
    '[params.oldSection]\nsomeFlag = "mapped"',
    '[params.newSection]\nother = "kept"',
    '[params.oldMap]\nobsolete = "obsolete"',
    '[params.newMap]\ncurrent = "current"',
    '[languages.zh-cn.params]\noldBoth = ""',
  ].join('\n'), { 'assets/data/deprecations.yml': table, 'layouts/home.html': show });
  const { status, output } = build(directory);
  assert.equal(status, 0, output);
  // Theme defaults keep their case-insensitive keys; the new key wins when both are set.
  // Mapped keys read in any case, next to the keys already in the section.
  assert.equal(page(directory, 'index.html'), 'mapped|mapped|kept|top|top|current|new||fixed|auto|old\n');
  assert.equal(page(directory, 'zh-cn/index.html'), 'mapped|mapped|kept|top|top|current|new||fixed|auto|\n');
  assert.equal(count(output, "'loveit-deprecated-params-oldsection-someflag'"), 1, output);
  assert.equal(count(output, 'Use "params.newSection.someFlag" instead.'), 1, output);
  assert.equal(count(output, '请改用 "params.newSection.someFlag".'), 1, output);
  assert.equal(count(output, 'Custom hint.'), 1, output);
  assert.equal(count(output, "'loveit-deprecated-params-oldmap'"), 1, output);
  assert.doesNotMatch(output, /params-title-sub|params-missing-key/);
});

test('a replacement under a section that does not exist fails the build', () => {
  const directory = site('absent-section', '[params]\noldFlag = true', {
    'assets/data/deprecations.yml': '- key: params.oldFlag\n  replacement: params.absentSection.flag\n  since: 0.4.2\n  removal: 0.5.0',
  });
  const { status, output } = build(directory);
  assert.notEqual(status, 0);
  assert.match(output, /the replacement "params\.absentSection\.flag" needs the section "absentsection"/);
});

test('deprecation keys and replacements must be keys under params', () => {
  for (const [name, entry] of Object.entries({
    'bad-key': '- key: config.oldFlag\n  since: 0.4.2\n  removal: 0.5.0',
    'empty-key': '- key: ""\n  replacement: params.newFlag\n  since: 0.4.2\n  removal: 0.5.0',
    'missing-key': '- replacement: params.newFlag\n  since: 0.4.2\n  removal: 0.5.0',
    'bad-replacement': '- key: params.oldFlag\n  replacement: config.newFlag\n  since: 0.4.2\n  removal: 0.5.0',
    'empty-segment': '- key: params.oldFlag\n  replacement: params..newFlag\n  since: 0.4.2\n  removal: 0.5.0',
  })) {
    const directory = site(name, '[params]\noldFlag = true', { 'assets/data/deprecations.yml': entry });
    const { status, output } = build(directory);
    assert.notEqual(status, 0, name);
    assert.match(output, /must be a key under "params\."/, name);
  }
});
