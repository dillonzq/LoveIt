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
