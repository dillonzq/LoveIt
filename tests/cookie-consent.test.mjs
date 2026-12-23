import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { getHugo, root, toolEnv } from '../scripts/tools.mjs';

function build(binary, config, environment = 'production', check) {
  const site = mkdtempSync(path.join(os.tmpdir(), 'loveit-consent-'));
  const directory = path.join(site, 'content/posts/post');
  mkdirSync(directory, { recursive: true });
  writeFileSync(path.join(directory, 'index.md'), '---\ntitle: Post\ndate: 2025-01-01\n---\n\nText.\n');
  writeFileSync(path.join(site, 'hugo.toml'), [
    'baseURL = "https://example.org/blog/"',
    `theme = ${JSON.stringify(path.basename(root))}`,
    `themesDir = ${JSON.stringify(path.dirname(root))}`,
    ...config,
  ].join('\n'));
  const result = spawnSync(binary, ['--source', site, '--environment', environment, '--noBuildLock'], { cwd: site, env: toolEnv, encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  check?.(result.stdout + result.stderr);
  const html = readFileSync(path.join(site, 'public/posts/post/index.html'), 'utf8');
  rmSync(site, { recursive: true, force: true });
  return html;
}

const analytics = [
  '[params.analytics.google]', 'id = "G-TEST123"',
  '[params.analytics.plausible]', 'dataDomain = "example.org"',
];
const optIn = ['[params.cookieconsent]', 'enable = true', 'mode = "opt-in"'];
const template = html => html.match(/<template id="consent-scripts">([\s\S]*?)<\/template>/)?.[1];

test('opt-in: the analytics scripts wait in a template beside the dialog', async () => {
  const { binary } = await getHugo();
  const html = build(binary, [...optIn, '[params.cookieconsent.content]', 'href = "/privacy/"', ...analytics]);
  const scripts = template(html);
  assert.ok(scripts, 'template of the analytics scripts');
  assert.match(scripts, /gtag\/js\?id=G-TEST123/);
  assert.match(scripts, /plausible\.js/);
  assert.match(scripts, /gtag\('consent', 'default', \{[^}]*ad_storage: 'denied'[^}]*analytics_storage: 'granted'/);
  // Nothing of them outside the template.
  const outside = html.replace(/<template id="consent-scripts">[\s\S]*?<\/template>/, '');
  assert.doesNotMatch(outside, /googletagmanager|plausible\.io\/js|gtag\(/);
  assert.match(html, /"cookieconsent":\{"expires":365,"services":\["google","plausible"\]\}/);
  assert.match(html, /<link rel="modulepreload" href="[^"]*\/js\/features\/consent\.[^"]*">/);

  const dialog = html.match(/<dialog id="consent"[\s\S]*?<\/dialog>/)?.[0];
  assert.ok(dialog, 'dialog');
  assert.match(dialog, /^<dialog id="consent" class="consent" aria-labelledby="consent-title" aria-describedby="consent-text">/);
  assert.match(dialog, /May this site use Google Analytics, Plausible Analytics to count visits\?/);
  assert.match(dialog, /<a href="\/privacy\/">Learn more<\/a>/);
  assert.match(dialog, /_ga, _ga_\*<\/bdi> · <span data-unit="year" data-value="2">/);
  assert.match(dialog, /<strong>Plausible Analytics<\/strong><a href="https:\/\/plausible\.io\/privacy"[^>]*>Privacy policy<\/a><small>No cookies<\/small>/);
  assert.match(dialog, /data-consent="denied">Deny</);
  assert.match(dialog, /data-consent="granted">Allow</);
  assert.match(html, /<a href="#cookie-settings" class="cookie-settings">Cookie settings<\/a>/);
});

test('opt-in: the texts of the dialog can be set', async () => {
  const { binary } = await getHugo();
  const html = build(binary, [...optIn, '[params.cookieconsent.content]',
    'message = "Statistics with <b>Google</b>?"', 'allow = "Yes"', 'deny = "No"', 'href = "https://example.org/privacy/"', 'link = "Privacy"', ...analytics]);
  assert.match(html, /<p id="consent-text">Statistics with <b>Google<\/b>\? <a href="https:\/\/example\.org\/privacy\/">Privacy<\/a><\/p>/);
  assert.match(html, /data-consent="denied">No</);
  assert.match(html, /data-consent="granted">Yes</);
});

test('opt-in: expires can be set, 0 keeps the choice for good', async () => {
  const { binary } = await getHugo();
  const html = build(binary, [...optIn, 'expires = 0', ...analytics]);
  assert.match(html, /"cookieconsent":\{"expires":0,/);
});

test('opt-in without the theme footer warns once that the reader needs a link to change the choice', async () => {
  const { binary } = await getHugo();
  let log = '';
  build(binary, ['[params.footer]', 'enable = false', ...optIn, ...analytics], 'production', output => { log = output; });
  assert.equal(log.match(/loveit-consent-settings/g)?.length, 1, log);
  build(binary, [...optIn, ...analytics], 'production', output => { log = output; });
  assert.doesNotMatch(log, /loveit-consent-settings/);
});

test('opt-in without analytics, or outside production, shows no dialog', async () => {
  const { binary } = await getHugo();
  for (const html of [build(binary, optIn), build(binary, [...optIn, ...analytics], 'development')]) {
    assert.doesNotMatch(html, /id="consent"|consent-scripts|cookie-settings|"cookieconsent"/);
  }
});

test('notice mode shows one button and loads analytics at once', async () => {
  const { binary } = await getHugo();
  const html = build(binary, ['[params.cookieconsent]', 'enable = true', ...analytics]);
  assert.equal(template(html), undefined);
  assert.doesNotMatch(html, /cookie-settings|gtag\('consent'|data-consent="(granted|denied)"|lib\/cookieconsent/);
  assert.match(html, /<dialog id="consent" class="consent consent-notice" aria-labelledby="consent-text">/);
  assert.match(html, /<p id="consent-text">This website uses Cookies to improve your experience\.<\/p>/);
  assert.match(html, /data-consent="dismissed">Got it!</);
  assert.match(html, /"cookieconsent":\{"expires":365\}/);
  assert.match(html, /<script src="https:\/\/www\.googletagmanager\.com\/gtag\/js\?id=G-TEST123" async><\/script>/);
});

test('an unknown mode and a link without its URL warn', async () => {
  const { binary } = await getHugo();
  let log = '';
  build(binary, ['[params.cookieconsent]', 'enable = true', 'mode = "optin"', '[params.cookieconsent.content]', 'link = "Privacy"', ...analytics], 'production', output => { log = output; });
  assert.equal(log.match(/loveit-consent-mode/g)?.length, 1, log);
  assert.equal(log.match(/loveit-consent-link/g)?.length, 1, log);
});
