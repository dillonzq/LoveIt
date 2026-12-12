import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { getHugo, root, toolEnv } from '../scripts/tools.mjs';

const { binary, version } = await getHugo();
const [major, minor, patch] = version.match(/v(\d+)\.(\d+)\.(\d+)/).slice(1).map(Number);
// Since Hugo 0.154.4, an alias knows the canonical output format of its page.
const canonicalAliases = major > 0 || minor > 154 || (minor === 154 && patch >= 4);
const temporary = mkdtempSync(path.join(os.tmpdir(), 'loveit-robots-'));
test.after(() => rmSync(temporary, { recursive: true, force: true }));

const content = {
  'content/posts/visible.en.md': '---\ntitle: Visible\naliases: [/old-visible/]\n---\nText.\n',
  'content/posts/visible.zh-cn.md': '---\ntitle: 可见\n---\nText.\n',
  'content/posts/hidden.en.md': '---\ntitle: Hidden\nhiddenFromSearchEngines: true\naliases: [/old-hidden/]\n---\nText.\n',
  'content/posts/hidden.zh-cn.md': '---\ntitle: 隐藏\n---\nText.\n',
  'content/posts/string.en.md': '---\ntitle: String\nhiddenFromSearchEngines: "true"\n---\nText.\n',
  'content/posts/shown.en.md': '---\ntitle: Shown\nhiddenFromSearchEngines: false\n---\nText.\n',
  'content/posts/unlisted.en.md': '---\ntitle: Unlisted\nsitemap:\n  disable: true\n---\nText.\n',
  // A page that is not rendered has no URL to list.
  'content/posts/fragment.en.md': '---\ntitle: Fragment\nbuild:\n  render: never\n---\nText.\n',
  'content/posts/fragment.zh-cn.md': '---\ntitle: 片段\nhiddenFromSearchEngines: false\nbuild:\n  render: never\n---\nText.\n',
};

function site(name, environment, { config = '', baseURL = 'https://example.org/', files = {}, languages = '[languages.en]\nweight = 1\n[languages.zh-cn]\nweight = 2' } = {}) {
  const directory = path.join(temporary, name);
  for (const [file, text] of Object.entries({ ...content, ...files })) {
    mkdirSync(path.dirname(path.join(directory, file)), { recursive: true });
    writeFileSync(path.join(directory, file), text);
  }
  writeFileSync(path.join(directory, 'hugo.toml'), [
    `baseURL = "${baseURL}"`,
    'title = "Test Site"',
    `themesDir = ${JSON.stringify(path.dirname(path.resolve(root)))}`,
    `theme = ${JSON.stringify(path.basename(path.resolve(root)))}`,
    'defaultContentLanguage = "en"',
    'enableRobotsTXT = true',
    'disableKinds = ["taxonomy", "term"]',
    config,
    languages,
  ].join('\n'));
  // Builds outside production warn that the comments, CDN and fingerprint are off.
  const args = ['--source', directory, '--environment', environment, '--noBuildLock'];
  if (environment === 'production') args.push('--panicOnWarning');
  const result = spawnSync(binary, args, { cwd: directory, env: toolEnv, encoding: 'utf8' });
  assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);
  const read = file => {
    const target = path.join(directory, 'public', file);
    // Hugo keeps the line endings of the templates, which are CRLF in a checkout with core.autocrlf.
    return existsSync(target) ? readFileSync(target, 'utf8').replaceAll('\r\n', '\n') : undefined;
  };
  return read;
}

const robots = html => [...html.matchAll(/<meta name="?robots"? content="?([^">]*)"?/g)].map(match => match[1]);
const locations = xml => [...xml.matchAll(/<loc>([^<]*)<\/loc>/g)].map(match => match[1]);
const alternates = xml => [...xml.matchAll(/<xhtml:link\s+rel="?alternate"?\s+hreflang="?([^"\s]+)"?\s+href="?([^"\s>]+)"?/g)].map(match => match[2]);
const refresh = html => html.match(/<meta http-equiv="?refresh"? content="?0; url=([^">]+)"?/)?.[1];
const hreflangs = html => [...html.split('</head>')[0].matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)]
  .map(([, lang, href]) => [lang, href]).sort();

