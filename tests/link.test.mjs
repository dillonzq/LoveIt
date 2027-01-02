import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { getHugo, root, toolEnv } from '../scripts/tools.mjs';

const { binary } = await getHugo();

// Each destination, and its URL on a Chinese page of a site in /blog/ (as written without one).
const links = [
  ['/', '/blog/zh-cn/'],
  ['/docs/', '/blog/zh-cn/docs/'],
  ['/docs?a=1#b', '/blog/zh-cn/docs/?a=1#b'],
  ['/文档/', '/blog/zh-cn/%E6%96%87%E6%A1%A3/'],
  // Hugo publishes the file once, for both languages.
  ['a.zip?a=1#b', '/blog/posts/a/a.zip?a=1#b'],
  // content/moved.md has another URL, and another page has this one.
  ['/moved/'],
  ['/docs/index.md'],
  ['/never/'],
  ['/english/'],
  ['/file.pdf'],
  ['/docs%2Fapi/'],
  // Has the base path, although there is a page content/blog/docs.md
  ['/blog/docs/'],
  ['https://example.com/docs/'],
  ['//example.com/docs/'],
  ['file:///docs/'],
  ['../docs/'],
  ['#docs'],
];

function build(t, baseURL) {
  const site = mkdtempSync(path.join(os.tmpdir(), 'loveit-link-'));
  t.after(() => rmSync(site, { recursive: true, force: true }));
  const write = (file, content) => {
    mkdirSync(path.dirname(path.join(site, file)), { recursive: true });
    writeFileSync(path.join(site, file), content);
  };
  const body = links.map(([link], index) => `[m${index}](${link}) {{< link "${link}" "s${index}" >}}`).join('\n\n');
  const more = '\n\n[file](../../docs/api.md?a=1#b) [language](/zh-cn/docs/) [heading](../../docs/api.md#My%20Heading) [id](../../docs/api.md#MyID) [own](#Own%20Heading)\n\n## Own Heading\n\n{{< card href="/docs/" >}}\n\n{{< card href="../../docs/api/" >}}\n\n{{< card href="../../docs/new/" >}}\n';
  for (const language of ['en', 'zh-cn']) {
    const page = (file, params = '', content = '') => write(`content/${file}.${language}.md`, `---\n${params.startsWith('title:') ? '' : `title: ${file}\n`}${params}---\n${content}`);
    for (const file of ['文档', 'blog/docs', 'zh-cn/docs']) page(file);
    page('docs/api', '', '## My Heading\n\n## Other {#MyID}\n\n```sh\n# MyID\n```\n');
    page('moved', 'url: /elsewhere/\n');
    page('taken', 'url: /moved/\n');
    page('docs/_index', `title: Docs ${language}\ndescription: Own *text*\n`);
    page('docs/old', 'slug: new\n');
    page('never', 'build:\n  render: never\n');
    page('posts/a/index', '', body + more);
  }
  write('content/english.en.md', '---\ntitle: English\n---\n');
  write('content/posts/a/a.zip', '');
  write('hugo.json', JSON.stringify({
    baseURL, theme: path.basename(root), themesDir: path.dirname(root),
    languages: { en: { weight: 1 }, 'zh-cn': { weight: 2 } },
    outputs: { page: ['html', 'markdown'] },
  }));
  const { status, stdout, stderr } = spawnSync(binary, ['--source', site, '--environment', 'production', '--noBuildLock'], { cwd: site, env: toolEnv, encoding: 'utf8' });
  assert.equal(status, 0, `${stdout}\n${stderr}`);
  const read = file => readFileSync(path.join(site, 'public', file), 'utf8');
  return directory => {
    const [html, markdown] = ['index.html', 'index.md'].map(file => read(`${directory}posts/a/${file}`));
    const href = text => html.match(new RegExp(`<a href="?([^" >]*)[^>]*>${text}</a>`))[1];
    return {
      html,
      href,
      urls: links.map((_, index) => [href(`m${index}`), href(`s${index}`), markdown.match(new RegExp(`\\[s${index}\\]\\(([^)]*)\\)`))[1]]),
    };
  };
}

test('root-relative links to pages get the base path and the language', t => {
  const { html, href, urls } = build(t, 'https://example.org/blog/')('zh-cn/');
  const page = 'https://example.org/blog/zh-cn/posts/a/';
  assert.deepEqual(urls, links.map(([link, url = link]) => [url, url, new URL(url, page).href]));
  assert.equal(href('file'), '/blog/zh-cn/docs/api/?a=1#b');
  // The text of a heading becomes its ID.
  assert.equal(href('heading'), '/blog/zh-cn/docs/api/#my-heading');
  assert.equal(href('id'), '/blog/zh-cn/docs/api/#MyID');
  assert.equal(href('own'), '#own-heading');
  // Cards without a title take that of the page they link to, and its description as plain text.
  assert.equal(href('Docs zh-cn'), '/blog/zh-cn/docs/');
  assert.match(html, /<p class="?card-description"?>Own \*text\*<\/p>/);
  assert.equal(href('docs/api'), '../../docs/api/');
  assert.equal(href('docs/old'), '../../docs/new/');
});

test('complete links stay as written on a site at the root', t => {
  const site = build(t, 'https://example.org/');
  const expected = links.map(([link]) => ({ '/docs?a=1#b': '/docs/?a=1#b', 'a.zip?a=1#b': '/posts/a/a.zip?a=1#b' })[link] || link);
  assert.deepEqual(site('').urls.map(([link]) => decodeURI(link)), expected);
  // Although there is a page content/zh-cn/docs.md
  assert.equal(site('zh-cn/').href('language'), '/zh-cn/docs/');
});
