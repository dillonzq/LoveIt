import { test, expect } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { getHugo, root, toolEnv } from '../../scripts/tools.mjs';

// Sites of their own, served at https://consent.test/ (opt-in) and https://notice.test/ by routes;
// the analytics services answer with a stub that records that it loaded.
const sites = {};
const modes = { 'consent.test': 'opt-in', 'notice.test': 'notice' };

test.beforeAll(async () => {
  const { binary } = await getHugo();
  for (const [host, mode] of Object.entries(modes)) {
    const site = sites[host] = mkdtempSync(path.join(os.tmpdir(), 'loveit-consent-browser-'));
    mkdirSync(path.join(site, 'content/posts/post'), { recursive: true });
    writeFileSync(path.join(site, 'content/posts/post/index.md'), '---\ntitle: Post\ndate: 2025-01-01\n---\n\nText.\n');
    mkdirSync(path.join(site, 'content/posts/cookies'));
    writeFileSync(path.join(site, 'content/posts/cookies/index.md'), '---\ntitle: Cookies\ndate: 2025-01-01\n---\n\n## Consent\n\nText.\n\n## Consent scripts\n\nText.\n');
    writeFileSync(path.join(site, 'hugo.toml'), [
      `baseURL = "https://${host}/"`,
      `theme = ${JSON.stringify(path.basename(root))}`,
      `themesDir = ${JSON.stringify(path.dirname(root))}`,
      '[params.cookieconsent]', 'enable = true', `mode = "${mode}"`,
      '[params.analytics.google]', 'id = "G-TEST123"',
      '[params.analytics.plausible]', 'dataDomain = "consent.test"',
    ].join('\n'));
    const result = spawnSync(binary, ['--source', site, '--environment', 'production', '--noBuildLock'], { cwd: site, env: toolEnv, encoding: 'utf8' });
    expect(result.status, result.stderr).toBe(0);
  }
});

test.afterAll(() => { for (const site of Object.values(sites)) rmSync(site, { recursive: true, force: true }); });

const url = 'https://consent.test/posts/post/';
const consent = (choice, days = 0, services = 'google,plausible') => `${choice} ${Date.now() - days * 86400000} ${services}`;
const store = (page, value) => page.evaluate(value => localStorage.setItem('loveit-consent', value), value);
// The dialog takes the name of the title that shows.
const card = page => page.getByRole('dialog', { name: 'Visit statistics' });
const settings = page => page.getByRole('dialog', { name: 'Cookie settings' });
const openSettings = page => page.getByRole('link', { name: 'Cookie settings' }).click();
const analytics = page => page.evaluate(() => window.loaded?.slice().sort());
const services = ['plausible.io', 'www.googletagmanager.com'];

async function serve(page) {
  const loaded = [];
  await page.context().route('**/*', route => {
    const url = new URL(route.request().url());
    if (!sites[url.host]) {
      loaded.push(url.host);
      return route.fulfill({ contentType: 'text/javascript', body: `window.loaded = (window.loaded || []).concat(${JSON.stringify(url.host)});` });
    }
    let file = path.join(sites[url.host], 'public', decodeURIComponent(url.pathname));
    if (file.endsWith('/')) file = path.join(file, 'index.html');
    if (!existsSync(file)) return route.fulfill({ status: 404, body: '' });
    const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
    return route.fulfill({ contentType: types[path.extname(file)] || 'application/octet-stream', body: readFileSync(file) });
  });
  return loaded;
}

