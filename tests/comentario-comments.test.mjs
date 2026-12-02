import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { getHugo, root, toolEnv } from '../scripts/tools.mjs';

// Server URLs set in the front matter of a page, over the URL of the site, and the script URL.
const valid = {
  ipv6: ['https://[::1]:8443/', 'https://[::1]:8443/comentario.js'],
  'max-port': ['https://comments.example:65535', 'https://comments.example:65535/comentario.js'],
  // An escaped ? or # is part of the path.
  encoded: ['https://comments.example/a%3Fb%23c/', 'https://comments.example/a%3Fb%23c/comentario.js'],
};
const invalid = {
  ftp: 'ftp://comments.example',
  relative: 'comments.example',
  port: 'https://:8443',
  'big-port': 'https://comments.example:65536',
  'zero-port': 'https://comments.example:0',
  'long-port': 'https://comments.example:999999999999999999999',
  credentials: 'https://user:secret@comments.example',
  token: 'https://token-in-user@comments.example',
  query: 'https://comments.example/?key=token-in-query',
  'empty-query': 'https://comments.example/?',
  fragment: 'https://comments.example/#comments',
  'empty-fragment': 'https://comments.example/#',
  script: 'javascript:alert(1)//comments.example',
  // urls.Parse fails on a bad %-escape; the page still builds.
  escape: 'https://comments.example/%ZZ',
};

const front = (title, comment) => `---\ntitle: ${title}\ndate: 2025-01-01\n${comment ? `comment:\n${comment}` : ''}---\n\nText.\n`;
const option = (name, value) => `  comentario:\n    ${name}: ${JSON.stringify(value)}\n`;

function build(binary, site, url, pages) {
  mkdirSync(path.join(site, 'content/posts'), { recursive: true });
  for (const [name, content] of Object.entries(pages)) writeFileSync(path.join(site, 'content/posts', `${name}.md`), content);
  writeFileSync(path.join(site, 'hugo.toml'), [
    'baseURL = "https://example.org/"',
    `theme = ${JSON.stringify(path.basename(root))}`,
    `themesDir = ${JSON.stringify(path.dirname(root))}`,
    '[params.page.comment]',
    'enable = true',
    'type = "comentario"',
    '[params.page.comment.comentario]',
    `url = ${JSON.stringify(url)}`,
  ].join('\n'));
  return spawnSync(binary, ['--source', site, '--environment', 'production', '--noBuildLock'], { cwd: site, env: toolEnv, encoding: 'utf8' });
}

function pages() {
  return {
    default: front('default'),
    options: front('options', [
      '  comentario:',
      '    url: "http://comments.example:8080/comentario/"',
      // Attribute values are escaped.
      `    lang: ${JSON.stringify('zh-Hans" onload="alert(1)')}`,
      '    maxLevel: 1',
      '    liveUpdate: false',
      '    noFonts: false',
      '    cssOverride: "https://example.org/comments.css"',
      '',
    ].join('\n')),
    off: front('off', '  enable: false\n'),
    ...Object.fromEntries(Object.entries(valid).map(([name, [url]]) => [name, front(name, option('url', url))])),
    ...Object.fromEntries(Object.entries(invalid).map(([name, url]) => [name, front(name, option('url', url))])),
  };
}

const config = html => JSON.parse(html.match(/window\.config=(\{.*?\});/s)[1]);
const tag = html => html.match(/<comentario-comments\b[^>]*>/)?.[0];

test('Comentario comments load comentario.js from the server URL with the configured attributes', async () => {
  const { binary } = await getHugo();
  const temporary = mkdtempSync(path.join(os.tmpdir(), 'loveit-comentario-'));
  try {
    const site = path.join(temporary, 'site');
    const result = build(binary, site, 'https://comments.example/', pages());
    assert.equal(result.status, 0, result.stderr);
    const output = result.stdout + result.stderr;
    const page = name => readFileSync(path.join(site, 'public/posts', name, 'index.html'), 'utf8');

    // The defaults: the language of the page, nested replies, live updates and the theme fonts.
    let html = page('default');
    assert.equal(config(html).comment.comentario.source, 'https://comments.example/comentario.js');
    assert.match(html, /<div id="?comentario"? class="?comment"?><comentario-comments no-fonts="?true"?><\/comentario-comments>\s*<\/div>/);
    assert.match(html, /<noscript>\s*Please enable JavaScript to view the comments powered by <a href="?https:\/\/comentario\.app\/"?>Comentario<\/a>/);

    html = page('options');
    assert.equal(config(html).comment.comentario.source, 'http://comments.example:8080/comentario/comentario.js');
    const options = tag(html);
    assert.match(options, /\blang="zh-Hans&#34; onload=&#34;alert\(1\)"/);
    assert.match(options, /\bmax-level="?1"?/);
    assert.match(options, /\blive-update="?false"?/);
    assert.match(options, /\bcss-override="?https:\/\/example\.org\/comments\.css"?/);
    assert.doesNotMatch(options, /no-fonts|onload="|theme=/);

    for (const [name, [, source]] of Object.entries(valid)) {
      html = page(name);
      assert.equal(config(html).comment.comentario.source, source, name);
      assert.match(html, /<comentario-comments /, name);
    }

    html = page('off');
    assert.equal(tag(html), undefined);
    assert.equal(config(html).comment?.comentario, undefined);

    for (const name of Object.keys(invalid)) {
      html = page(name);
      assert.doesNotMatch(html, /id="?comentario"?|comentario-comments|comentario\.js/, name);
      assert.equal(config(html).comment?.comentario, undefined, name);
    }
    // One warning for all the bad URLs, which does not quote them: they may hold a password or a token.
    assert.match(output, /WARN.*The Comentario server URL \(comment\.comentario\.url\) is not the http\(s\) URL/);
    assert.equal(output.split('The Comentario server URL').length - 1, 1);
    assert.doesNotMatch(output, /secret|token-in/);

    // Without the URL of the server, the site builds with a single warning, not one per page.
    const missing = path.join(temporary, 'missing');
    const { status, stdout, stderr } = build(binary, missing, '', { one: front('one'), two: front('two'), three: front('three') });
    assert.equal(status, 0, stderr);
    assert.equal((stdout + stderr).split('params.page.comment.comentario.url is empty').length - 1, 1);
    assert.doesNotMatch(readFileSync(path.join(missing, 'public/posts/one/index.html'), 'utf8'), /comentario/);
  } finally {
    rmSync(temporary, { recursive: true, force: true });
  }
});