test('each translated HTML page links itself, its translations and the default language', () => {
  const locale = major > 0 || minor >= 158 ? 'locale' : 'languageCode';
  const read = site('hreflang', 'production', {
    baseURL: 'https://example.org/blog/',
    config: 'defaultContentLanguageInSubdir = true',
    // The default language is not the first in weight order.
    languages: `[languages.en]
weight = 2
${locale} = "en-GB"
[languages.zh-cn]
weight = 1
${locale} = "zh-CN"
[languages.fr]
weight = 3`,
    files: {
      'content/posts/visible.zh-cn.md': '---\ntitle: 可见\nslug: kejian\n---\n',
      'content/posts/visible.fr.md': '---\ntitle: Visible\ncanonicalURL: https://elsewhere.example/visible/\n---\n',
      'content/posts/hidden.fr.md': '---\ntitle: Visible\n---\n',
      'content/posts/other.zh-cn.md': '---\ntitle: 其他\n---\n',
      'content/posts/other.fr.md': '---\ntitle: Autre\n---\n',
      'content/posts/shown.zh-cn.md': '---\ntitle: 链接\nbuild:\n  render: link\n---\n',
      'content/posts/shown.fr.md': '---\ntitle: JSON\noutputs: [JSON]\n---\n',
      'layouts/single.json': '{}',
    },
  });
  const english = 'https://example.org/blog/en/posts/visible/';
  const links = [['en-GB', english], ['x-default', english], ['zh-CN', 'https://example.org/blog/zh-cn/posts/kejian/']];
  assert.deepEqual(hreflangs(read('en/posts/visible/index.html')), links);
  assert.deepEqual(hreflangs(read('zh-cn/posts/kejian/index.html')), links);
  for (const file of ['en/404.html', 'fr/posts/visible/index.html', 'en/posts/hidden/index.html', 'en/posts/shown/index.html', 'en/posts/unlisted/index.html']) {
    assert.deepEqual(hreflangs(read(file)), [], file);
  }
  // No x-default when the default translation is hidden or absent.
  for (const name of ['hidden', 'other']) {
    const pair = [['fr', `https://example.org/blog/fr/posts/${name}/`], ['zh-CN', `https://example.org/blog/zh-cn/posts/${name}/`]];
    for (const lang of ['fr', 'zh-cn']) assert.deepEqual(hreflangs(read(`${lang}/posts/${name}/index.html`)), pair);
  }
});

