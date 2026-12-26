import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { getHugo, root, toolEnv } from '../scripts/tools.mjs';

const { binary } = await getHugo();
const temp = mkdtempSync(path.join(os.tmpdir(), 'loveit-edit-link-'));
test.after(() => rmSync(temp, { recursive: true, force: true }));

test('editURL links posts to their source files', () => {
  const site = path.join(temp, 'site');
  const mount = (source, target, language) => ({ source, target, sites: { matrix: { languages: [language] } } });
  const post = (params = {}) => `${JSON.stringify({ title: 'Post', ...params })}\n`;
  const files = {
    'hugo.json': JSON.stringify({
      baseURL: 'https://example.org/', theme: path.basename(root), themesDir: path.dirname(root),
      languages: { en: {}, de: {} }, params: { page: { editURL: 'https://example.com/edit/{path}?mode=edit' } },
      // The path of the directory outside the site starts with the path of the site.
      module: { mounts: [mount('content/en', 'content', 'en'), mount('content/de', 'content', 'de'), mount('../site-shared', 'content/posts/shared', 'en')] },
    }),
    'content/en/posts/post.md': post(),
    'content/de/posts/post.md': post(),
    'content/en/posts/100% C# 中文.md': post({ url: '/escaped/' }),
    'content/en/posts/own.md': post({ editURL: 'https://example.com/own' }),
    'content/en/posts/off.md': post({ editURL: false }),
    'content/en/posts/list.md': post({ editURL: ['{path}'] }),
    '../site-shared/outside.md': post(),
  };
  for (const [file, text] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(site, file)), { recursive: true });
    writeFileSync(path.join(site, file), text);
  }
  const result = spawnSync(binary, ['--environment', 'production', '--noBuildLock', '--panicOnWarning'], { cwd: site, env: toolEnv, encoding: 'utf8' });
  assert.equal(result.status, 0, result.stdout + result.stderr);

  for (const [page, expected] of Object.entries({
    'posts/post': ['https://example.com/edit/content/en/posts/post.md?mode=edit'],
    'de/posts/post': ['https://example.com/edit/content/de/posts/post.md?mode=edit'],
    escaped: ['https://example.com/edit/content/en/posts/100%25%20C%23%20%E4%B8%AD%E6%96%87.md?mode=edit'],
    'posts/own': ['https://example.com/own'],
    'posts/off': [],
    'posts/list': [],
    'posts/shared/outside': [],
  })) {
    const html = readFileSync(path.join(site, 'public', page, 'index.html'), 'utf8');
    assert.deepEqual([...html.matchAll(/<a class="link-to-edit" href="([^"]*)"/g)].map(([, href]) => href), expected, page);
  }
});
