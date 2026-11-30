import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import vm from 'node:vm';
import { getHugo, root, toolEnv } from '../scripts/tools.mjs';

// Parentheses and quotes are kept as written in every output: a server may route them literally.
const original = "https://medium.com/@someone/hello-%E4%BD%A0-(123)?source=rss&x='1'&lt;";
const posts = {
  // canonicalURL is read case-insensitively, as Hugo reads front matter keys; spaces around it are trimmed.
  'syndicated.md': `canonicalURL: ${JSON.stringify(` ${original} `)}\n`,
  // An escaped unreserved character elsewhere is kept as written.
  'escaped-tilde.md': 'canonicalURL: https://elsewhere.example/%7ealice/\n',
  'hidden-link.md': 'canonicalurl: https://dev.to/someone/hello\nlinkToCanonical: false\n',
  // The scheme and host in lowercase, without the default port; an empty path is "/".
  'normalized.md': 'canonicalURL: HTTPS://Blog.Example.COM:0443?p=1\n',
  'other-port.md': 'canonicalURL: http://Blog.Example.com:8080/a\n',
  // The permalink, written another way, is the permalink.
  'self.md': 'canonicalURL: HTTPS://EXAMPLE.org:443/blog/posts/self/\n',
  // The permalink of a page with a non-ASCII slug, escaped in lowercase, is the permalink.
  'lower-escapes.md': 'slug: 你好\ncanonicalURL: https://example.org/blog/posts/%e4%bd%a0%e5%a5%bd/\n',
  // Escapes elsewhere are kept as written.
  'kept-escapes.md': 'canonicalURL: https://elsewhere.example/%e4%bd%a0\n',
  'plain.md': '',
  // Pages with parentheses in their URL, as html/template writes it in an href.
  'paren.md': 'url: /paren-(x)/\ncanonicalURL: https://elsewhere.example/paren\n',
  'self-paren.md': 'url: /self-(x)/\n',
  // Its canonical link, copied from the page, names the page.
  'copied-href.md': 'url: /copied-(x)/\ncanonicalURL: https://example.org/blog/copied-%28x%29/\n',
  'empty.md': 'canonicalURL: ""\n',
  // A key with no value, as YAML reads it, is empty too.
  'null.md': 'canonicalURL:\n',
};
const invalid = {
  relative: '/posts/plain/',
  'no-scheme': 'example.com/posts/plain/',
  ftp: 'ftp://example.com/hello',
  script: 'javascript:alert(1)//example.com',
  'port-only': 'https://:8443/hello',
  'big-port': 'https://example.com:99999/hello',
  'zero-port': 'https://example.com:0/hello',
  'bracket-host': 'https://[example.com]/hello',
  // Only domain names: no IP address in brackets, valid or not.
  ipv6: 'https://[::1]/hello',
  'bad-ipv6': 'https://[1:2:3]/hello',
  'bracket-ipv4': 'https://[127.0.0.1]/hello',
  label: 'https://-example.com/hello',
  // An IPv4 address, valid or not, in any of the forms browsers read.
  ipv4: 'https://192.0.2.1/hello',
  'bad-ipv4': 'https://999.999.999.999/a',
  'hex-ipv4': 'https://example.0x1F./a',
  // An internationalized domain name is written in Punycode.
  'escaped-host': 'https://%C3%A9.example/article',
  credentials: 'https://user:secret@example.com/hello',
  fragment: 'https://example.org/blog/posts/plain/#intro',
  escape: 'https://example.com/%ZZ',
  'query-escape': 'https://example.com/a?q=%ZZ',
  'short-escape': 'https://example.com/a%4',
  space: 'https://example.com/a b',
  unicode: 'https://example.com/你好',
  quote: 'https://example.com/a"b',
  number: 42,
  zero: 0,
  false: false,
};
for (const [name, value] of Object.entries(invalid)) posts[`invalid-${name}.md`] = `canonicalURL: ${JSON.stringify(value)}\n`;

const front = (title, extra = '') => `---\ntitle: ${title}\ndate: 2025-01-01\n${extra}---\n\nText.\n`;