test('production pages are indexable unless hidden from search engines', () => {
  const read = site('production', 'production');
  assert.deepEqual(robots(read('index.html')), []);
  assert.deepEqual(robots(read('posts/visible/index.html')), []);
  assert.deepEqual(robots(read('posts/shown/index.html')), []);
  assert.deepEqual(robots(read('posts/hidden/index.html')), ['noindex']);
  assert.deepEqual(robots(read('posts/string/index.html')), ['noindex']);
  assert.deepEqual(robots(read('zh-cn/posts/hidden/index.html')), []);
  assert.deepEqual(hreflangs(read('zh-cn/posts/hidden/index.html')), []);
  assert.doesNotMatch(read('posts/visible/index.html'), /noodp/);

  // An alias redirect has the robots meta tag of the page it redirects to.
  assert.equal(refresh(read('old-visible/index.html')), 'https://example.org/posts/visible/');
  assert.deepEqual(robots(read('old-visible/index.html')), []);
  assert.equal(refresh(read('old-hidden/index.html')), 'https://example.org/posts/hidden/');
  assert.deepEqual(robots(read('old-hidden/index.html')), ['noindex']);
  assert.match(read('old-visible/index.html'), /<link rel="?canonical"? href="?https:\/\/example\.org\/posts\/visible\/"?>/);
  assert.match(read('old-visible/index.html'), /<html lang="?en"?>/);

  const sitemap = read('en/sitemap.xml');
  assert.ok(locations(sitemap).includes('https://example.org/posts/visible/'));
  assert.ok(locations(sitemap).includes('https://example.org/posts/shown/'));
  assert.ok(!locations(sitemap).includes('https://example.org/posts/hidden/'));
  assert.ok(!locations(sitemap).includes('https://example.org/posts/string/'));
  assert.ok(!locations(sitemap).includes('https://example.org/posts/unlisted/'));
  assert.ok(!locations(sitemap).includes(''));
  assert.doesNotMatch(sitemap, /href=""/);
  // The translation of a hidden page is listed, without an alternate link to the hidden page.
  const chinese = read('zh-cn/sitemap.xml');
  assert.ok(locations(chinese).includes('https://example.org/zh-cn/posts/hidden/'));
  assert.ok(!alternates(chinese).includes('https://example.org/posts/hidden/'));
  assert.ok(alternates(chinese).includes('https://example.org/posts/visible/'));
  assert.deepEqual(locations(read('sitemap.xml')), ['https://example.org/en/sitemap.xml', 'https://example.org/zh-cn/sitemap.xml']);

  assert.equal(read('robots.txt'), 'User-agent: *\nDisallow:\n\nSitemap: https://example.org/sitemap.xml\n');
});


test('a site-wide default hides every page that does not show itself', () => {
  const read = site('site-default', 'production', { config: '[params.page]\nhiddenFromSearchEngines = true' });
  assert.deepEqual(robots(read('index.html')), ['noindex']);
  assert.deepEqual(robots(read('posts/visible/index.html')), ['noindex']);
  assert.deepEqual(robots(read('old-visible/index.html')), ['noindex']);
  assert.deepEqual(robots(read('posts/shown/index.html')), []);
  assert.deepEqual(locations(read('en/sitemap.xml')), ['https://example.org/posts/shown/']);
  // robots.txt still lets crawlers read the noindex tags.
  assert.equal(read('robots.txt'), 'User-agent: *\nDisallow:\n\nSitemap: https://example.org/sitemap.xml\n');
});


test('a language can hide its pages by default', () => {
  const read = site('language-default', 'production', {
    languages: '[languages.en]\nweight = 1\n[languages.zh-cn]\nweight = 2\n[languages.zh-cn.params.page]\nhiddenFromSearchEngines = true',
  });
  assert.deepEqual(robots(read('zh-cn/posts/visible/index.html')), ['noindex']);
  assert.deepEqual(robots(read('posts/visible/index.html')), []);
  assert.ok(!locations(read('zh-cn/sitemap.xml')).includes('https://example.org/zh-cn/posts/visible/'));
  // The English sitemap leaves out the alternate links to the hidden Chinese pages.
  assert.ok(!alternates(read('en/sitemap.xml')).some(url => url.includes('/zh-cn/')));
});


test('robots.txt links the sitemap index under the path of the base URL', () => {
  const read = site('subdirectory', 'production', { baseURL: 'https://example.org/project/', config: 'defaultContentLanguageInSubdir = true' });
  assert.deepEqual(locations(read('sitemap.xml')), ['https://example.org/project/en/sitemap.xml', 'https://example.org/project/zh-cn/sitemap.xml']);
  assert.equal(read('robots.txt'), 'User-agent: *\nDisallow:\n\nSitemap: https://example.org/project/sitemap.xml\n');
  // The redirect to the default language is indexable like its home page.
  assert.equal(refresh(read('index.html')), 'https://example.org/project/en/');
  assert.deepEqual(robots(read('index.html')), []);
});


