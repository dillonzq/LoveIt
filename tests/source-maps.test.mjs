import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { getHugo, root, toolEnv } from '../scripts/tools.mjs';

const { binary } = await getHugo();
const temporary = mkdtempSync(path.join(os.tmpdir(), 'loveit-source-maps-'));
test.after(() => rmSync(temporary, { recursive: true, force: true }));

// The bundled libraries (no CDN) whose source maps the theme used to publish:
// Mermaid, the APlayer dark style, and local files of params.page.library with
// a map next to them.
function site(environment) {
  const directory = path.join(temporary, environment);
  mkdirSync(path.join(directory, 'content/posts'), { recursive: true });
  mkdirSync(path.join(directory, 'assets/lib/custom'), { recursive: true });
  for (const file of ['custom.js', 'custom.css']) {
    writeFileSync(path.join(directory, 'assets/lib/custom', file), `/* ${file} */\n/*# sourceMappingURL=${file}.map */\n`);
    writeFileSync(path.join(directory, 'assets/lib/custom', `${file}.map`), '{"version":3,"sources":[],"mappings":""}');
  }
  writeFileSync(path.join(directory, 'content/posts/libraries.md'), [
    '---',
    'title: Libraries',
    '---',
    '```mermaid',
    'graph TD; A-->B',
    '```',
    '',
    '{{< music url="/song.mp3" name="Song" artist="Artist" cover="/cover.png" >}}',
    '',
  ].join('\n'));
  writeFileSync(path.join(directory, 'hugo.toml'), [
    'baseURL = "https://example.org/"',
    'title = "Test Site"',
    `themesDir = ${JSON.stringify(path.dirname(path.resolve(root)))}`,
    `theme = ${JSON.stringify(path.basename(path.resolve(root)))}`,
    'disableKinds = ["taxonomy", "term"]',
    '[params.cdn]',
    'data = ""',
    '[params.page.mermaid]',
    'renderer = "mermaid"',
    '[params.page.library.css]',
    'custom = "lib/custom/custom.css"',
    '[params.page.library.js]',
    'custom = "lib/custom/custom.js"',
  ].join('\n'));
  const result = spawnSync(binary, ['--source', directory, '--environment', environment, '--noBuildLock'], { cwd: directory, env: toolEnv, encoding: 'utf8' });
  assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);
  const lib = path.join(directory, 'public/lib');
  const files = readdirSync(lib, { recursive: true }).map(file => file.split(path.sep).join('/'));
  return { files, read: file => readFileSync(path.join(lib, file), 'utf8') };
}

test('a production build publishes the bundled libraries without source maps', () => {
  const { files, read } = site('production');
  assert.ok(files.some(file => /^mermaid\/mermaid\.min\.[\w.]*js$/.test(file)), files.join('\n'));
  const dark = files.find(file => /^aplayer\/dark\.min\.[\w.]*css$/.test(file));
  assert.ok(dark, files.join('\n'));
  assert.ok(files.some(file => /^custom\/custom\.[\w.]*js$/.test(file)), files.join('\n'));
  assert.ok(files.some(file => /^custom\/custom\.[\w.]*css$/.test(file)), files.join('\n'));
  assert.deepEqual(files.filter(file => file.endsWith('.map')), []);
  assert.doesNotMatch(read(dark), /sourceMappingURL/);
});

test('a development build publishes no source maps of the bundled libraries either', () => {
  const { files, read } = site('development');
  const dark = files.find(file => /^aplayer\/dark\.min\.[\w.]*css$/.test(file));
  assert.ok(dark, files.join('\n'));
  assert.deepEqual(files.filter(file => file.endsWith('.map')), []);
  assert.doesNotMatch(read(dark), /sourceMappingURL/);
});