function build(binary, site) {
  const write = (file, content) => {
    const target = path.join(site, 'content', file);
    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(target, content);
  };
  for (const [file, frontMatter] of Object.entries(posts)) write(`posts/${file}`, front(file, frontMatter));
  // A page in three languages, whose French version is a copy of the English one.
  write('posts/both.md', front('both'));
  write('posts/both.de.md', front('both'));
  write('posts/both.fr.md', front('both', 'canonicalURL: https://example.org/blog/posts/both/\n'));
  // A page whose only translation is a copy of another page.
  write('posts/solo.md', front('solo'));
  write('posts/solo.de.md', front('solo', 'canonicalURL: https://elsewhere.example/solo\n'));
  // Two bad translations warn once each.
  write('posts/bad.md', front('bad', 'canonicalURL: nope\n'));
  write('posts/bad.de.md', front('bad', 'canonicalURL: nope\n'));
  // Only regular pages set it.
  write('_index.md', front('home', 'canonicalURL: https://elsewhere.example/\n'));
  write('posts/_index.md', front('posts', 'canonicalURL: https://elsewhere.example/posts/\n'));
  writeFileSync(path.join(site, 'hugo.toml'), [
    'baseURL = "https://example.org/blog/"',
    `theme = ${JSON.stringify(path.basename(root))}`,
    `themesDir = ${JSON.stringify(path.dirname(root))}`,
    'defaultContentLanguage = "en"',
    '[languages.en]',
    'weight = 1',
    '[languages.de]',
    'weight = 2',
    '[languages.fr]',
    'weight = 3',
    '[params.analytics]',
    'enable = true',
    '[params.analytics.goatCounter]',
    'code = "loveit"',
  ].join('\n'));
  return spawnSync(binary, ['--source', site, '--environment', 'production', '--noBuildLock'], { cwd: site, env: toolEnv, encoding: 'utf8' });
}