test('the redirect to the default language follows a hidden home page', () => {
  const read = site('hidden-home', 'production', {
    config: 'defaultContentLanguageInSubdir = true',
    files: { 'content/_index.en.md': '---\ntitle: Home\nhiddenFromSearchEngines: true\n---\n' },
  });
  assert.deepEqual(robots(read('en/index.html')), ['noindex']);
  assert.equal(refresh(read('index.html')), 'https://example.org/en/');
  assert.deepEqual(robots(read('index.html')), ['noindex']);
});


test('robots.txt links a sitemap with another file name', () => {
  const read = site('filename', 'production', { config: '[sitemap]\nfilename = "search.xml"' });
  assert.deepEqual(locations(read('search.xml')), ['https://example.org/en/search.xml', 'https://example.org/zh-cn/search.xml']);
  assert.ok(locations(read('en/search.xml')).includes('https://example.org/posts/visible/'));
  assert.equal(read('robots.txt'), 'User-agent: *\nDisallow:\n\nSitemap: https://example.org/search.xml\n');
});


test('each host of a multihost site links its own sitemap', () => {
  const read = site('multihost', 'production', {
    config: '[sitemap]\nfilename = "search.xml"',
    languages: '[languages.en]\nweight = 1\nbaseURL = "https://en.example.org/"\n[languages.zh-cn]\nweight = 2\nbaseURL = "https://zh.example.org/"',
  });
  assert.ok(locations(read('en/search.xml')).includes('https://en.example.org/posts/visible/'));
  assert.ok(locations(read('zh-cn/search.xml')).includes('https://zh.example.org/posts/hidden/'));
  const links = [['en', 'https://en.example.org/'], ['x-default', 'https://en.example.org/'], ['zh-cn', 'https://zh.example.org/']];
  for (const file of ['en/index.html', 'zh-cn/index.html']) {
    assert.deepEqual(hreflangs(read(file)).map(([lang, href]) => [lang.toLowerCase(), href]), links);
  }
  assert.equal(read('en/robots.txt'), 'User-agent: *\nDisallow:\n\nSitemap: https://en.example.org/search.xml\n');
  assert.equal(read('zh-cn/robots.txt'), 'User-agent: *\nDisallow:\n\nSitemap: https://zh.example.org/search.xml\n');
});


test('an alias of another output format links the canonical URL as Hugo does', () => {
  const read = site('amp', 'production', {
    config: '[outputs]\npage = ["html", "amp"]',
    files: { 'layouts/single.amp.html': '<!DOCTYPE html><html><head></head><body>AMP</body></html>\n' },
  });
  const alias = read('amp/old-visible/index.html');
  assert.equal(refresh(alias), 'https://example.org/amp/posts/visible/');
  const canonical = canonicalAliases ? 'https://example.org/posts/visible/' : 'https://example.org/amp/posts/visible/';
  assert.match(alias, new RegExp(`<link rel="?canonical"? href="?${canonical.replaceAll('.', '\\.')}"?>`));
});


for (const environment of ['development', 'staging']) {
  test(`${environment} builds ask search engines not to index the site`, () => {
    const read = site(environment, environment, { config: 'defaultContentLanguageInSubdir = true' });
    for (const page of ['en/index.html', 'en/posts/visible/index.html', 'en/posts/shown/index.html', 'en/posts/hidden/index.html', 'zh-cn/index.html']) {
      assert.deepEqual(robots(read(page)), ['noindex, nofollow'], page);
    }
    // Alias redirects, including the one to the default language.
    assert.equal(refresh(read('index.html')), 'https://example.org/en/');
    assert.deepEqual(robots(read('index.html')), ['noindex, nofollow']);
    assert.equal(refresh(read('en/old-visible/index.html') ?? read('old-visible/index.html')), 'https://example.org/en/posts/visible/');
    assert.deepEqual(robots(read('en/old-visible/index.html') ?? read('old-visible/index.html')), ['noindex, nofollow']);
    // Crawlers may crawl the pages to read the tags; the sitemap is not linked.
    assert.equal(read('robots.txt'), 'User-agent: *\nDisallow:\n');
  });
}
