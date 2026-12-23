import { test, expect } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { getHugo, root, toolEnv } from '../../scripts/tools.mjs';

// A site of its own with the opt-in mode of the cookie consent, served at https://consent.test/
// by routes; the analytics services answer with a stub that records that it loaded.
let site;

test.beforeAll(async () => {
  const { binary } = await getHugo();
  site = mkdtempSync(path.join(os.tmpdir(), 'loveit-consent-browser-'));
  mkdirSync(path.join(site, 'content/posts/post'), { recursive: true });
  writeFileSync(path.join(site, 'content/posts/post/index.md'), '---\ntitle: Post\ndate: 2025-01-01\n---\n\nText.\n');
  writeFileSync(path.join(site, 'hugo.toml'), [
    'baseURL = "https://consent.test/"',
    `theme = ${JSON.stringify(path.basename(root))}`,
    `themesDir = ${JSON.stringify(path.dirname(root))}`,
    '[params.cookieconsent]', 'enable = true', 'mode = "opt-in"',
    '[params.analytics.google]', 'id = "G-TEST123"',
    '[params.analytics.plausible]', 'dataDomain = "consent.test"',
  ].join('\n'));
  const result = spawnSync(binary, ['--source', site, '--environment', 'production', '--noBuildLock'], { cwd: site, env: toolEnv, encoding: 'utf8' });
  expect(result.status, result.stderr).toBe(0);
});

test.afterAll(() => rmSync(site, { recursive: true, force: true }));

async function serve(page) {
  const loaded = [];
  await page.context().route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.host !== 'consent.test') {
      loaded.push(url.host);
      return route.fulfill({ contentType: 'text/javascript', body: `window.loaded = (window.loaded || []).concat(${JSON.stringify(url.host)});` });
    }
    let file = path.join(site, 'public', decodeURIComponent(url.pathname));
    if (file.endsWith('/')) file = path.join(file, 'index.html');
    if (!existsSync(file)) return route.fulfill({ status: 404, body: '' });
    const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
    return route.fulfill({ contentType: types[path.extname(file)] || 'application/octet-stream', body: readFileSync(file) });
  });
  return loaded;
}

test('opt-in: analytics load only after Allow, and Deny withdraws the consent', async ({ page }) => {
  const loaded = await serve(page);
  await page.goto('https://consent.test/posts/post/');
  const banner = page.getByRole('dialog', { name: 'Cookie settings' });
  await expect(banner).toBeVisible();
  await expect(banner.getByRole('button', { name: 'Deny' })).toBeVisible();
  expect(loaded).toEqual([]);
  expect(await page.evaluate(() => typeof window.gtag)).toBe('undefined');

  await banner.getByRole('button', { name: 'Allow' }).click();
  await expect(banner).toBeHidden();
  await expect.poll(() => page.evaluate(() => window.loaded?.slice().sort())).toEqual(['plausible.io', 'www.googletagmanager.com']);
  const consent = await page.evaluate(() => window.dataLayer.find(entry => entry[0] === 'consent'));
  expect(consent).toEqual({ 0: 'consent', 1: 'default', 2: { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' } });

  // The choice holds on the next page.
  await page.reload();
  await expect.poll(() => page.evaluate(() => window.loaded?.length)).toBe(2);
  await expect(banner).toBeHidden();

  // The footer link opens the banner again; Deny deletes the cookies and reloads without analytics.
  await page.evaluate(() => { document.cookie = '_ga=GA1.1.1; path=/'; document.cookie = '_ga_TEST123=GS1; path=/'; document.cookie = 'other=1; path=/'; });
  await page.getByRole('link', { name: 'Cookie settings' }).click();
  await expect(banner).toBeVisible();
  await expect(banner.getByRole('button', { name: 'Deny' })).toBeFocused();
  await Promise.all([page.waitForEvent('load'), banner.getByRole('button', { name: 'Deny' }).click()]);
  expect(await page.evaluate(() => [document.cookie, window.loaded, localStorage.getItem('loveit-consent').split(' ')[0]])).toEqual(['other=1', undefined, 'denied']);
  await expect(banner).toBeHidden();
});

test('opt-in: a link to #cookie-settings from another page opens the banner', async ({ page }) => {
  await serve(page);
  await page.addInitScript(() => localStorage.setItem('loveit-consent', `denied ${Date.now()}`));
  await page.goto('https://consent.test/posts/post/#cookie-settings');
  await expect(page.getByRole('dialog', { name: 'Cookie settings' })).toBeVisible();
});

test('opt-in: a choice older than expires (365 days) asks again', async ({ page }) => {
  const loaded = await serve(page);
  await page.addInitScript(() => {
    if (!sessionStorage.getItem('seeded')) {
      sessionStorage.setItem('seeded', '1');
      localStorage.setItem('loveit-consent', `granted ${Date.now() - 366 * 86400000}`);
    }
  });
  await page.goto('https://consent.test/posts/post/');
  await expect(page.getByRole('dialog', { name: 'Cookie settings' })).toBeVisible();
  expect(loaded).toEqual([]);
  await page.evaluate(() => localStorage.setItem('loveit-consent', `granted ${Date.now() - 300 * 86400000}`));
  await page.reload();
  await expect(page.getByRole('dialog', { name: 'Cookie settings' })).toBeHidden();
  await expect.poll(() => page.evaluate(() => window.loaded?.length)).toBe(2);
});

test('opt-in: a choice in another tab applies to this one', async ({ page, context }) => {
  await serve(page);
  await page.goto('https://consent.test/posts/post/');
  const other = await context.newPage();
  await other.goto('https://consent.test/posts/post/');
  await other.getByRole('button', { name: 'Allow' }).click();
  await expect(page.getByRole('dialog', { name: 'Cookie settings' })).toBeHidden();
  await expect.poll(() => page.evaluate(() => window.loaded?.length)).toBe(2);
  await other.getByRole('link', { name: 'Cookie settings' }).click();
  await Promise.all([page.waitForEvent('load'), other.getByRole('button', { name: 'Deny' }).click()]);
  expect(await page.evaluate(() => window.loaded)).toBeUndefined();
});

test('opt-in: Deny in another tab hides the banner here, and a cleared choice shows it again', async ({ page, context }) => {
  const loaded = await serve(page);
  await page.goto('https://consent.test/posts/post/');
  const banner = page.getByRole('dialog', { name: 'Cookie settings' });
  await expect(banner).toBeVisible();
  const other = await context.newPage();
  await other.goto('https://consent.test/posts/post/');
  await other.getByRole('button', { name: 'Deny' }).click();
  await expect(banner).toBeHidden();
  await other.evaluate(() => localStorage.removeItem('loveit-consent'));
  await expect(banner).toBeVisible();
  expect(loaded).toEqual([]);
});
