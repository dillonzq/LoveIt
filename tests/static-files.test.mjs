import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { node } from './json-ld.mjs';
import { getHugo, root, toolEnv } from '../scripts/tools.mjs';

const { binary } = await getHugo();

const body = `
![a](</images/a b.png>)
![prefixed](/blog/images/cover.png)
![other site](/other.png)
![directory](/folder)
![colon](/a:b.png)

[pdf](/file.pdf?a=1#b) {{< link "/file.pdf" "shortcode" >}}

{{< image src="/images/cover.png" src_l="/images/large.png" alt="shortcode" >}}

{{< music url="/song.mp3" cover="/images/cover.png" >}}
`;

function build(t, config) {
  const site = mkdtempSync(path.join(os.tmpdir(), 'loveit-static-'));
  t.after(() => rmSync(site, { recursive: true, force: true }));
  const write = (file, content) => {
    mkdirSync(path.dirname(path.join(site, file)), { recursive: true });
    writeFileSync(path.join(site, file), content);
  };
  for (const file of ['images/cover.png', 'images/a b.png', 'images/large.png', 'folder/x', 'a:b.png', 'file.pdf', 'song.mp3']) write(`static/${file}`, '');
  write('content/posts/a.md', `---\ntitle: A\ndate: 2025-01-01\nauthor: alice\nfeaturedImage: /images/cover.png\n---\n${body}`);
  write('hugo.json', JSON.stringify({
    baseURL: 'https://example.org/blog/', theme: path.basename(root), themesDir: path.dirname(root),
    outputs: { page: ['html', 'markdown'] },
    params: { authors: { alice: { name: 'Alice', avatar: '/images/cover.png' } } },
    ...config,
  }));
  const { status, stdout, stderr } = spawnSync(binary, ['--source', site, '--environment', 'production', '--noBuildLock'], { cwd: site, env: toolEnv, encoding: 'utf8' });
  assert.equal(status, 0, `${stdout}\n${stderr}`);
  return file => readFileSync(path.join(site, 'public', file), 'utf8');
}

const images = html => [...html.matchAll(/<img[^>]* src="([^"]*)"/g)].map(match => match[1]);

test('files under static/ get the base path of the site', t => {
  const read = build(t);
  const html = read('posts/a/index.html');
  const cover = '/blog/images/cover.png';
  // The avatar, the featured image, then the images of the content.
  assert.deepEqual(images(html), [cover, cover, '/blog/images/a%20b.png', cover, '/other.png', '/folder', '/blog/a:b.png', cover]);
  assert.match(html, /class="lightbox-link" href="\/blog\/images\/large\.png"/);
  assert.match(html, /href="\/blog\/file\.pdf\?a=1#b"/);
  assert.match(html, /<audio[^>]* src="\/blog\/song\.mp3"/);
  assert.match(html, /&#34;cover&#34;:&#34;\/blog\/images\/cover\.png&#34;/);
  assert.match(html, /<meta property="og:image" content="https:\/\/example\.org\/blog\/images\/cover\.png">/);
  assert.match(JSON.stringify(node(html, 'BlogPosting').image), /"https:\/\/example\.org\/blog\/images\/cover\.png"/);
  assert.match(read('posts/a/index.md'), /!\[shortcode\]\(https:\/\/example\.org\/blog\/images\/cover\.png\)/);
  assert.ok(images(read('index.html')).includes(cover));
});

test('canonifyURLs adds the base path of files under static/ once', t => {
  const read = build(t, { canonifyURLs: true });
  const html = read('posts/a/index.html');
  assert.equal(images(html)[1], 'https://example.org/blog/images/cover.png');
  // Hugo does not rewrite the options of the player and the Markdown version.
  assert.match(html, /&#34;cover&#34;:&#34;\/blog\/images\/cover\.png&#34;/);
  assert.match(read('posts/a/index.md'), /\[shortcode\]\(https:\/\/example\.org\/blog\/file\.pdf\)/);
  const escaped = build(t, { canonifyURLs: true, baseURL: 'https://example.org/caf%C3%A9/' })('posts/a/index.html');
  assert.equal(images(escaped)[1], 'https://example.org/caf%C3%A9/images/cover.png');
});
