import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { getHugo, root, toolEnv } from '../scripts/tools.mjs';

const { binary } = await getHugo();

test('pages other than posts show a table of contents only when they enable it', t => {
  const site = mkdtempSync(path.join(os.tmpdir(), 'loveit-toc-'));
  t.after(() => rmSync(site, { recursive: true, force: true }));
  const write = (file, content) => {
    mkdirSync(path.dirname(path.join(site, file)), { recursive: true });
    writeFileSync(path.join(site, file), content);
  };
  write('hugo.json', JSON.stringify({ baseURL: 'https://example.org/', theme: path.basename(root), themesDir: path.dirname(root), params: { page: { toc: { keepStatic: true } } } }));
  const text = '## One\n\nText.\n';
  write('content/posts/post.md', `---\ntitle: Post\n---\n${text}`);
  write('content/posts/empty.md', '---\ntitle: Empty\n---\nText.\n');
  write('content/unset.md', `---\ntitle: Unset\n---\n${text}`);
  write('content/on.md', `---\ntitle: On\ntoc: true\n---\n${text}`);
  write('content/options.md', `---\ntitle: Options\ntoc:\n  enable: true\n  keepStatic: false\n---\n${text}`);
  write('content/empty.md', '---\ntitle: Empty\ntoc: true\n---\nText.\n');
  write('content/wiki/_index.md', '---\ntitle: Wiki\ncascade:\n  toc: true\n---\n');
  write('content/wiki/page.md', `---\ntitle: Page\n---\n${text}`);
  const result = spawnSync(binary, ['--environment', 'production', '--noBuildLock'], { cwd: site, env: toolEnv, encoding: 'utf8' });
  assert.equal(result.status, 0, result.stdout + result.stderr);

  // Where the table of contents is: kept in front of the content, or opened by a button and beside the page.
  const place = file => {
    const html = readFileSync(path.join(site, 'public', file, 'index.html'), 'utf8');
    assert.equal(html.includes('class="fixed-button toc-button"'), html.includes('id="toc-auto"'), file);
    return html.match(/id="(toc-static|toc-auto)"/)?.[1];
  };
  const pages = ['posts/post', 'posts/empty', 'unset', 'on', 'options', 'empty', 'wiki/page'];
  assert.deepEqual(pages.map(place), ['toc-static', undefined, undefined, 'toc-static', 'toc-auto', undefined, 'toc-static']);
});
