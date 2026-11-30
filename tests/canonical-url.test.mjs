import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { getHugo, root, toolEnv } from '../scripts/tools.mjs';

const original = 'https://medium.com/@someone/hello-123?source=rss&x=1';
const posts = {
  // canonicalURL is read case-insensitively, as Hugo reads front matter keys.
  'syndicated.md': `canonicalURL: ${JSON.stringify(` ${original} `)}\n`,
  'hidden-link.md': 'canonicalurl: https://dev.to/someone/hello\nlinkToCanonical: false\n',
  'plain.md': '',
  'empty.md': 'canonicalURL: ""\n',
};
const invalid = {
  relative: '/posts/plain/',
  'no-scheme': 'example.com/posts/plain/',
  ftp: 'ftp://example.com/hello',
  script: 'javascript:alert(1)//example.com',
  port: 'https://:8443/hello',
  credentials: 'https://user:secret@example.com/hello',
  escape: 'https://example.com/%ZZ',
  number: 42,
};
for (const [name, value] of Object.entries(invalid)) posts[`invalid-${name}.md`] = `canonicalURL: ${JSON.stringify(value)}\n`;

function build(binary, site) {
  for (const [file, frontMatter] of Object.entries(posts)) {
    const target = path.join(site, 'content/posts', file);
    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(target, `---\ntitle: ${file}\ndate: 2025-01-01\n${frontMatter}---\n\nText.\n`);
  }
  // A translated page whose translation is a copy of another page.
  writeFileSync(path.join(site, 'content/posts/both.md'), '---\ntitle: both\ndate: 2025-01-01\n---\n\nText.\n');
  writeFileSync(path.join(site, 'content/posts/both.fr.md'), '---\ntitle: both\ndate: 2025-01-01\ncanonicalURL: https://example.org/blog/posts/both/\n---\n\nTexte.\n');
  writeFileSync(path.join(site, 'hugo.toml'), [
    'baseURL = "https://example.org/blog/"',
    `theme = ${JSON.stringify(path.basename(root))}`,
    `themesDir = ${JSON.stringify(path.dirname(root))}`,
    'defaultContentLanguage = "en"',
    '[languages.en]',
    'weight = 1',
    '[languages.fr]',
    'weight = 2',
  ].join('\n'));
  return spawnSync(binary, ['--source', site, '--environment', 'production', '--noBuildLock'], { cwd: site, env: toolEnv, encoding: 'utf8' });
}

const attribute = (html, pattern) => html.match(pattern)?.slice(1).find(value => value !== undefined);
const canonical = html => attribute(html, /<link rel="?canonical"? href=(?:"([^"]*)"|([^\s>]*))/);
const ogURL = html => attribute(html, /<meta property="?og:url"? content=(?:"([^"]*)"|([^\s>]*))/);
const schema = html => JSON.parse(html.match(/<script type="?application\/ld\+json"?>(.*?)<\/script>/s)[1]);
const metaLine = html => html.match(/<span class="?post-canonical"?>(.*?)<\/span>/s)?.[1];
const unescape = value => value?.replaceAll('&amp;', '&').replaceAll('&#43;', '+');

test('canonicalURL in the front matter replaces the permalink as the canonical URL', async () => {
  const { binary } = await getHugo();
  build.binary = binary;
  const temporary = mkdtempSync(path.join(os.tmpdir(), 'loveit-canonical-'));
  try {
    const site = path.join(temporary, 'site');
    const result = build(binary, site);
    assert.equal(result.status, 0, result.stderr);
    const output = result.stdout + result.stderr;
    const page = (name, lang = '') => readFileSync(path.join(site, 'public', lang, 'posts', name, 'index.html'), 'utf8');
    const permalink = name => `https://example.org/blog/posts/${name}/`;

    // The trimmed URL of the original, in the link, og:url and the structured data, and linked under the title.
    let html = page('syndicated');
    assert.equal(unescape(canonical(html)), original);
    assert.equal(unescape(ogURL(html)), original);
    assert.equal(schema(html).url, original);
    assert.deepEqual(schema(html).mainEntityOfPage, { '@type': 'WebPage', '@id': original });
    const line = metaLine(html);
    assert.ok(line, 'the post shows where it was first published');
    assert.match(line, /Originally published at <a href="?https:\/\/medium\.com\/@someone\/hello-123\?source=rss&amp;x=1"? target="?_blank"? rel="?noopener noreferrer ?"?>medium\.com<\/a>/);

    // linkToCanonical: false keeps the canonical URL and hides the line.
    html = page('hidden-link');
    assert.equal(canonical(html), 'https://dev.to/someone/hello');
    assert.equal(metaLine(html), undefined);

    for (const name of ['plain', 'empty', ...Object.keys(invalid).map(key => `invalid-${key}`)]) {
      html = page(name);
      assert.equal(canonical(html), permalink(name), name);
      assert.equal(ogURL(html), permalink(name), name);
      assert.equal(schema(html).url, permalink(name), name);
      assert.equal(metaLine(html), undefined, name);
    }

    // One warning for each bad URL, naming the page but not quoting the URL.
    for (const name of Object.keys(invalid)) {
      assert.match(output, new RegExp(`WARN.*The canonicalURL of "/posts/invalid-${name}" is not the http\\(s\\) URL`), name);
    }
    assert.equal(output.split('The canonicalURL of').length - 1, Object.keys(invalid).length);
    assert.doesNotMatch(output, /secret/);

    // A page whose canonical URL is another page is not in the sitemap, nor in the hreflang links of its translations.
    const sitemap = readFileSync(path.join(site, 'public/en/sitemap.xml'), 'utf8');
    for (const name of ['syndicated', 'hidden-link', 'invalid-ftp']) {
      assert.equal(sitemap.includes(`<loc>${permalink(name)}</loc>`), name !== 'syndicated' && name !== 'hidden-link', name);
    }
    // Its translation keeps its entry, without hreflang links: no other version is in the sitemap.
    const both = sitemap.match(new RegExp(`<url>\\s*<loc>${permalink('both')}</loc>(.*?)</url>`, 's'))?.[1];
    assert.ok(both !== undefined, 'the English page is in the sitemap');
    assert.doesNotMatch(both, /xhtml:link/);
    // Other translated pages keep both hreflang links.
    assert.match(sitemap, /hreflang="?fr"?\s+href="?https:\/\/example\.org\/blog\/fr\/posts\/"?/);
    const french = readFileSync(path.join(site, 'public/fr/sitemap.xml'), 'utf8');
    assert.doesNotMatch(french, /posts\/both/);
    assert.equal(canonical(page('both', 'fr')), permalink('both'));
  } finally {
    rmSync(temporary, { recursive: true, force: true });
  }
});
