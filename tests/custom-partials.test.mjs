import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { getHugo, root, toolEnv } from '../scripts/tools.mjs';

const { binary } = await getHugo();
const site = mkdtempSync(path.join(os.tmpdir(), 'loveit-custom-partials-'));
test.after(() => rmSync(site, { recursive: true, force: true }));

test('the custom partials of a site show in their places', () => {
  const partial = name => `layouts/_partials/custom/${name}.html`;
  const files = {
    'hugo.json': JSON.stringify({ baseURL: 'https://example.org/', theme: path.basename(root), themesDir: path.dirname(root), params: { footer: { custom: '[custom]' } } }),
    'content/_index.md': 'Home.\n',
    'content/about.md': '---\ntitle: About\n---\n',
    'content/posts/_index.md': 'Posts.\n',
    'content/posts/post.md': '---\ntitle: Post\ntoc: true\n---\n## Heading\n',
    'content/posts/quiet.md': '---\ntitle: Quiet\nquiet: true\n---\n',
    [partial('head-end')]: '<meta name="custom" content="{{ .Title }}">\n',
    [partial('content-begin')]: '{{ if not .Params.quiet }}[begin {{ .Title }}]{{ end }}\n',
    [partial('content-end')]: '{{ if not .Params.quiet }}[end <i class="fas fa-heart"></i>]{{ end }}\n',
    [partial('footer-begin')]: '[footer {{ .Title }}]\n',
  };
  for (const [file, text] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(site, file)), { recursive: true });
    writeFileSync(path.join(site, file), text);
  }
  const result = spawnSync(binary, ['--environment', 'production', '--noBuildLock'], { cwd: site, env: toolEnv, encoding: 'utf8' });
  assert.equal(result.status, 0, result.stdout + result.stderr);
  const read = file => readFileSync(path.join(site, 'public', file), 'utf8');

  const order = (html, ...parts) => {
    const places = parts.map(part => html.indexOf(part));
    assert.ok(places.every((place, index) => place > (places[index - 1] ?? -1)), `${parts} at ${places}`);
  };
  order(read('posts/post/index.html'), '<meta name="custom" content="Post">', '</head>', 'id="toc-static"',
    '<div data-pagefind-ignore>[begin Post]</div>', 'class="content"', '<div data-pagefind-ignore>[end <svg', 'id="post-footer"', '[footer Post]', '[custom]', 'https://gohugo.io/');
  order(read('about/index.html'), '[begin About]', 'class="content"', '[end <svg', '[footer About]');
  // White space only: no empty elements around the content.
  assert.doesNotMatch(read('posts/quiet/index.html'), /<div data-pagefind-ignore>\s*<\/div>\s*<div (class="content"|data-pagefind-ignore><div class="post-footer")|\[(begin|end)/);
  for (const file of ['index.html', 'posts/index.html', 'tags/index.html', '404.html']) {
    order(read(file), '<meta name="custom"', '[footer ');
    assert.doesNotMatch(read(file), /\[(begin|end)/, file);
  }
});
