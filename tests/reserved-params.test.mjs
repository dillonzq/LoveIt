import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { getHugo, root, toolEnv } from '../scripts/tools.mjs';

// Front matter fields such as title and description, read without .Params: Hugo 0.172.0 and
// later warn on .Params.title, which fails a build with --panicOnWarning.
// Chinese by default, so a translated name differs from the English title Hugo generates;
// in English, the posts section and the categories taxonomy set their own titles.
const { binary } = await getHugo();
const directory = mkdtempSync(path.join(os.tmpdir(), 'loveit-reserved-params-'));
test.after(() => rmSync(directory, { recursive: true, force: true }));

const post = '---\ntitle: Post\ntags: [one]\ncategories: [two]\n---\n';
const files = {
  'hugo.toml': [
    'baseURL = "https://example.org/"',
    'defaultContentLanguage = "zh-cn"',
    'title = "Site"',
    `themesDir = ${JSON.stringify(path.dirname(path.resolve(root)))}`,
    `theme = ${JSON.stringify(path.basename(path.resolve(root)))}`,
    '[languages.zh-cn]',
    '  weight = 1',
    '[languages.en]',
    '  weight = 2',
    '[params]',
    '  description = "Site description"',
  ].join('\n'),
  'content/posts/post.md': post,
  'content/posts/described.md': '---\ntitle: Described\ndescription: Page description\n---\n',
  'content/notes/_index.md': '---\ndescription: Notes\n---\n',
  'content/notes/post.md': post,
  'content/guides/_index.md': '---\ntitle: 手册\n---\n',
  'content/guides/post.md': post,
  'content/tags/_index.md': '---\ntitle: 话题\n---\n',
  'content/posts/post.en.md': post,
  'content/posts/_index.en.md': '---\ntitle: Articles\n---\n',
  'content/categories/_index.en.md': '---\ntitle: Topics\n---\n',
};
for (const [file, content] of Object.entries(files)) {
  mkdirSync(path.dirname(path.join(directory, file)), { recursive: true });
  writeFileSync(path.join(directory, file), content);
}

let build;
test.before(() => {
  build = spawnSync(binary, ['--source', directory, '--environment', 'production', '--noBuildLock', '--panicOnWarning'], {
    cwd: directory, env: toolEnv, encoding: 'utf8',
  });
});
const read = file => {
  assert.equal(build.status, 0, `${build.stdout}\n${build.stderr}`);
  return readFileSync(path.join(directory, 'public', file), 'utf8');
};

test('list pages show the front matter title, or else the translated name', () => {
  // The heading and the HTML title of a page, and the title and description of an RSS feed.
  const html = file => [read(file).match(/<h1 class="?single-title[^>]*>([^<]*)</)[1], read(file).match(/<title>([^<]*)</)[1]];
  const rss = file => [read(file).match(/<title>([^<]*)</)[1], read(file).match(/<description>([^<]*)</)[1]];
  assert.deepEqual(html('posts/index.html'), ['所有文章', '所有文章 - Site']);
  assert.deepEqual(html('notes/index.html'), ['所有notes', '所有notes - Site']);
  assert.deepEqual(html('guides/index.html'), ['所有手册', '所有手册 - Site']);
  assert.deepEqual(html('tags/index.html'), ['所有话题', '所有话题 - Site']);
  assert.deepEqual(html('categories/index.html'), ['所有分类', '所有分类 - Site']);
  assert.deepEqual(rss('posts/index.xml'), ['所有文章 - Site', '所有文章 | Site']);
  assert.deepEqual(html('en/posts/index.html'), ['All Articles', 'All Articles - Site']);
  assert.deepEqual(html('en/categories/index.html'), ['All Topics', 'All Topics - Site']);
  assert.deepEqual(rss('en/posts/index.xml'), ['All Articles - Site', 'All Articles | Site']);
});

test('the meta description is the front matter description, or else the site description', () => {
  const description = file => read(file).match(/<meta name="?Description"? content="([^"]*)"/)[1];
  assert.equal(description('posts/described/index.html'), 'Page description');
  assert.equal(description('posts/post/index.html'), 'Site description');
  assert.equal(description('notes/index.html'), 'Notes');
});
