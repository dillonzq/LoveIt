import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { getHugo, root, toolEnv } from '../scripts/tools.mjs';

const { binary } = await getHugo();
const temporary = mkdtempSync(path.join(os.tmpdir(), 'loveit-social-'));
test.after(() => rmSync(temporary, { recursive: true, force: true }));

// The links of the home profile, by title.
function links(name, social, ...args) {
  const show = args[0]?.startsWith('[') ? args.shift() : 'true';
  const directory = path.join(temporary, name);
  mkdirSync(directory, { recursive: true });
  writeFileSync(path.join(directory, 'hugo.toml'), [
    'baseURL = "https://example.org/"',
    `themesDir = ${JSON.stringify(path.dirname(path.resolve(root)))}`,
    `theme = ${JSON.stringify(path.basename(path.resolve(root)))}`,
    `[params.home.profile]\nenable = true\nsocial = ${show}`,
    '[params.social]',
    ...social,
  ].join('\n'));
  const result = spawnSync(binary, ['--source', directory, '--environment', 'production', '--noBuildLock', ...args], {
    cwd: directory, env: toolEnv, encoding: 'utf8',
  });
  const output = `${result.stdout}\n${result.stderr}`;
  assert.equal(result.status, 0, output);
  const html = readFileSync(path.join(directory, 'public/index.html'), 'utf8').match(/<div class="?links"?>(.*?)<\/div>/s)[1];
  const all = [...html.matchAll(/<a href="([^"]*)" title="([^"]*)"[^>]*>(.*?)<\/a>/gs)];
  // No link is missed for having no title.
  assert.equal(all.length, html.split('<a ').length - 1, html);
  for (const [, , title, icon] of all) assert.match(icon, /<(svg|img|i) /, title);
  return { output, links: all.map(([, href, title]) => [title, href]), icons: all.map(([, , , icon]) => icon) };
}

test('social links go to the profile of the configured ID', () => {
  const result = links('ids', [
    'Wellfound = "someone"',
    'Slideshare = "someone"',
    'TikTok = "someone"',
  ], '--panicOnWarning');
  assert.deepEqual(result.links, [
    ['Wellfound', 'https://wellfound.com/someone'],
    ['SlideShare', 'https://www.slideshare.net/someone'],
    ['TikTok', 'https://www.tiktok.com/@someone'],
  ]);
});

test('the old AngelList key shows the Wellfound link, and a URL is kept', () => {
  const result = links('aliases', [
    'Angellist = "u/someone"',
    'TikTok = { url = "https://www.tiktok.com/@else" }',
  ], '--panicOnWarning');
  assert.deepEqual(result.links, [
    ['Wellfound', 'https://wellfound.com/u/someone'],
    ['TikTok', 'https://www.tiktok.com/@else'],
  ]);
});

test('Skype and Vine, whose services shut down, warn and show no link', () => {
  const result = links('removed', ['GitHub = "someone"', 'Skype = "someone"', 'Vine = { id = "someone", weight = 1 }']);
  assert.deepEqual(result.links, [['GitHub', 'https://github.com/someone']]);
  for (const key of ['skype', 'vine']) {
    assert.equal(result.output.split(`'loveit-deprecated-params-social-${key}'`).length - 1, 1, result.output);
  }

  // Empty values, as in the configurations of earlier versions, do not warn.
  links('empty', ['GitHub = "someone"', 'Skype = ""', 'Vine = ""'], '--panicOnWarning');
});

test('links are sorted by weight, whatever its sign', () => {
  const result = links('weights', [
    'GitHub = "someone"', 'Email = "someone"',
    'TikTok = { id = "someone", weight = 0 }', 'X = { id = "someone", weight = -1 }', 'Reddit = { id = "someone", weight = 98 }',
  ], '--panicOnWarning');
  assert.deepEqual(result.links.map(([title]) => title), ['X', 'TikTok', 'GitHub', 'Reddit', 'Email']);
});

test('a list in params.home.profile.social chooses the links and their order', () => {
  const social = ['GitHub = "someone"', 'Email = "someone"', 'Twitter = "someone"'];
  // A name matches in any case and by its alias; one without an account shows no link.
  const { links: listed } = links('list', social, '["email", "X", "TikTok", "GitHub"]', '--panicOnWarning');
  assert.deepEqual(listed.map(([title]) => title), ['Email', 'X', 'GitHub']);
  assert.match(links('misspelled', social, '["GitHbu", "GitHub"]').output, /"GitHbu" in params\.home\.profile\.social/);
});

test('a custom icon shows on a new link and replaces the default one', () => {
  const icons = [
    ['class = "fas fa-rocket"', /^<svg .*Font Awesome/s],
    ['simpleicons = "hugo"', /^<svg [^>]*viewBox="0 0 24 24"/],
    ['src = "https://example.com/icon.svg"', /^<img [^>]*src="https:\/\/example\.com\/icon\.svg"/],
  ];
  for (const [index, [icon, expected]] of icons.entries()) {
    // The default icons are a class, a Simple Icon and a file.
    const social = ['GitHub', 'Zhihu', 'Plume', 'Custom'].map(name => `${name} = { id = "someone", title = "Link", icon = { ${icon} } }`);
    const result = links(`icons-${index}`, social, '--panicOnWarning');
    assert.match(result.icons[0], expected);
    assert.deepEqual(result.icons, Array(4).fill(result.icons[0]));
  }
});