test('opt-in: analytics load only after Allow, and Deny withdraws the consent', async ({ page }) => {
  const loaded = await serve(page);
  await page.goto(url);
  await expect(card(page)).toBeVisible();
  // The card leaves the focus and the page alone, and the keyboard reaches it after the skip link.
  expect(await page.evaluate(() => document.activeElement === document.body && !document.querySelector('#consent').matches(':modal'))).toBe(true);
  expect(await page.evaluate(() => document.querySelector('.skip-link').nextElementSibling.id)).toBe('consent');
  expect(loaded).toEqual([]);
  expect(await page.evaluate(() => typeof window.gtag)).toBe('undefined');
  await card(page).getByText('Services and cookies').click();
  await expect(card(page).getByText('_ga, _ga_* · 2 years')).toBeVisible();

  await card(page).getByRole('button', { name: 'Allow' }).click();
  await expect(card(page)).toBeHidden();
  await expect.poll(() => analytics(page)).toEqual(services);
  const signals = await page.evaluate(() => window.dataLayer.find(entry => entry[0] === 'consent'));
  expect(signals).toEqual({ 0: 'consent', 1: 'default', 2: { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' } });

  // The choice holds on the next page. Esc closes the settings without a change.
  await page.reload();
  await expect.poll(() => analytics(page)).toEqual(services);
  await expect(card(page)).toBeHidden();
  await openSettings(page);
  await expect(settings(page).getByText('Statistics are currently allowed')).toBeVisible();
  await expect(settings(page).getByRole('button', { name: 'Allow' })).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Escape');
  await expect(settings(page)).toBeHidden();

  // Deny stops Google Analytics, deletes the cookies of the services in the dialog (not Yandex
  // Metrica here) and reloads without analytics. A cookie that a script still wrote while the page
  // was left is deleted by the next one.
  await page.evaluate(() => {
    document.cookie = '_ga=GA1.1.1; path=/';
    document.cookie = '_ym_uid=1; path=/';
    window.addEventListener('pagehide', () => {
      sessionStorage.setItem('disabled', window['ga-disable-G-TEST123']);
      document.cookie = '_ga_TEST123=GS1; path=/';
    });
  });
  await openSettings(page);
  await expect(settings(page).getByRole('button', { name: 'Deny' })).toBeFocused();
  await Promise.all([page.waitForEvent('load'), settings(page).getByRole('button', { name: 'Deny' }).click()]);
  await expect.poll(() => page.evaluate(() => document.cookie)).toBe('_ym_uid=1');
  expect(await page.evaluate(() => [window.loaded, localStorage.getItem('loveit-consent').split(' ')[0], sessionStorage.getItem('disabled')])).toEqual([undefined, 'denied', 'true']);
  await expect(card(page)).toBeHidden();
});

test('opt-in: a link to #cookie-settings from another page opens the settings', async ({ page }) => {
  await serve(page);
  await page.goto(url);
  await store(page, consent('denied'));
  await page.goto('https://consent.test/#cookie-settings');
  await expect(settings(page).getByText('Statistics are currently off')).toBeVisible();
  await settings(page).getByRole('button', { name: 'Allow' }).click();
  await expect.poll(() => analytics(page)).toEqual(services);

  // The reload after Deny does not open the settings again.
  await page.goto('about:blank');
  await page.goto('https://consent.test/#cookie-settings');
  await Promise.all([page.waitForEvent('load'), settings(page).getByRole('button', { name: 'Deny' }).click()]);
  await expect.poll(() => page.evaluate(() => document.readyState)).toBe('complete');
  expect(page.url()).toBe('https://consent.test/');
  await expect(settings(page)).toBeHidden();

  // The close button and a click beside the dialog close it, a drag out of it does not.
  await openSettings(page);
  await settings(page).getByRole('button', { name: 'Close' }).click();
  await expect(settings(page)).toBeHidden();
  await openSettings(page);
  await settings(page).getByText('Statistics are currently off').hover();
  await page.mouse.down();
  await page.mouse.move(5, 5);
  await page.mouse.up();
  await expect(settings(page)).toBeVisible();
  await page.mouse.click(5, 5);
  await expect(settings(page)).toBeHidden();
});

test('opt-in: asks again after expires (365 days) and for a service that the consent does not cover', async ({ page }) => {
  const loaded = await serve(page);
  await page.goto(url);
  for (const value of [consent('granted', 366), consent('granted', 0, 'google')]) {
    await store(page, value);
    await page.reload();
    await expect(card(page)).toBeVisible();
    expect(loaded).toEqual([]);
  }
  await store(page, consent('granted', 300));
  await page.reload();
  await expect.poll(() => analytics(page)).toEqual(services);
  await expect(card(page)).toBeHidden();
});

test('opt-in: the settings show the choice on this page when the browser cannot store it', async ({ page }) => {
  await serve(page);
  await page.addInitScript(() => { Storage.prototype.setItem = () => { throw new DOMException('', 'QuotaExceededError'); }; });
  await page.goto(url);
  await card(page).getByRole('button', { name: 'Deny' }).click();
  await openSettings(page);
  await expect(settings(page).getByText('Statistics are currently off')).toBeVisible();
  await settings(page).getByRole('button', { name: 'Allow' }).click();
  await openSettings(page);
  await expect(settings(page).getByText('Statistics are currently allowed')).toBeVisible();
});

test('opt-in: a choice in another tab applies to this one', async ({ page, context }) => {
  await serve(page);
  await page.goto(url);
  const other = await context.newPage();
  await other.goto(url);
  await card(other).getByRole('button', { name: 'Deny' }).click();
  await expect(card(page)).toBeHidden();
  await openSettings(other);
  await settings(other).getByRole('button', { name: 'Allow' }).click();
  await expect.poll(() => analytics(page)).toEqual(services);
  await openSettings(other);
  await Promise.all([page.waitForEvent('load'), settings(other).getByRole('button', { name: 'Deny' }).click()]);
  expect(await analytics(page)).toBeUndefined();
});

test('opt-in: a page from the back/forward cache follows a consent withdrawn since', async ({ page }) => {
  await serve(page);
  await page.goto(url);
  await card(page).getByRole('button', { name: 'Allow' }).click();
  await expect.poll(() => analytics(page)).toEqual(services);
  // As if withdrawn while the page was cached: it gets no storage event then.
  await store(page, consent('denied'));
  await Promise.all([page.waitForEvent('load'), page.evaluate(() => { window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })); })]);
  expect(await analytics(page)).toBeUndefined();
});

