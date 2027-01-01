import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { getHugo, root, toolEnv } from '../scripts/tools.mjs';

const { binary } = await getHugo();
const base = 'https://example.org/blog/';

for (const name of ['index', 'feed']) {
  test(`RSS self links point to ${name}.xml and channel links to the HTML page`, t => {
    const site = mkdtempSync(path.join(os.tmpdir(), 'loveit-rss-'));
    t.after(() => rmSync(site, { recursive: true, force: true }));
    writeFileSync(path.join(site, 'hugo.toml'), [
      `baseURL = "${base}"`,
      `themesDir = ${JSON.stringify(path.dirname(root))}`,
      `theme = ${JSON.stringify(path.basename(root))}`,
      '[languages.en]',
      'weight = 1',
      '[languages.zh-cn]',
      'weight = 2',
      ...(name === 'index' ? [] : ['[outputFormats.rss]', `baseName = "${name}"`]),
    ].join('\n'));
    mkdirSync(path.join(site, 'content/posts'), { recursive: true });
    for (const lang of ['en', 'zh-cn']) {
      writeFileSync(path.join(site, `content/posts/post.${lang}.md`),
        '---\ntitle: Post\ntags: [hugo]\ncategories: [news]\n---\n');
    }
    const build = spawnSync(binary, ['--environment', 'production', '--panicOnWarning'], {
      cwd: site, env: toolEnv, encoding: 'utf8',
    });
    assert.equal(build.status, 0, `${build.stdout}\n${build.stderr}`);

    for (const lang of ['', 'zh-cn/']) {
      for (const page of ['', 'posts/', 'tags/hugo/', 'categories/news/']) {
        const file = `${lang}${page}${name}.xml`;
        const xml = readFileSync(path.join(site, 'public', file), 'utf8');
        const channel = xml.split('<item>', 1)[0];
        assert.equal(channel.match(/<link>([^<]*)<\/link>/)?.[1], base + lang + page, file);
        const self = channel.match(/<atom:link\b[^>]*\brel="self"[^>]*>/g) ?? [];
        assert.equal(self.length, 1, file);
        assert.equal(self[0].match(/\bhref="([^"]*)"/)?.[1], base + file, file);
        assert.match(self[0], /\btype="application\/rss\+xml"/, file);
      }
    }
  });
}

test('RSS feeds of sections and taxonomies list the newest pages', t => {
  const site = mkdtempSync(path.join(os.tmpdir(), 'loveit-rss-'));
  t.after(() => rmSync(site, { recursive: true, force: true }));
  const files = {
    'hugo.toml': [
      `baseURL = "${base}"`,
      'title = "Site"',
      `themesDir = ${JSON.stringify(path.dirname(root))}`,
      `theme = ${JSON.stringify(path.basename(root))}`,
      '[params.section]',
      'rss = 2',
      '[params.list]',
      'rss = 1',
    ].join('\n'),
    'content/docs/_index.md': '---\ntitle: Manual\ndate: 2026-01-01\n---\n',
    'content/docs/old.md': '---\ntitle: Old\ndate: 2026-01-02\nweight: 1\ntags: [a]\n---\n',
    'content/docs/new.md': '---\ntitle: New\ndate: 2026-01-03\nweight: 2\ntags: [b]\n---\n',
    'content/docs/sub/_index.md': '---\ntitle: Sub\n---\n',
    'content/docs/sub/newest.md': '---\ntitle: Newest\ndate: 2026-01-04\nweight: 3\n---\n',
    'content/docs/hidden.md': '---\ntitle: Hidden\ndate: 2026-01-05\nbuild:\n  render: never\n---\n',
    'content/tags/a/_index.md': '---\ntitle: A\nweight: 1\n---\n',
    'content/tags/c/_index.md': '---\ntitle: C\ndate: 2026-01-06\nbuild:\n  render: never\n---\n',
  };
  for (const [file, content] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(site, file)), { recursive: true });
    writeFileSync(path.join(site, file), content);
  }
  const build = spawnSync(binary, ['--environment', 'production', '--panicOnWarning'], {
    cwd: site, env: toolEnv, encoding: 'utf8',
  });
  assert.equal(build.status, 0, `${build.stdout}\n${build.stderr}`);

  const feed = file => readFileSync(path.join(site, 'public', file), 'utf8');
  const titles = xml => [...xml.matchAll(/<title>([^<]*)</g)].map(match => match[1]);
  const docs = feed('docs/index.xml');
  assert.deepEqual(titles(docs), ['All Manual - Site', 'Newest', 'New']);
  assert.match(docs, /<lastBuildDate>Sun, 04 Jan 2026 /);
  assert.deepEqual(titles(feed('tags/index.xml')), ['All Tags - Site', 'B']);
});
