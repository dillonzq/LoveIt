import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { getHugo, root, toolEnv } from '../scripts/tools.mjs';

// A site that uses the theme without setting lineNos, so the theme's own default applies.
const { binary } = await getHugo();
const directory = mkdtempSync(path.join(os.tmpdir(), 'loveit-code-'));
test.after(() => rmSync(directory, { recursive: true, force: true }));

const block = '```bash\necho one\necho two\n```\n';
const files = {
  'hugo.toml': [
    'baseURL = "https://example.org/"',
    `themesDir = ${JSON.stringify(path.dirname(path.resolve(root)))}`,
    `theme = ${JSON.stringify(path.basename(path.resolve(root)))}`,
  ].join('\n'),
  'content/posts/default.md': `---\ntitle: Default\n---\n${block}`,
  'content/posts/page-on.md': `---\ntitle: Page on\ncode:\n  lineNos: true\n---\n${block}`,
  'content/posts/block-on.md': `---\ntitle: Block on\n---\n${block.replace('```bash', '```bash {lineNos=true}')}`,
};
for (const [file, content] of Object.entries(files)) {
  mkdirSync(path.dirname(path.join(directory, file)), { recursive: true });
  writeFileSync(path.join(directory, file), content);
}

test('code blocks hide line numbers by default, and a page or a block shows them', () => {
  const result = spawnSync(binary, ['--source', directory, '--environment', 'production', '--noBuildLock', '--panicOnWarning'], {
    cwd: directory, env: toolEnv, encoding: 'utf8',
  });
  assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);
  const classes = name => readFileSync(path.join(directory, 'public/posts', name, 'index.html'), 'utf8')
    .match(/class="(details code-block[^"]*)/)[1].split(' ');
  assert.ok(!classes('default').includes('code-line-numbers'));
  assert.ok(classes('page-on').includes('code-line-numbers'));
  assert.ok(classes('block-on').includes('code-line-numbers'));
});
