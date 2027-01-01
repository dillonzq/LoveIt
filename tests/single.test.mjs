import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { getHugo, root, toolEnv } from '../scripts/tools.mjs';
import { graph } from './json-ld.mjs';

const { binary } = await getHugo();
const site = mkdtempSync(path.join(os.tmpdir(), 'loveit-single-'));
test.after(() => rmSync(site, { recursive: true, force: true }));

test('pages have the look that their type or layout gives them', () => {
  const page = (params = {}) => `${JSON.stringify({ title: 'A & <b>B</b> :smile:', tags: ['one'], categories: ['two'], featuredImage: 'https://example.org/a.png', ...params })}\n## Heading\n`;
  const files = {
    'hugo.json': JSON.stringify({
      baseURL: 'https://example.org/', theme: path.basename(root), themesDir: path.dirname(root),
      disableKinds: ['taxonomy', 'term'], params: { page: { editURL: 'https://example.com/{path}', license: 'License' } },
    }),
    'content/about.md': page(),
    'content/posts/post.md': page({ date: '2025-01-01' }),
    'content/posts/undated.md': page(),
    'content/posts/one.md': page({ date: '2020-01-01', prev: '/about' }),
    'content/posts/two.md': page({ date: '2020-01-02', prev: false }),
    'content/posts/unrendered.md': page({ date: '2020-01-03', build: { render: 'never' } }),
    'content/posts/three.md': page({ date: '2020-01-04' }),
    'content/posts/plain.md': page({ type: 'page' }),
    'content/typed/page.md': page({ type: 'post' }),
    'content/notes/_index.md': '{"title": "Notes", "cascade": {"layout": "post"}}\n',
    'content/notes/note.md': page(),
    'content/notes/docs/_index.md': '{"title": "Docs", "type": "docs", "cascade": {"type": "docs"}}\n',
    'content/notes/docs/page.md': page(),
  };
  for (const [file, text] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(site, file)), { recursive: true });
    writeFileSync(path.join(site, file), text);
  }
  const result = spawnSync(binary, ['--environment', 'production', '--noBuildLock', '--panicOnWarning'], { cwd: site, env: toolEnv, encoding: 'utf8' });
  assert.equal(result.status, 0, result.stdout + result.stderr);
  const read = file => readFileSync(path.join(site, 'public', file, 'index.html'), 'utf8');

  const parts = ['docs', 'docs-breadcrumb', 'post-meta', 'featured-image', 'post-info-share', 'post-info', 'post-info-license', 'link-to-edit', 'toc'];
  const post = parts.slice(2);
  for (const [file, expected, isPost] of [
    ['about', [], false],
    ['posts/plain', [], true],
    ['posts/post', post, true],
    ['posts/undated', post, true],
    ['typed/page', post, true],
    ['notes/note', post, false],
    ['notes/docs/page', ['docs', 'docs-breadcrumb', 'post-info', 'link-to-edit', 'toc'], false],
  ]) {
    const html = read(file);
    const main = html.match(/<main.*<\/main>/s)[0];
    assert.deepEqual(parts.filter(part => main.includes(`class="${part}"`)), expected, file);
    assert.equal(main.match(/<h1[^>]*>(.*?)<\/h1>/s)[1], 'A &amp; &lt;b&gt;B&lt;/b&gt; 😄', file);
    assert.doesNotMatch(main, /0001-01-01|href=""/, file);
    assert.equal(graph(html).some(node => node['@type'] === 'BlogPosting'), isPost, file);
  }
  // The links in the head are those at the end of the page, if it has any.
  const links = (file, tag) => [...read(file).matchAll(new RegExp(`<${tag} [^>]*rel="(?:prev|next)"[^>]*>`, 'g'))].map(([link]) => link.match(/href="(?:https:\/\/example\.org)?([^"]*)"/)[1]);
  for (const [file, expected] of [
    ['posts/one', ['/about/', '/posts/two/']],
    ['posts/two', []],
    ['posts/three', ['/posts/post/']],
    ['posts/plain', []],
  ]) {
    assert.deepEqual(links(file, 'a'), expected, file);
    assert.deepEqual(links(file, 'link'), expected, file);
  }
  assert.match(read('posts/post'), /<time datetime="2025-01-01">2025-01-01<\/time>/);
  // The section keeps its list.
  assert.match(read('notes'), /class="page archive".*href="\/notes\/note\/"/s);
});