// One pass, so "&amp;lt;" is decoded to "&lt;", not "<".
const entities = { '&amp;': '&', '&#39;': "'", '&#43;': '+', '&#34;': '"', '&lt;': '<', '&gt;': '>' };
const decode = value => value?.replace(/&(amp|#39|#43|#34|lt|gt);/g, entity => entities[entity]);
const attribute = (html, pattern) => decode(html.match(pattern)?.slice(1).find(value => value !== undefined));
const canonical = html => attribute(html, /<link rel="?canonical"? href=(?:"([^"]*)"|([^\s>]*))/);
const ogURL = html => attribute(html, /<meta property="?og:url"? content=(?:"([^"]*)"|([^\s>]*))/);
const schema = html => JSON.parse(html.match(/<script type="?application\/ld\+json"?>(.*?)<\/script>/s)[1]);
const metaLine = html => html.match(/<span class="?post-canonical"?>(.*?)<\/span>/s)?.[1];

// Runs the script that sets the default path of GoatCounter on the settings of a site.
const goatCounter = (html, settings) => {
  const script = html.match(/<script>\s*(\(function \(own\).*?)<\/script>/s)?.[1];
  if (!script) return undefined;
  const window = settings === undefined ? {} : { goatcounter: settings };
  vm.runInNewContext(script, { window });
  return window.goatcounter.path;
};
const ownPath = html => html.match(/var own = "([^"]*)"/)?.[1];

// The <url> entries of a sitemap: the location and the hreflang links of each.
function sitemapEntries(xml) {
  return new Map([...xml.matchAll(/<url>(.*?)<\/url>/gs)].map(([, entry]) => [
    entry.match(/<loc>\s*(.*?)\s*<\/loc>/s)[1],
    Object.fromEntries([...entry.matchAll(/<xhtml:link\s+rel="alternate"\s+hreflang="([^"]*)"\s+href="([^"]*)"\s*\/>/g)].map(([, lang, href]) => [lang, href])),
  ]));
}

test('canonicalURL in the front matter replaces the permalink as the canonical URL', async () => {
  const { binary } = await getHugo();
  const temporary = mkdtempSync(path.join(os.tmpdir(), 'loveit-canonical-'));
  try {
    const site = path.join(temporary, 'site');
    const result = build(binary, site);
    assert.equal(result.status, 0, result.stderr);
    const output = result.stdout + result.stderr;
    const read = file => readFileSync(path.join(site, 'public', file), 'utf8');
    const page = (name, lang = '') => read(path.join(lang, 'posts', name, 'index.html'));
    const permalink = (name, lang = '') => `https://example.org/blog/${lang ? `${lang}/` : ''}posts/${name}/`;

    // The URL of the original, in the link, og:url and the structured data, and linked under the title.
    let html = page('syndicated');
    assert.equal(canonical(html), original);
    assert.equal(ogURL(html), original);
    assert.equal(schema(html).url, original);
    assert.deepEqual(schema(html).mainEntityOfPage, { '@type': 'WebPage', '@id': original });
    const line = metaLine(html);
    assert.ok(line, 'the post shows where it was first published');
    assert.match(line, /Originally published at <a href="?https:\/\/medium\.com\/@someone\/hello-%E4%BD%A0-\(123\)\?source=rss&amp;x=&#39;1&#39;&amp;lt;"? rel="?noopener noreferrer"? target="?_blank"?>medium\.com<\/a>/);

    // GoatCounter counts the post under its own path, not under the canonical link.
    assert.equal(goatCounter(html), '/blog/posts/syndicated/');
    // The settings of the site are kept: a path, and a callback, which gets the own path.
    assert.equal(goatCounter(html, { path: '/custom', no_onload: true }), '/custom');
    assert.equal(goatCounter(html, { path: p => `${p}?seen` })('/blog/'), '/blog/posts/syndicated/?seen');
    assert.equal(goatCounter(html, { path: () => null })('/blog/'), null);
    // An empty path, which GoatCounter does not count, is kept too.
    assert.equal(goatCounter(html, { path: '' }), '');
    assert.equal(ownPath(html), '/blog/posts/syndicated/');
    // Other pages keep the default of GoatCounter: the path of their canonical link.
    assert.equal(goatCounter(page('plain')), undefined);
    assert.equal(ownPath(page('plain')), '');
    // Its own path is the one the href of its canonical link would have without canonicalURL.
    html = read('paren-(x)/index.html');
    assert.equal(goatCounter(html), '/blog/paren-%28x%29/');
    assert.equal(ownPath(html), '/blog/paren-%28x%29/');
    assert.equal(canonical(read('self-(x)/index.html')), 'https://example.org/blog/self-%28x%29/');
    html = read('copied-(x)/index.html');
    assert.equal(canonical(html), 'https://example.org/blog/copied-%28x%29/');
    assert.equal(metaLine(html), undefined);
    assert.equal(goatCounter(html), undefined);

    // linkToCanonical: false keeps the canonical URL and hides the line.
    html = page('hidden-link');
    assert.equal(canonical(html), 'https://dev.to/someone/hello');
    assert.equal(metaLine(html), undefined);

    for (const [name, url] of [['normalized', 'https://blog.example.com/?p=1'], ['other-port', 'http://blog.example.com:8080/a'], ['kept-escapes', 'https://elsewhere.example/%e4%bd%a0'], ['escaped-tilde', 'https://elsewhere.example/%7ealice/']]) {
      html = page(name);
      assert.equal(canonical(html), url, name);
      assert.equal(ogURL(html), url, name);
      assert.equal(schema(html).url, url, name);
    }

    for (const name of ['self', 'plain', 'empty', 'null', ...Object.keys(invalid).map(key => `invalid-${key}`)]) {
      html = page(name);
      assert.equal(canonical(html), permalink(name), name);
      assert.equal(ogURL(html), permalink(name), name);
      assert.equal(schema(html).url, permalink(name), name);
      assert.equal(metaLine(html), undefined, name);
    }

    // One warning for each bad value, naming the file but not quoting the URL.
    for (const name of Object.keys(invalid)) {
      assert.match(output, new RegExp(`WARN.*The canonicalURL of "posts/invalid-${name}\\.md" \\(en\\) is not the http\\(s\\) URL`), name);
    }
    for (const [file, lang] of [['bad.md', 'en'], ['bad.de.md', 'de']]) {
      assert.match(output, new RegExp(`WARN.*The canonicalURL of "posts/${file.replaceAll('.', '\\.')}" \\(${lang}\\) is not the http\\(s\\) URL`), file);
    }
    assert.equal(output.split('is not the http(s) URL').length - 1, Object.keys(invalid).length + 2);
    assert.doesNotMatch(output, /secret/);
    assert.doesNotMatch(output, /canonicalURL of "posts\/(empty|null|plain|self|lower-escapes)/);
    const escaped = 'https://example.org/blog/posts/%E4%BD%A0%E5%A5%BD/';
    html = page('你好');
    assert.equal(canonical(html), escaped);
    assert.equal(metaLine(html), undefined);

    // The home page and sections keep their permalink, with a warning.
    for (const file of ['_index.md', 'posts/_index.md']) {
      assert.match(output, new RegExp(`WARN.*The canonicalURL of "${file.replaceAll('.', '\\.')}" \\(en\\) is ignored: only regular pages`), file);
    }
    assert.equal(canonical(read('index.html')), 'https://example.org/blog/');
    assert.equal(ogURL(read('index.html')), 'https://example.org/blog/');
    assert.equal(canonical(read('posts/index.html')), 'https://example.org/blog/posts/');

    // A page whose canonical URL is another page is left out of the sitemap.
    const english = sitemapEntries(read('en/sitemap.xml'));
    for (const name of ['syndicated', 'hidden-link', 'normalized', 'other-port', 'kept-escapes']) assert.ok(!english.has(permalink(name)), name);
    for (const name of ['self', 'plain', 'empty', 'null', 'invalid-fragment']) assert.ok(english.has(permalink(name)), name);
    assert.ok(english.has(escaped));
    assert.ok(english.has('https://example.org/blog/copied-(x)/'), 'copied-href');
    assert.ok(english.has('https://example.org/blog/'));

    // So is its hreflang link: the other translations keep theirs.
    const both = { en: permalink('both'), de: permalink('both', 'de') };
    assert.deepEqual(english.get(permalink('both')), both);
    assert.deepEqual(sitemapEntries(read('de/sitemap.xml')).get(permalink('both', 'de')), both);
    assert.ok(!sitemapEntries(read('fr/sitemap.xml')).has(permalink('both', 'fr')));
    assert.equal(canonical(page('both', 'fr')), permalink('both'));
    // A page left with no other translation in the sitemap has no hreflang links.
    assert.deepEqual(english.get(permalink('solo')), {});
    assert.ok(!sitemapEntries(read('de/sitemap.xml')).has(permalink('solo', 'de')));
  } finally {
    rmSync(temporary, { recursive: true, force: true });
  }
});

test('canonicalURL naming the permalink keeps the page when baseURL has the default port', async () => {
  const { binary } = await getHugo();
  const temporary = mkdtempSync(path.join(os.tmpdir(), 'loveit-canonical-port-'));
  try {
    const site = path.join(temporary, 'site');
    mkdirSync(path.join(site, 'content/posts'), { recursive: true });
    writeFileSync(path.join(site, 'hugo.toml'), [
      'baseURL = "https://example.org:443/blog/"',
      // Relative URLs lose the path of baseURL.
      'canonifyURLs = true',
      `theme = ${JSON.stringify(path.basename(root))}`,
      `themesDir = ${JSON.stringify(path.dirname(root))}`,
      '[params.analytics]',
      'enable = true',
      '[params.analytics.goatCounter]',
      'code = "loveit"',
    ].join('\n'));
    writeFileSync(path.join(site, 'content/posts/away.md'), front('away', 'canonicalURL: https://example.org/blog/\n'));
    // The exact permalink, the same URL without the port, and with an escaped unreserved character.
    writeFileSync(path.join(site, 'content/posts/tilde.md'), front('tilde', 'canonicalURL: https://example.org/%62log/posts/tilde/\n'));
    writeFileSync(path.join(site, 'content/posts/exact.md'), front('exact', 'canonicalURL: https://example.org:443/blog/posts/exact/\n'));
    writeFileSync(path.join(site, 'content/posts/short.md'), front('short', 'canonicalURL: https://example.org/blog/posts/short/\n'));
    const result = spawnSync(binary, ['--source', site, '--environment', 'production', '--noBuildLock'], { cwd: site, env: toolEnv, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    assert.doesNotMatch(result.stdout + result.stderr, /canonicalURL/);
    const sitemap = sitemapEntries(readFileSync(path.join(site, 'public/sitemap.xml'), 'utf8'));
    for (const name of ['exact', 'short', 'tilde']) {
      const html = readFileSync(path.join(site, 'public/posts', name, 'index.html'), 'utf8');
      const permalink = `https://example.org:443/blog/posts/${name}/`;
      assert.equal(canonical(html), permalink, name);
      assert.equal(metaLine(html), undefined, name);
      assert.ok(sitemap.has(permalink), name);
    }
    // GoatCounter keeps the path of baseURL.
    const away = readFileSync(path.join(site, 'public/posts/away/index.html'), 'utf8');
    assert.equal(goatCounter(away), '/blog/posts/away/');
    assert.equal(ownPath(away), '/blog/posts/away/');
  } finally {
    rmSync(temporary, { recursive: true, force: true });
  }
});

test('translations with the same file path in their content directories warn once each', async () => {
  const { binary } = await getHugo();
  const temporary = mkdtempSync(path.join(os.tmpdir(), 'loveit-canonical-lang-'));
  try {
    const site = path.join(temporary, 'site');
    for (const lang of ['en', 'de']) {
      mkdirSync(path.join(site, 'content', lang, 'posts'), { recursive: true });
      writeFileSync(path.join(site, 'content', lang, 'posts/shared.md'), front('shared', 'canonicalURL: nope\n'));
    }
    writeFileSync(path.join(site, 'hugo.toml'), [
      'baseURL = "https://example.org/"',
      `theme = ${JSON.stringify(path.basename(root))}`,
      `themesDir = ${JSON.stringify(path.dirname(root))}`,
      'defaultContentLanguage = "en"',
      '[languages.en]',
      'contentDir = "content/en"',
      'weight = 1',
      '[languages.de]',
      'contentDir = "content/de"',
      'weight = 2',
    ].join('\n'));
    const result = spawnSync(binary, ['--source', site, '--environment', 'production', '--noBuildLock'], { cwd: site, env: toolEnv, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    const output = result.stdout + result.stderr;
    for (const lang of ['en', 'de']) {
      assert.equal(output.split(`The canonicalURL of "posts/shared.md" (${lang}) is not the http(s) URL`).length - 1, 1, lang);
    }
  } finally {
    rmSync(temporary, { recursive: true, force: true });
  }
});