test('notice: shows until the reader closes it, also with the library of earlier versions', async ({ page, context }) => {
  await serve(page);
  const notice = page.getByRole('dialog', { name: 'This website uses Cookies' });
  await page.goto('https://notice.test/');
  await expect(notice).toBeVisible();
  await notice.getByRole('button', { name: 'Got it!' }).click();
  await expect(notice).toBeHidden();
  await page.reload();
  await expect.poll(() => analytics(page)).toEqual(services);
  await expect(notice).toBeHidden();

  await page.evaluate(() => localStorage.clear());
  await context.addCookies([{ name: 'cookieconsent_status', value: 'dismiss', url: 'https://notice.test/' }]);
  await page.reload();
  await page.waitForLoadState('networkidle');
  await expect(notice).toBeHidden();
});

test('opt-in: Deny in another tab hides the dialog here, and a cleared choice shows it again', async ({ page, context }) => {
  const loaded = await serve(page);
  await page.goto(url);
  await expect(card(page)).toBeVisible();
  const other = await context.newPage();
  await other.goto(url);
  await card(other).getByRole('button', { name: 'Deny' }).click();
  await expect(card(page)).toBeHidden();
  await other.evaluate(() => localStorage.removeItem('loveit-consent'));
  await expect(card(page)).toBeVisible();
  expect(loaded).toEqual([]);
});

test('headings that share an ID with the dialog leave it working', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await serve(page);
  await page.goto('https://notice.test/posts/cookies/');
  await expect(page.locator('dialog[open]')).toBeVisible();
  // Links to the heading go to the first element with its ID.
  expect(await page.evaluate(() => document.getElementById('consent').localName)).toBe('h2');
  await page.goto('https://consent.test/posts/cookies/');
  await card(page).getByRole('button', { name: 'Allow' }).click();
  await expect.poll(() => analytics(page)).toEqual(services);
  await openSettings(page);
  await expect(settings(page)).toBeVisible();
  await expect(page.locator('.content > h2#consent')).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('opt-in: the settings fade out where they are', async ({ page }) => {
  await serve(page);
  await page.goto(url);
  await store(page, consent('denied'));
  await page.reload();
  await openSettings(page);
  await expect(settings(page)).toBeVisible();
  // :modal ends with close(); the position and the content must not follow it during the fade. Not
  // every browser fades the dialog out, and the fade is short: "display" keeps it there to measure.
  const [before, after] = await page.evaluate(() => {
    const dialog = document.querySelector('#consent');
    const button = dialog.querySelector('.consent-close');
    const state = () => ({ open: dialog.open, left: Math.round(dialog.getBoundingClientRect().left), close: getComputedStyle(button).display });
    dialog.style.display = 'block';
    const before = state();
    button.click();
    return [before, state()];
  });
  expect(before.open).toBe(true);
  expect(after).toEqual({ ...before, open: false });
});
