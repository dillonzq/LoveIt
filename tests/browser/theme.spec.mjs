import { test, expect } from '@playwright/test';
import { AxeBuilder } from '@axe-core/playwright';

// Only WebKit shows scrollbars that take up room here, and its media queries leave them out.
const scrollbarWidth = page => page.evaluate(() => window.innerWidth - document.documentElement.clientWidth);

// Safari 18.0, tested with Playwright 1.48 (.github/workflows/ci.yml).
const isWebKit18 = page => {
  const browser = page.context().browser();
  return browser.browserType().name() === 'webkit' && browser.version().startsWith('18.');
};

// Only Chromium lets a page read the clipboard without asking, so this pastes it.
async function expectClipboard(page, expected) {
  // There, a paste does not get what the Clipboard API wrote.
  if (isWebKit18(page)) return;
  await page.evaluate(() => document.body.append(Object.assign(document.createElement('textarea'), { id: 'paste' })));
  const field = page.locator('#paste');
  await field.focus();
  await page.keyboard.press('ControlOrMeta+V');
  await expect(field).toHaveValue(expected);
  await field.evaluate(element => element.remove());
}

async function openSearch(page, engine, language = '') {
  await page.goto(`/${engine}/blog/${language}`);
  await page.locator('#search-toggle-desktop').click();
  return page.locator('#search-input');
}

for (const engine of ['fuse', 'pagefind']) {
  test(`${engine}: English search, subpath links and hidden pages`, async ({ page }) => {
    const input = await openSearch(page, engine);
    await input.fill('Needle');
    const result = page.locator('.suggestion-title').first();
    await expect(result).toContainText('Search <guide> & safety');
    await expect(page.locator('.suggestion-date').first()).toHaveText('2025-01-01');
    await expect(page.locator('.suggestion-title img')).toHaveCount(0);
    await input.fill('HiddenNebula');
    await expect(page.locator('.search-empty')).toBeVisible();
    await input.fill('InheritedNebula');
    await expect(page.locator('.search-empty')).toBeVisible();
    await input.fill('<img src=x onerror=alert(1)>');
    await expect(page.locator('.search-query')).toContainText('<img src=x');
    await expect(page.locator('.search-empty img')).toHaveCount(0);
    await input.fill('Needle');
    await expect(result).toBeVisible();
    await result.click();
    await expect(page).toHaveURL(new RegExp(`/${engine}/blog/guide/`));
  });

  test(`${engine}: a result opens the page at its section`, async ({ page }) => {
    const input = await openSearch(page, engine);
    await input.fill('Beta ');
    await expect(page.locator('.suggestion-heading').first()).toHaveText('Final section');
    await expect(page.locator('.suggestion-context em').first()).toHaveText('Beta');
    await input.press('Enter');
    await expect(page).toHaveURL(new RegExp(`/${engine}/blog/guide/#final-section$`));
    await expect(page.locator('#final-section')).toBeInViewport();
  });

  test(`${engine}: a result opens the content of a section page`, async ({ page }) => {
    const input = await openSearch(page, engine);
    await input.fill('SectionNebula');
    await expect(page.locator('.suggestion-title')).toHaveText(['Notes']);
    await expect(page.locator('.suggestion-heading')).toHaveText('Reading order');
    await input.press('Enter');
    await expect(page).toHaveURL(new RegExp(`/${engine}/blog/notes/#reading-order$`));
  });

  test(`${engine}: Chinese search`, async ({ page }) => {
    const input = await openSearch(page, engine, 'zh-cn/');
    await input.fill('中文');
    await expect(page.locator('.suggestion-title').first()).toContainText('中文搜索指南');
  });
}

test('rapid input shares an index request and clearing hides stale results', async ({ page }) => {
  let fetches = 0;
  await page.route('**/fuse/blog/index.json', async route => {
    fetches++;
    await new Promise(resolve => setTimeout(resolve, 500));
    await route.continue();
  });
  const input = await openSearch(page, 'fuse');
  await input.fill('alpha');
  await expect.poll(() => fetches).toBe(1);
  await input.fill('Needle');
  await expect(page.locator('.suggestion-context').first()).toContainText('Needle');
  expect(fetches).toBe(1);
  await input.fill('beta');
  await input.fill('');
  await expect(page.locator('#search-loading')).toBeHidden();
  await expect(page.locator('.suggestion-title')).toHaveCount(0);
});

test('a search that cannot be loaded says so, and the next query tries again', async ({ page }) => {
  await page.route('**/fuse/blog/index.json', route => route.abort(), { times: 1 });
  const input = await openSearch(page, 'fuse');
  await input.fill('Needle');
  await expect(page.locator('#search-empty')).toHaveText('The search could not be loaded.');
  await expect(page.locator('#search-status')).toHaveText('The search could not be loaded.');
  await input.fill('Needle alpha');
  await expect(page.locator('.suggestion-title').first()).toContainText('Search <guide> & safety');
});

test('Algolia mock preserves the latest async query', async ({ page }) => {
  await page.goto('/algolia/blog/');
  await page.evaluate(() => {
    window['algoliasearch/lite'] = { liteClient: () => ({ search: async ({ requests: [{ query }] }) => {
      await new Promise(resolve => setTimeout(resolve, query === 'first' ? 700 : 10));
      return { results: [{ hits: [{ uri: '/algolia/blog/guide/', title: query, content: query }] }] };
    } }) };
  });
  await page.locator('#search-toggle-desktop').click();
  await page.locator('#search-input').fill('first');
  await page.waitForTimeout(200);
  await page.locator('#search-input').fill('second');
  await expect(page.locator('.suggestion-title')).toHaveText('second');
  await page.waitForTimeout(800);
  await expect(page.locator('.suggestion-title')).toHaveText('second');
});

async function mockAlgolia(page) {
  await page.goto('/algolia/blog/');
  await page.evaluate(() => {
    window['algoliasearch/lite'] = { liteClient: () => ({ search: async ({ requests: [{ query }] }) => ({ results: [{
      hits: ['guide', 'gallery', 'math'].map(slug => ({ uri: `/algolia/blog/${slug}/`, title: `${query} ${slug}`, content: query })),
    }] }) }) };
  });
}

test('search dialog opens with / and Ctrl/Cmd+K, closes with Esc and returns focus', async ({ page }) => {
  await mockAlgolia(page);
  const dialog = page.getByRole('dialog', { name: 'Search' });
  const input = page.getByRole('combobox', { name: 'Search', includeHidden: true });
  const toggle = page.locator('#search-toggle-desktop');
  await expect(toggle).toHaveAttribute('aria-haspopup', 'dialog');

  await page.keyboard.press('/');
  await expect(dialog).toBeVisible();
  await expect(input).toBeFocused();
  await expect(input).toHaveValue('');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();

  for (const shortcut of ['Control+k', 'Meta+k']) {
    await toggle.focus();
    await page.keyboard.press(shortcut);
    await expect(dialog).toBeVisible();
    await expect(input).toBeFocused();
    await input.fill('kw');
    await expect(page.locator('#search-results [role="option"]')).toHaveCount(3);
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(toggle).toBeFocused();
    await expect(input).toHaveValue('');
  }

  // `/` types normally in other fields; Ctrl+K still opens search from them.
  await page.evaluate(() => document.querySelector('main').append(Object.assign(document.createElement('textarea'), { id: 'probe' })));
  await page.locator('#probe').focus();
  await page.keyboard.press('/');
  await expect(page.locator('#probe')).toHaveValue('/');
  await expect(dialog).toBeHidden();
  await page.keyboard.press('Control+k');
  await expect(input).toBeFocused();

  // A click on the backdrop closes the dialog.
  await page.mouse.click(10, 700);
  await expect(dialog).toBeHidden();
  await expect(page.locator('#probe')).toBeFocused();
});

test('search combobox: arrow keys move the active option and Enter opens it', async ({ page }) => {
  await mockAlgolia(page);
  await page.locator('#search-toggle-desktop').click();
  const input = page.getByRole('combobox', { name: 'Search' });
  await expect(input).toHaveAttribute('aria-expanded', 'false');
  await expect(input).toHaveAttribute('aria-controls', 'search-results');
  await input.fill('kw');
  const listbox = page.getByRole('listbox', { name: 'Search results' });
  const options = listbox.getByRole('option');
  await expect(options).toHaveCount(3);
  await expect(input).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByRole('status')).toHaveText('Search results: 3');
  await expect(input).not.toHaveAttribute('aria-activedescendant');

  const expectActive = async index => {
    const id = await options.nth(index).getAttribute('id');
    await expect(input).toHaveAttribute('aria-activedescendant', id);
    await expect(options.nth(index)).toHaveAttribute('aria-selected', 'true');
    await expect(listbox.locator('[aria-selected="true"]')).toHaveCount(1);
  };
  await page.keyboard.press('ArrowDown');
  await expectActive(0);
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await expectActive(2);
  await page.keyboard.press('ArrowDown');
  await expectActive(0);
  await page.keyboard.press('ArrowUp');
  await expectActive(2);
  await expect(input).toBeFocused();

  // Typing starts over from the first option.
  await input.fill('kx');
  await expect(options.first()).toContainText('kx guide');
  await expect(input).not.toHaveAttribute('aria-activedescendant');
  await page.keyboard.press('ArrowUp');
  await expectActive(2);
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/algolia\/blog\/math\/$/);
});

test('search: Enter without an active option opens the first result; no results are announced', async ({ page }) => {
  await page.goto('/fuse/blog/');
  await page.keyboard.press('/');
  const input = page.locator('#search-input');
  await input.fill('NoSuchWordAnywhere');
  await expect(page.locator('.search-empty')).toBeVisible();
  await expect(page.getByRole('status')).toHaveText('No results found');
  await expect(input).toHaveAttribute('aria-expanded', 'false');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/fuse\/blog\/$/);
  await input.fill('Needle');
  await expect(page.locator('.suggestion-title').first()).toContainText('Search <guide> & safety');
  await page.locator('#search-clear').click();
  await expect(input).toHaveValue('');
  await expect(input).toBeFocused();
  await expect(page.locator('#search-results [role="option"]')).toHaveCount(0);
  await expect(page.locator('#search-results')).toBeHidden();
  await input.fill('Needle');
  await expect(page.locator('.suggestion-title').first()).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/fuse\/blog\/guide\/#first-section$/);
});

test('search: Enter during a pending query opens the new first result, never a stale or unsafe one', async ({ page }) => {
  await page.goto('/algolia/blog/');
  await page.evaluate(() => {
    const slugs = { kw: ['guide', 'gallery'], slow: ['math', 'guide'] };
    window['algoliasearch/lite'] = { liteClient: () => ({ search: async ({ requests: [{ query }] }) => {
      if (query === 'slow') await new Promise(resolve => setTimeout(resolve, 600));
      const hits = query === 'evil'
        ? [{ uri: 'javascript:window.__pwned=1', title: 'evil', content: 'evil' }]
        : (slugs[query] || []).map(slug => ({ uri: `/algolia/blog/${slug}/`, title: `${query} ${slug}`, content: query }));
      return { results: [{ hits }] };
    } }) };
  });
  await page.keyboard.press('/');
  const input = page.locator('#search-input');
  const options = page.locator('#search-results [role="option"]');

  await input.fill('evil');
  await expect(options).toHaveCount(1);
  await page.keyboard.press('Enter');
  await options.first().click();
  expect(await page.evaluate(() => window.__pwned)).toBeUndefined();
  await expect(page).toHaveURL(/\/algolia\/blog\/$/);

  // Confirming an IME candidate in Safari sends Enter with keyCode 229.
  await input.fill('kw');
  await expect(options).toHaveCount(2);
  await input.evaluate(el => el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', keyCode: 229, bubbles: true, cancelable: true })));
  await page.waitForTimeout(200);
  await expect(page).toHaveURL(/\/algolia\/blog\/$/);

  await page.keyboard.press('ArrowDown');
  await input.fill('slow');
  await expect(page.locator('#search-results')).toHaveAttribute('aria-busy', 'true');
  await expect(input).not.toHaveAttribute('aria-activedescendant');
  await page.keyboard.press('ArrowDown');
  await expect(input).not.toHaveAttribute('aria-activedescendant');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/algolia\/blog\/math\/$/);
});

test('search: visitors can turn off the / shortcut and the choice persists', async ({ page }) => {
  await page.goto('/fuse/blog/');
  const toggle = page.locator('#search-toggle-desktop');
  const dialog = page.locator('#search-dialog');
  await expect(toggle).toHaveAttribute('aria-keyshortcuts', '/ Control+K Meta+K');
  await toggle.click();
  const checkbox = page.getByRole('checkbox', { name: 'Press / to open search' });
  // The footer drops down with the results.
  await expect(checkbox).toBeHidden();
  await page.locator('#search-input').fill('x');
  await expect(checkbox).toBeChecked();
  await checkbox.uncheck();
  await expect(toggle).toHaveAttribute('aria-keyshortcuts', 'Control+K Meta+K');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await page.keyboard.press('/');
  await expect(dialog).toBeHidden();
  await page.reload();
  await page.keyboard.press('/');
  await expect(dialog).toBeHidden();
  await page.keyboard.press('Control+k');
  await expect(dialog).toBeVisible();
  await page.locator('#search-input').fill('x');
  await expect(checkbox).not.toBeChecked();
  await checkbox.check();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await page.keyboard.press('/');
  await expect(dialog).toBeVisible();
});

test('search: pending results cannot be opened and same-page results close the dialog', async ({ page }) => {
  await page.goto('/algolia/blog/guide/');
  await page.evaluate(() => {
    window.openedSearchTabs = [];
    window.open = url => { window.openedSearchTabs.push(url); return null; };
    const pending = new Promise(resolve => { window.finishSearch = resolve; });
    window['algoliasearch/lite'] = { liteClient: () => ({ search: async ({ requests: [{ query }] }) => {
      const next = query === 'next';
      if (next) await pending;
      const uri = next ? '#final-section' : '/algolia/blog/gallery/';
      return { results: [{ hits: [{ uri, title: query, content: query }] }] };
    } }) };
  });
  const toggle = page.locator('#search-toggle-desktop');
  await toggle.click();
  const dialog = page.getByRole('dialog', { name: 'Search' });
  const input = dialog.getByRole('combobox');
  const listbox = dialog.getByRole('listbox');
  const option = listbox.getByRole('option');
  const openedTabs = () => page.evaluate(() => window.openedSearchTabs);
  await input.fill('first');
  await expect(option).toContainText('first');
  await input.fill('next');
  await expect(listbox).toHaveAttribute('aria-busy', 'true');

  await option.click({ button: 'middle' });
  expect(await openedTabs()).toEqual([]);
  await option.click();
  await expect(page).toHaveURL(/\/algolia\/blog\/guide\/$/);
  for (const key of ['Control+Enter', 'Meta+Enter', 'Shift+Enter']) await input.press(key);
  await page.evaluate(() => window.finishSearch());
  await expect(option).toContainText('next');
  expect(await openedTabs()).toEqual([]);

  await input.press('Control+Enter');
  expect(await openedTabs()).toEqual([expect.stringMatching(/\/guide\/#final-section$/)]);
  await input.press('Enter');
  await expect(page).toHaveURL(/\/guide\/#final-section$/);
  await expect(dialog).toBeHidden();
  await expect(toggle).not.toBeFocused();
});

test('search: the / shortcut can be turned off when browser storage is full', async ({ page }) => {
  await page.addInitScript(() => {
    const setItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === 'search-slash') throw new DOMException('Storage is full', 'QuotaExceededError');
      return setItem.call(this, key, value);
    };
  });
  await page.goto('/fuse/blog/');
  const toggle = page.locator('#search-toggle-desktop');
  const dialog = page.getByRole('dialog', { name: 'Search' });
  const checkbox = dialog.getByRole('checkbox', { name: 'Press / to open search' });
  await toggle.click();
  await page.locator('#search-input').fill('x');
  await checkbox.uncheck();
  await expect(checkbox).not.toBeChecked();
  await expect(toggle).toHaveAttribute('aria-keyshortcuts', 'Control+K Meta+K');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await page.keyboard.press('/');
  await expect(dialog).toBeHidden();
  await page.keyboard.press('Control+k');
  await page.locator('#search-input').fill('x');
  await expect(checkbox).not.toBeChecked();
});

test('search: closing and reopening invalidates a queued Enter', async ({ page }) => {
  await page.goto('/algolia/blog/guide/');
  await page.evaluate(() => {
    window['algoliasearch/lite'] = { liteClient: () => ({ search: async ({ requests: [{ query }] }) => {
      if (query === 'old') await new Promise(resolve => { window.finishOldSearch = resolve; });
      return { results: [{ hits: [{ uri: '#final-section', title: query, content: query }] }] };
    } }) };
  });
  const toggle = page.locator('#search-toggle-desktop');
  await toggle.click();
  const dialog = page.getByRole('dialog', { name: 'Search' });
  const input = dialog.getByRole('combobox');
  await input.fill('old');
  await expect.poll(() => page.evaluate(() => Boolean(window.finishOldSearch))).toBe(true);
  await input.press('Enter');
  await page.evaluate(() => {
    document.getElementById('search-dialog').close();
    document.getElementById('search-toggle-desktop').click();
    window.finishOldSearch();
  });
  await expect(dialog).toBeVisible();
  await expect(input).toBeFocused();
  await expect(input).toHaveValue('');
  await expect(page).toHaveURL(/\/guide\/$/);
  await input.fill('fresh');
  await expect(dialog.getByRole('option')).toContainText('fresh');
  await input.press('Enter');
  await expect(page).toHaveURL(/\/guide\/#final-section$/);
});

test('mobile: search footer and last result fit above the keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await mockAlgolia(page);
  await page.getByRole('button', { name: 'Menu' }).click();
  await page.locator('#search-toggle-mobile').click();
  const dialog = page.getByRole('dialog', { name: 'Search' });
  const input = dialog.getByRole('combobox');
  const listbox = dialog.getByRole('listbox');
  await input.fill('mobile');
  const last = listbox.getByRole('option').last();
  await expect(last).toBeAttached();
  await page.evaluate(() => {
    Object.defineProperty(window.visualViewport, 'height', { configurable: true, value: 220 });
    window.visualViewport.dispatchEvent(new Event('resize'));
    Object.defineProperty(window.visualViewport, 'offsetTop', { configurable: true, value: 35 });
    window.visualViewport.dispatchEvent(new Event('scroll'));
  });
  await expect(dialog).toHaveCSS('height', '220px');
  await expect(dialog).toHaveCSS('top', '35px');
  await input.press('ArrowUp');
  await expect(last).toHaveAttribute('aria-selected', 'true');
  await expect.poll(() => dialog.evaluate(el => {
    const list = el.querySelector('#search-results').getBoundingClientRect();
    const option = el.querySelector('#search-results li:last-child').getBoundingClientRect();
    const footer = el.querySelector('.search-footer').getBoundingClientRect();
    // The list starts at the header's fractional bottom; scrolling snaps to whole pixels.
    return option.top >= list.top - 1 && option.bottom <= list.bottom + 1 && footer.bottom <= 255;
  })).toBe(true);
});

// Clicks a search toggle or the backdrop, pauses the header transitions halfway and
// returns the search bar's box at the start and at that midpoint.
function searchBarMidway(page, action) {
  return page.evaluate(action => new Promise(resolve => {
    const dialog = document.getElementById('search-dialog');
    const bar = dialog.querySelector('.search-bar');
    const dropdown = document.getElementById('search-dropdown');
    const state = () => {
      const { x, y, width, height } = bar.getBoundingClientRect();
      return { x, y, width, height, open: dialog.open, dropdown: dropdown.getClientRects().length > 0 };
    };
    if (action === 'backdrop') {
      dialog.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
      dialog.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    } else {
      document.getElementById(action).click();
    }
    const start = state();
    const transitions = ['header-desktop', 'header-mobile']
      .flatMap(id => document.getElementById(id).getAnimations({ subtree: true }))
      .filter(animation => 'transitionProperty' in animation);
    for (const animation of transitions) {
      animation.pause();
      animation.currentTime = 150;
    }
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const middle = state();
      for (const animation of transitions) animation.play();
      resolve({ start, middle });
    }));
  }), action);
}

test('desktop: the search bar grows out of the header button and shrinks back into it', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await mockAlgolia(page);
  const header = page.locator('#header-desktop');
  const toggle = page.locator('#search-toggle-desktop');
  const bar = page.locator('#search-dialog .search-bar');
  const dialog = page.getByRole('dialog', { name: 'Search' });
  const dropdown = page.locator('#search-dropdown');
  const closed = await toggle.boundingBox();
  const themeSwitch = await header.locator('.theme-switch').boundingBox();

  // It starts over the 2.5rem button and widens towards the title to 24rem, at the same height.
  const opening = await searchBarMidway(page, 'search-toggle-desktop');
  expect(Math.round(opening.start.width)).toBe(Math.round(closed.width));
  expect(opening.middle.width).toBeGreaterThan(closed.width + 10);
  expect(opening.middle.width).toBeLessThan(400);
  // Rounding can match a frame before the toggle reaches its final position.
  await expect.poll(async () => (await bar.boundingBox()).width).toBeCloseTo(408, 3);
  const open = await bar.boundingBox();
  expect(Math.round(open.y)).toBe(Math.round(closed.y));
  expect(open.x + open.width).toBeLessThan(themeSwitch.x);
  expect(await toggle.boundingBox()).toEqual(open);
  expect(await header.locator('.theme-switch').boundingBox()).toEqual(themeSwitch);
  await expect(header).toHaveClass(/\bopen\b/);
  await expect(page.locator('body')).toHaveClass(/\bblur\b/);

  // The results drop down below the header once there is a query.
  await expect(dropdown).toBeHidden();
  await page.locator('#search-input').fill('kw');
  await expect(dropdown.getByRole('option')).toHaveCount(3);
  const headerBox = await header.boundingBox();
  const dropdownBox = await dropdown.boundingBox();
  expect(dropdownBox.y).toBe(headerBox.y + headerBox.height);
  expect(Math.round(dropdownBox.width)).toBe(510);
  // The first result is the one Enter opens.
  await expect(dropdown.locator('.suggestion').first()).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');

  // A click outside hides the results and shrinks the bar before the dialog closes.
  const closing = await searchBarMidway(page, 'backdrop');
  expect(closing.start.dropdown).toBe(false);
  expect(closing.middle).toMatchObject({ open: true, dropdown: false });
  expect(closing.middle.width).toBeGreaterThan(closed.width + 10);
  expect(closing.middle.width).toBeLessThan(400);
  await expect(dialog).toBeHidden();
  await expect(header).not.toHaveClass(/\bopen\b/);
  await expect(page.locator('body')).not.toHaveClass(/\bblur\b/);
  expect(await toggle.boundingBox()).toEqual(closed);
  await expect(toggle).toBeFocused();
});

test('mobile: the search row of the menu slides up into the header', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await mockAlgolia(page);
  const header = page.locator('#header-mobile');
  const menuToggle = page.getByRole('button', { name: 'Menu' });
  const bar = page.locator('#search-dialog .search-bar');
  await expect(page.locator('#search-toggle-mobile')).toBeHidden();
  await menuToggle.click();
  const row = await page.locator('#menu-mobile .search-wrapper').boundingBox();
  expect(row.y).toBeGreaterThan(0);

  // The menu loses its top padding and border at once, as before; then the row slides up.
  const opening = await searchBarMidway(page, 'search-toggle-mobile');
  expect(opening.start).toMatchObject({ ...row, y: expect.any(Number) });
  expect(Math.abs(opening.start.y - row.height)).toBeLessThan(1);
  expect(opening.middle.y).toBeGreaterThan(1);
  expect(opening.middle.y).toBeLessThan(row.height - 1);
  await expect.poll(async () => (await bar.boundingBox()).y).toBe(0);
  expect(await bar.boundingBox()).toEqual({ ...row, y: 0 });
  await expect(header).toHaveClass(/\bopen\b/);
  await expect(page.locator('#menu-mobile a.menu-item').first()).toBeHidden();
  await expect(page.locator('#search-cancel')).toBeVisible();
  await expect(page.locator('#search-input')).toBeFocused();

  await page.locator('#search-input').fill('kw');
  await expect(page.locator('#search-dropdown').getByRole('option')).toHaveCount(3);
  expect(await page.locator('#search-dropdown').boundingBox()).toMatchObject({ x: 0, y: row.height, width: 390 });

  await page.keyboard.press('Escape');
  await expect(page.locator('#search-dialog')).toBeHidden();
  await expect(header).not.toHaveClass(/\bopen\b/);
  await expect(menuToggle).toHaveAttribute('aria-expanded', 'false');
  await expect(menuToggle).toBeFocused();
});

test('search: the bar stays still when motion is reduced and opens from shortcuts without a menu', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/fuse/blog/');
  // Reduced motion makes the slot's transitions instant.
  const toggle = page.locator('#search-toggle-desktop');
  expect(await toggle.evaluate(el => Math.max(...getComputedStyle(el).transitionDuration.split(',').map(parseFloat)))).toBeLessThan(0.001);
  await toggle.click();
  await expect.poll(async () => Math.round((await page.locator('#search-dialog .search-bar').boundingBox()).width)).toBe(408);
  await page.keyboard.press('Escape');
  await expect(page.locator('#search-dialog')).toBeHidden();

  // With the menu closed, the mobile bar covers the header.
  await page.setViewportSize({ width: 390, height: 844 });
  await page.keyboard.press('Control+k');
  await expect(page.locator('#search-input')).toBeFocused();
  await expect.poll(() => page.locator('#search-dialog .search-bar').boundingBox()).toMatchObject({ x: 0, y: 0, width: 390 });
  await page.locator('#search-cancel').click();
  await expect(page.locator('#search-dialog')).toBeHidden();
});

test('search: a static header scrolled partly away gets a whole bar above the results', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await mockAlgolia(page);
  await page.evaluate(() => document.body.setAttribute('data-header-desktop', 'normal'));
  const bar = page.locator('#search-dialog .search-bar');
  const dropdown = page.locator('#search-dropdown');
  const fitsAboveResults = async () => {
    const barBox = await bar.boundingBox();
    const dropdownBox = await dropdown.boundingBox();
    return barBox.y >= 0 && barBox.y + barBox.height <= dropdownBox.y;
  };
  for (const scroll of [48, 56]) {
    await page.evaluate(top => window.scrollTo({ top, behavior: 'instant' }), scroll);
    await page.keyboard.press('/');
    await page.locator('#search-input').fill('kw');
    await expect(dropdown.getByRole('option')).toHaveCount(3);
    expect(await fitsAboveResults()).toBe(true);
    await page.keyboard.press('Escape');
    await expect(page.locator('#search-dialog')).toBeHidden();
  }

  // Scrolling the page under the open search moves the bar off the scrolled-away button.
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.locator('#search-toggle-desktop').click();
  await expect.poll(async () => Math.round((await bar.boundingBox()).width)).toBe(408);
  await page.locator('#search-input').fill('kw');
  await expect(dropdown.getByRole('option')).toHaveCount(3);
  await page.mouse.move(640, 600);
  await page.mouse.wheel(0, 90);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(90);
  await expect(page.locator('#search-dialog')).not.toHaveAttribute('data-anchored');
  expect(await fitsAboveResults()).toBe(true);
  // Closing returns focus to the scrolled-away button without scrolling back to it.
  await page.keyboard.press('Escape');
  await expect(page.locator('#search-dialog')).toBeHidden();
  await expect(page.locator('#search-toggle-desktop')).toBeFocused();
  expect(await page.evaluate(() => window.scrollY)).toBe(90);
});

test('search: the bar follows a resize to the mobile header without visualViewport', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, 'visualViewport', { configurable: true, get: () => undefined }));
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/fuse/blog/');
  await page.locator('#search-toggle-desktop').click();
  const bar = page.locator('#search-dialog .search-bar');
  await expect.poll(async () => Math.round((await bar.boundingBox()).width)).toBe(408);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator('#header-mobile')).toHaveClass(/\bopen\b/);
  await expect.poll(() => bar.boundingBox()).toMatchObject({ x: 0, y: 0, width: 390 });
  const cancel = await page.locator('#search-cancel').boundingBox();
  expect(cancel.x + cancel.width).toBeLessThanOrEqual(390);
});

test('mobile: search fits a pinch-zoomed viewport and lines up with the menu row in RTL', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/fuse/blog/ar/');
  await page.locator('#menu-toggle-mobile').click();
  const row = await page.locator('#menu-mobile .search-wrapper').boundingBox();
  const rowIcon = await page.locator('#search-toggle-mobile .search-icon svg').boundingBox();
  await page.locator('#search-toggle-mobile').click();
  // The search icon slides straight up from the menu row, without a sideways jump.
  const icon = page.locator('#search-dialog .search-icon svg');
  await expect.poll(async () => Math.abs((await icon.boundingBox()).y - (rowIcon.y - row.y))).toBeLessThan(1);
  expect(Math.abs((await icon.boundingBox()).x - rowIcon.x)).toBeLessThan(1);

  // A 2× pinch zoom shows 195 CSS px, 100 px from the left of the page.
  await page.evaluate(() => {
    for (const [key, value] of Object.entries({ width: 195, height: 422, offsetLeft: 100, offsetTop: 0 })) {
      Object.defineProperty(window.visualViewport, key, { configurable: true, value });
    }
    window.visualViewport.dispatchEvent(new Event('resize'));
  });
  const dialog = page.locator('#search-dialog');
  await expect.poll(() => dialog.boundingBox()).toMatchObject({ x: 100, y: 0, width: 195 });
  await expect(dialog).not.toHaveAttribute('data-anchored');
  await expect.poll(async () => {
    const cancel = await page.locator('#search-cancel').boundingBox();
    const bar = await page.locator('#search-dialog .search-bar').boundingBox();
    return cancel.x >= 100 && cancel.x + cancel.width <= 295 && bar.x >= 100 && bar.x + bar.width <= 295;
  }).toBe(true);
});

test('search: a quick reopen while closing drops the queued Enter', async ({ page }) => {
  await page.goto('/algolia/blog/guide/');
  await page.evaluate(() => {
    window['algoliasearch/lite'] = { liteClient: () => ({ search: async ({ requests: [{ query }] }) => {
      if (query === 'old') await new Promise(resolve => { window.finishOldSearch = resolve; });
      return { results: [{ hits: [{ uri: '#final-section', title: query, content: query }] }] };
    } }) };
  });
  await page.locator('#search-toggle-desktop').click();
  const dialog = page.getByRole('dialog', { name: 'Search' });
  const input = dialog.getByRole('combobox');
  await input.fill('old');
  await expect.poll(() => page.evaluate(() => Boolean(window.finishOldSearch))).toBe(true);
  await input.press('Enter');
  const reopened = await page.evaluate(() => {
    const dialog = document.getElementById('search-dialog');
    dialog.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    dialog.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    const closing = dialog.classList.contains('is-closing');
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true, cancelable: true }));
    window.finishOldSearch();
    return closing && dialog.open && !dialog.classList.contains('is-closing');
  });
  expect(reopened).toBe(true);
  await expect(input).toBeFocused();
  await expect(input).toHaveValue('');
  await page.evaluate(() => new Promise(resolve => setTimeout(resolve, 500)));
  await expect(page).toHaveURL(/\/guide\/$/);
  await expect(dialog).toBeVisible();
});

test('search: focus after closing follows the visible controls and stays on an opened result', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/algolia/blog/guide/');
  await page.evaluate(() => {
    window['algoliasearch/lite'] = { liteClient: () => ({ search: async ({ requests: [{ query }] }) => ({
      results: [{ hits: [{ uri: '#final-section', title: query, content: query }] }],
    }) }) };
  });
  const menuToggle = page.getByRole('button', { name: 'Menu' });
  const input = page.locator('#search-input');

  // Opened from the mobile menu, then widened to the desktop header.
  await menuToggle.click();
  await page.locator('#search-toggle-mobile').click();
  await expect(input).toBeFocused();
  await page.setViewportSize({ width: 1280, height: 800 });
  await expect(page.locator('#header-desktop')).toHaveClass(/\bopen\b/);
  await page.keyboard.press('Escape');
  await expect(page.locator('#search-dialog')).toBeHidden();
  await expect(page.locator('#search-toggle-desktop')).toBeFocused();

  // A same-page result keeps the focus its navigation gives, not the menu button.
  await page.setViewportSize({ width: 390, height: 844 });
  await menuToggle.click();
  await page.locator('#search-toggle-mobile').click();
  await input.fill('section');
  await expect(page.locator('#search-results').getByRole('option')).toHaveCount(1);
  await input.press('Enter');
  await expect(page).toHaveURL(/\/guide\/#final-section$/);
  await expect(page.locator('#search-dialog')).toBeHidden();
  await expect(menuToggle).not.toBeFocused();
});

for (const { name, viewport } of [{ name: 'desktop', viewport: { width: 1280, height: 800 } }, { name: 'mobile', viewport: { width: 390, height: 844 } }]) {
  test(`${name}: the open search dialog has no critical or region axe violations`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/fuse/blog/');
    if (name === 'mobile') await page.getByRole('button', { name: 'Menu' }).click();
    await page.locator(`#search-toggle-${name}`).click();
    await page.locator('#search-input').fill('Needle');
    await expect(page.locator('.suggestion-title').first()).toBeVisible();
    await page.keyboard.press('ArrowDown');
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.filter(v => v.impact === 'critical' || v.id === 'region').map(v => `${v.id}: ${v.nodes.map(n => n.target).join(', ')}`)).toEqual([]);
  });
}

test('Pele diagrams survive cached content; math, copy controls and persisted theme work', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/fuse/blog/guide/');
  await expect(page.locator('html')).toHaveCSS('font-size', '17px');
  await expect(page.locator('.single-title')).toHaveCSS('letter-spacing', '0.125px');
  await expect(page.locator('script[src*="pele.global"]')).toHaveCount(1);
  await expect(page.locator('script[src*="mermaid"]')).toHaveCount(0);
  await expect(page.locator('.mermaid svg.pele')).toBeVisible();
  await expect(page.locator('.katex').first()).toBeVisible();
  await expect(page.locator('.code-tools .copy').first()).toBeVisible();
  const background = () => page.locator('.mermaid svg.pele').evaluate(svg => getComputedStyle(svg).getPropertyValue('--pele-bg').trim());
  expect(await background()).toBe('#fff');
  // The theme's defaults have no specificity, so site CSS for .mermaid overrides them in both themes.
  const override = await page.addStyleTag({ content: '.mermaid { --pele-bg: rgb(1, 2, 3); }' });
  expect(await background()).toBe('rgb(1, 2, 3)');
  await page.evaluate(() => document.body.setAttribute('theme', 'dark'));
  expect(await background()).toBe('rgb(1, 2, 3)');
  await page.evaluate(() => document.body.setAttribute('theme', 'light'));
  await override.evaluate(element => element.remove());
  expect(await background()).toBe('#fff');
  // Pele colors come from CSS variables: switching the theme recolors the same SVG.
  await page.locator('.mermaid svg.pele').evaluate(svg => { svg.dataset.original = ''; });
  const before = await page.locator('body').getAttribute('cfg-theme');
  for (let i = 0; i < 3 && await page.locator('body').getAttribute('theme') !== 'dark'; i++) {
    await page.locator('#header-desktop .theme-switch').click();
  }
  const after = await page.locator('body').getAttribute('cfg-theme');
  expect(after).not.toBe(before);
  await expect(page.locator('.mermaid svg.pele[data-original]')).toHaveCount(1);
  expect(await background()).toBe('#131417');
  await page.reload();
  await expect(page.locator('body')).toHaveAttribute('cfg-theme', after);
  await expect(page.locator('.mermaid svg.pele')).toBeVisible();
  expect(errors).toEqual([]);
});

test('Pele typesets math labels with KaTeX and shows syntax errors in place', async ({ page }) => {
  const errors = [];
  const consoleErrors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') consoleErrors.push(message.text()); });
  await page.goto('/fuse/blog/pele/');
  const diagrams = page.locator('.mermaid');
  await expect(diagrams).toHaveCount(3);
  await expect(diagrams.nth(0).locator('svg.pele')).toBeVisible();
  await expect(diagrams.nth(0).locator('svg.pele math')).toHaveCount(1);
  await expect(diagrams.nth(0)).not.toContainText('$$');
  // The space reserved for the expression matches its rendered size.
  const fit = await diagrams.nth(0).locator('svg.pele foreignObject').first().evaluate(object => ({
    reserved: Number(object.getAttribute('width')),
    rendered: object.querySelector('math').getBoundingClientRect().width / (object.getScreenCTM()?.a || 1),
  }));
  expect(Math.abs(fit.reserved - fit.rendered)).toBeLessThan(1);
  // A diagram that cannot be drawn shows the error instead and does not stop the others.
  await expect(diagrams.nth(2).locator('svg.pele')).toHaveCount(0);
  await expect(diagrams.nth(2)).not.toBeEmpty();
  expect(consoleErrors.length).toBeGreaterThan(0);
  expect(errors).toEqual([]);
});

test('Pele offers localized zoom controls for diagrams shrunk to fit', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/fuse/blog/pele/');
  const sequence = page.locator('.mermaid').nth(1);
  await expect(sequence.locator('svg.pele-sequence')).toBeVisible();
  await expect(sequence.getByRole('button', { name: 'Zoom in' })).toHaveCount(1);
  await expect(sequence.getByRole('button', { name: 'Zoom out' })).toHaveCount(1);
  await page.goto('/fuse/blog/ar/pele/');
  await expect(page.locator('.mermaid svg.pele-sequence')).toBeVisible();
  await expect(page.locator('.mermaid').getByRole('button', { name: 'تكبير', exact: true })).toHaveCount(1);
  await expect(page.locator('.mermaid').getByRole('button', { name: 'تصغير', exact: true })).toHaveCount(1);
  // Measuring math labels must not widen a right-to-left page.
  await expect(page.locator('.mermaid svg.pele math')).toHaveCount(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});

// The referrer meta tag is covered by tests/security-defaults.test.mjs; the fixture overrides head/meta.html.
test('Mermaid renderer from front matter uses securityLevel "strict" unless the config says "loose"', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/fuse/blog/mermaid-renderer/');
  await expect(page.locator('script[src*="mermaid.min.js"]')).toHaveCount(1);
  await expect(page.locator('script[src*="pele"]')).toHaveCount(0);
  await expect(page.locator('.mermaid svg')).toBeVisible();
  await expect(page.locator('.mermaid svg.pele')).toHaveCount(0);
  const securityLevel = () => page.evaluate(() => mermaid.mermaidAPI.getConfig().securityLevel);
  expect(await page.evaluate(() => window.config.mermaid)).toEqual({ renderer: 'mermaid', securityLevel: 'strict' });
  expect(await securityLevel()).toBe('strict');
  // The theme switch re-initializes Mermaid from window.config.
  const rerender = async mermaidConfig => {
    await page.evaluate(value => {
      window.config.mermaid = value;
      document.querySelector('.mermaid').innerHTML = '';
    }, mermaidConfig);
    // Up to two clicks, as one of the switch's three modes looks like the mode before it.
    const before = await page.locator('body').getAttribute('theme');
    for (let i = 0; i < 2 && await page.locator('body').getAttribute('theme') === before; i++) await page.locator('#header-desktop .theme-switch').click();
    await expect(page.locator('.mermaid svg')).toBeVisible();
  };
  await rerender({ renderer: 'mermaid', securityLevel: 'loose' });
  expect(await securityLevel()).toBe('loose');
  // "loose" runs `click` callbacks, which are bound after the SVG is inserted.
  await page.evaluate(() => {
    window.mermaidClicked = [];
    window.onMermaidClick = id => window.mermaidClicked.push(id);
    const element = document.querySelector('.mermaid');
    window.config.data[element.id] = 'graph LR\n    A[Mermaid] --> B[Renderer]\n    click A onMermaidClick';
  });
  await rerender({ renderer: 'mermaid', securityLevel: 'loose' });
  await page.locator('.mermaid .node').filter({ hasText: 'Mermaid' }).click();
  expect(await page.evaluate(() => window.mermaidClicked)).toEqual(['A']);
  await rerender({ renderer: 'mermaid', securityLevel: 'antiscript' });
  expect(await securityLevel()).toBe('strict');
  await rerender({ renderer: 'mermaid' });
  expect(await securityLevel()).toBe('strict');
  expect(errors).toEqual([]);
});

test('mobile navigation and search survive resizing', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/fuse/blog/');
  const menuToggle = page.getByRole('button', { name: 'Menu' });
  await expect(menuToggle).toHaveAttribute('aria-expanded', 'false');
  await menuToggle.click();
  await expect(page.locator('#menu-mobile')).toHaveClass(/active/);
  await expect(menuToggle).toHaveAttribute('aria-expanded', 'true');
  await page.locator('#mask').click({ position: { x: 300, y: 820 } });
  await expect(page.locator('#menu-mobile')).not.toHaveClass(/active/);
  await expect(menuToggle).toHaveAttribute('aria-expanded', 'false');
  await menuToggle.click();
  await page.locator('#search-toggle-mobile').click();
  await expect(page.locator('#search-input')).toBeFocused();
  const dialog = await page.locator('#search-dialog').boundingBox();
  expect(dialog).toMatchObject({ x: 0, y: 0, width: 390, height: 844 });
  await page.locator('#search-input').fill('Needle');
  await expect(page.locator('#search-results .suggestion-title')).toContainText('Search');
  // Cancel closes the menu with the search, as the menu's search row is gone.
  await page.locator('#search-cancel').click();
  await expect(page.locator('#search-dialog')).toBeHidden();
  await expect(menuToggle).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('#header-mobile')).not.toHaveClass(/\bopen\b/);
  await expect(page.locator('body')).not.toHaveClass(/\bblur\b/);
  await expect(menuToggle).toBeFocused();
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.locator('#search-toggle-desktop').click();
  await expect(page.locator('#search-input')).toHaveValue('');
  await page.locator('#search-input').fill('Needle');
  await expect(page.locator('#search-results .suggestion-title')).toContainText('Search');
});

test('header, share and back controls are labelled and keyboard-operable', async ({ page, context }) => {
  await context.route('https://x.com/**', route => route.fulfill({ body: '' }));
  await page.goto('/fuse/blog/');
  await page.goto('/fuse/blog/gallery/');
  await expect(page.locator('a[href^="javascript:"]')).toHaveCount(0);

  const header = page.locator('#header-desktop');
  await expect(header.getByRole('button', { name: 'Search' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Clear', includeHidden: true })).toBeAttached();
  await expect(page.getByRole('combobox', { name: 'Search', includeHidden: true })).toBeAttached();
  await expect(header.getByRole('combobox', { name: 'Select Language' })).toBeAttached();

  const themeSwitch = header.getByRole('button', { name: /^Switch Theme/ });
  await expect(themeSwitch).toHaveAccessibleName('Switch Theme: Auto');
  await themeSwitch.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('body')).toHaveAttribute('cfg-theme', 'dark');
  await expect(themeSwitch).toHaveAccessibleName('Switch Theme: Dark');
  await page.keyboard.press('Space');
  await expect(page.locator('body')).toHaveAttribute('cfg-theme', 'light');
  await expect(themeSwitch).toHaveAccessibleName('Switch Theme: Light');
  await expect(page.locator('#header-mobile .theme-switch')).toHaveAttribute('aria-label', 'Switch Theme: Light');

  const shareOnX = page.getByRole('link', { name: 'Share on X' });
  await shareOnX.focus();
  const opened = context.waitForEvent('page');
  await page.keyboard.press('Enter');
  await expect(await opened).toHaveURL(/^https:\/\/x\.com\/intent\/tweet\?/);
});

test('icons are inline SVG and load no files', async ({ page }) => {
  const fontBytes = {};
  const iconRequests = [];
  page.on('requestfinished', async request => {
    if (/\/lib\/(lucide|simple-icons)\//.test(request.url())) iconRequests.push(request.url());
    if (request.resourceType() !== 'font') return;
    const { responseBodySize } = await request.sizes();
    fontBytes[page.url()] = (fontBytes[page.url()] || 0) + responseBodySize;
  });
  for (const path of ['/fuse/blog/', '/fuse/blog/gallery/', '/fuse/blog/tags/icons/', '/fuse/blog/404.html']) {
    await page.goto(path, { waitUntil: 'networkidle' });
    await expect(page.locator('i[class*=":"]')).toHaveCount(0);
    await expect(page.locator('#header-desktop .theme-switch svg.icon')).toHaveCount(3);
    const { violations } = await new AxeBuilder({ page }).withRules(['svg-img-alt']).analyze();
    expect(violations).toEqual([]);
    expect(fontBytes[page.url()] || 0).toBeLessThanOrEqual(60 * 1024);
  }
  expect(iconRequests).toEqual([]);

  // Icon-only social links are named by their icon.
  await page.goto('/fuse/blog/');
  await expect(page.locator('.home-profile .links svg[role="img"]').first()).toHaveAttribute('aria-label', /\S/);
  // Each theme mode shows its own icon.
  const visibleIcon = () => page.locator('#header-desktop .theme-switch svg:visible').getAttribute('class');
  await expect.poll(visibleIcon).toContain('theme-icon-auto');
  await page.locator('#header-desktop .theme-switch').click();
  await expect.poll(visibleIcon).toContain('theme-icon-dark');

  await page.goto('/fuse/blog/inline-icons/');
  await expect(page.locator('.single > .content > p > svg.icon').last()).toBeVisible();
  await expect(page.locator('.single > .content .admonition svg.icon')).toHaveCount(2);
  // Only the title icon is positioned; icons in the admonition body stay in the text flow.
  await expect(page.locator('.single > .content .admonition .admonition-content svg.icon')).toHaveCSS('position', 'static');
  await expect(page.locator('.single > .content').getByRole('img', { name: 'Checked', exact: true })).toHaveCount(2);
  await expect(page.locator('.single > .content').getByRole('img', { name: 'Unchecked', exact: true })).toHaveCount(1);
  const { violations } = await new AxeBuilder({ page }).include('.single > .content').withRules(['svg-img-alt', 'label']).analyze();
  expect(violations).toEqual([]);

  // The icon in the author name of a byline is inline too.
  await page.goto('/fuse/blog/author-icon/');
  await expect(page.locator('.post-author .author svg.icon').last()).toBeVisible();
});

test('local SVGs retain their fills', async ({ page }) => {
  await page.goto('/fuse/blog/icon-prose/');
  const icon = page.getByRole('img', { name: 'Custom SVG' });
  await expect(icon.locator('path').first()).toHaveCSS('fill', 'rgb(255, 0, 0)');
  await expect(icon.locator('path').last()).toHaveCSS('fill', 'none');
});

test('desktop: submenus unfold beside or on their parent and fold again', async ({ page }) => {
  await page.addInitScript(() => document.addEventListener('DOMContentLoaded', () => document.body.setAttribute('data-header-desktop', 'auto')));
  await page.setViewportSize({ width: 800, height: 600 });
  await page.goto('/fuse/blog/zh-cn/guide/');
  const header = page.locator('#header-desktop');
  const parents = header.locator('.menu-parent');
  const [posts, more] = [parents.nth(0), parents.nth(1)];
  await expect(posts.locator('.menu-link')).toHaveClass(/active/);

  await posts.locator('summary').click();
  await expect(posts.locator('.sub-menu')).toBeVisible();
  // The parents fill the height of the header, and the submenu starts below it.
  const { height } = await header.boundingBox();
  for (const part of [posts.locator('.menu-link'), posts.locator('summary'), more.locator('summary'), page.locator('#search-toggle-desktop')]) {
    const box = await part.boundingBox();
    expect(Math.abs(box.y + box.height / 2 - height / 2)).toBeLessThan(2);
  }
  expect((await posts.locator('.sub-menu').boundingBox()).y).toBeGreaterThan(height);
  // The submenu is not cut off, in either direction.
  for (const dir of ['ltr', 'rtl']) {
    await page.evaluate(dir => { document.documentElement.dir = dir; }, dir);
    for (const link of await posts.locator('.sub-menu-item').all()) {
      await expect.poll(() => link.evaluate(element => {
        const { left, right, top, height } = element.getBoundingClientRect();
        return [left + 1, right - 1].every(x => document.elementFromPoint(x, top + height / 2) === element);
      })).toBe(true);
    }
  }
  await page.evaluate(() => { document.documentElement.dir = 'ltr'; });
  const { violations } = await new AxeBuilder({ page }).include('#header-desktop').analyze();
  expect(violations).toEqual([]);

  // The name of a parent without a link unfolds it, and the other one folds.
  await more.getByText('更多').click();
  await expect(more.locator('.sub-menu')).toBeVisible();
  await expect(posts.locator('.sub-menu')).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(more.locator('.sub-menu')).toBeHidden();
  await expect(more.locator('summary')).toBeFocused();
  // The folding entries do not take the focus.
  await page.keyboard.press('Tab');
  await expect(header.locator('.menu-inner > a.menu-item')).toBeFocused();
  await page.keyboard.press('Shift+Tab');

  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await expect(more.locator('.sub-menu-item').first()).toBeFocused();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(more.locator('.sub-menu')).toBeHidden();

  await more.locator('summary').click();
  await page.mouse.click(400, 500);
  await expect(more.locator('.sub-menu')).toBeHidden();
  await more.locator('summary').click();
  await page.keyboard.press('/');
  await expect(page.locator('#search-input')).toBeFocused();
  await expect(more.locator('.sub-menu')).toBeHidden();
  // The open search bar takes its room from the links, not from the title, and only if they do not fit.
  await page.setViewportSize({ width: 700, height: 600 });
  await expect(posts).toBeHidden();
  const cut = () => header.locator('.header-title').evaluate(title => title.scrollWidth - title.clientWidth);
  await expect.poll(cut).toBe(0);
  await page.setViewportSize({ width: 1200, height: 600 });
  await expect(posts).toBeVisible();
  await page.setViewportSize({ width: 800, height: 600 });
  await page.keyboard.press('Escape');
  await expect(posts).toBeVisible();

  // An auto-hiding header takes its submenu along.
  await page.evaluate(() => { document.body.style.minHeight = '3000px'; });
  await more.locator('summary').click();
  await page.evaluate(() => window.scrollTo({ top: 400, behavior: 'instant' }));
  await expect(header).toHaveClass(/is-hidden/);
  await expect(more.locator('.sub-menu')).toBeHidden();

  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await posts.locator('.menu-link').click();
  await expect(page).toHaveURL(/\/zh-cn\/posts\/$/);
});

test('mobile: submenus fold in place, with the one around the page open', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 300 });
  await page.goto('/fuse/blog/zh-cn/guide/');
  await page.locator('#menu-toggle-mobile').click();
  const menu = page.locator('#menu-mobile');
  const parents = menu.locator('.menu-parent');
  const [posts, more] = [parents.nth(0), parents.nth(1)];
  await expect(posts.locator('.sub-menu')).toBeVisible();
  await expect(more.locator('.sub-menu')).toBeHidden();
  await more.locator('summary').click();
  await expect(more.locator('.sub-menu')).toBeVisible();
  await expect(posts.locator('.sub-menu')).toBeVisible();
  const { violations } = await new AxeBuilder({ page }).include('#menu-mobile').analyze();
  expect(violations).toEqual([]);

  // An entry with only an icon shows its title here, but not in the desktop header.
  await expect(menu.locator('> a.menu-item')).toHaveText('RSS');
  await expect(page.locator('#header-desktop a.menu-item')).toHaveText('');

  // The theme and language buttons stay in the header, whose title gives way on a small phone.
  await page.setViewportSize({ width: 320, height: 300 });
  await page.locator('#header-mobile .header-title a').evaluate(element => { element.textContent = 'A title that is much too long for a phone'; });
  const boxes = [];
  for (const selector of ['.header-title', '.theme-switch', '.language', '.menu-toggle']) boxes.push(await page.locator('#header-mobile ' + selector).boundingBox());
  for (let i = 1; i < boxes.length; i++) expect(boxes[i].x).toBeGreaterThanOrEqual(boxes[i - 1].x + boxes[i - 1].width - 0.01);
  expect(boxes.at(-1).x + boxes.at(-1).width).toBeLessThanOrEqual(320);

  // The menu scrolls to entries below the screen.
  const last = menu.locator('> a.menu-item');
  await expect(last).not.toBeInViewport();
  await last.scrollIntoViewIfNeeded();
  await expect(last).toBeInViewport({ ratio: 0.9 });

  await posts.locator('summary').click();
  await expect(posts.locator('.sub-menu')).toBeHidden();
  await posts.locator('.menu-link').click();
  await expect(page).toHaveURL(/\/zh-cn\/posts\/$/);
});

for (const { language, dir } of [{ language: '', dir: 'ltr' }, { language: 'ar/', dir: 'rtl' }]) {
  test(`${dir}: header, search dialog and auto TOC follow the language direction`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`/fuse/blog/${language}guide/`);
    await expect(page.locator('html')).toHaveAttribute('dir', dir);
    const box = selector => page.locator(selector).boundingBox();
    const rtl = dir === 'rtl';

    const title = await box('#header-desktop .header-title');
    const menu = await box('#header-desktop .menu');
    expect(rtl ? title.x > menu.x : title.x < menu.x).toBe(true);

    const toc = page.locator('#toc-auto');
    await expect(toc).toBeVisible();
    const tocBox = await toc.boundingBox();
    const article = await box('article.page');
    if (rtl) expect(tocBox.x + tocBox.width).toBeLessThanOrEqual(article.x);
    else expect(tocBox.x).toBeGreaterThanOrEqual(article.x + article.width);
    // Each header link is one piece in menu order, even with Latin names on a right-to-left page,
    // where Firefox gives the space around the name a box of its own.
    const items = page.locator('#header-desktop a.menu-item');
    const xs = [];
    for (const item of await items.all()) {
      const gap = await item.evaluate(el => el.getBoundingClientRect().width - [...el.getClientRects()].reduce((sum, { width }) => sum + width, 0));
      expect(gap).toBeCloseTo(0, 1);
      xs.push((await item.boundingBox()).x);
    }
    expect(xs.length).toBeGreaterThan(1);
    expect(xs).toEqual([...xs].sort((a, b) => rtl ? b - a : a - b));
    const { violations } = await new AxeBuilder({ page }).withRules(['target-size']).analyze();
    expect(violations).toEqual([]);

    await page.locator('#search-toggle-desktop').click();
    await page.locator('#search-input').fill('Needle');
    await expect(page.locator('#search-dropdown')).toBeVisible();
    await expect(page.locator('#search-cancel')).toBeHidden();
    const input = await box('#search-input');
    const icon = await box('#search-dialog .search-icon');
    const clear = await box('#search-clear');
    const dropdown = await box('#search-dropdown');
    expect(rtl ? icon.x > input.x + input.width / 2 : icon.x < input.x + input.width / 2).toBe(true);
    expect(rtl ? clear.x < input.x + input.width / 2 : clear.x > input.x + input.width / 2).toBe(true);
    // The results drop down at the header's end edge: 1.5rem from the viewport at 1280px.
    expect(Math.round(rtl ? dropdown.x : 1280 - dropdown.x - dropdown.width)).toBe(Math.round(1.5 * 17) + await scrollbarWidth(page));
  });
}

test('a long auto TOC stays within the viewport and scrolls to the active section', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 600 });
  await page.goto('/fuse/blog/long-toc/');
  const toc = page.locator('#toc-auto');
  const content = page.locator('#toc-content-auto');
  await expect(toc).toBeVisible();
  expect(await content.evaluate(el => el.scrollHeight > el.clientHeight)).toBe(true);
  await expect(content).toHaveCSS('overflow-y', 'auto');
  const restingBox = await toc.boundingBox();
  expect(restingBox.y + restingBox.height).toBeLessThanOrEqual(600);

  await page.evaluate(() => {
    const top = document.getElementById('section-35').getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top - 10, behavior: 'instant' });
  });
  const active = content.locator('a.active');
  await expect(active).toHaveText('Section 35');
  await expect.poll(() => content.evaluate(el => el.scrollTop)).toBeGreaterThan(0);

  const tocBox = await toc.boundingBox();
  expect(tocBox.y + tocBox.height).toBeLessThanOrEqual(600);
  const contentBox = await content.boundingBox();
  const activeBox = await active.boundingBox();
  expect(activeBox.y).toBeGreaterThanOrEqual(contentBox.y);
  expect(activeBox.y + activeBox.height).toBeLessThanOrEqual(contentBox.y + contentBox.height);

  // Shrinking the window keeps the active link visible in the shorter TOC.
  await page.setViewportSize({ width: 1280, height: 400 });
  await expect.poll(async () => {
    const [c, a] = await Promise.all([content.boundingBox(), active.boundingBox()]);
    return a.y >= c.y && a.y + a.height <= c.y + c.height && c.y + c.height <= 400;
  }).toBe(true);

  // A resize measures the page again: the fixed TOC follows a taller header.
  expect(await toc.evaluate(el => getComputedStyle(el).position)).toBe('fixed');
  const headerHeight = await page.evaluate(() => {
    const header = document.getElementById('header-desktop');
    header.style.height = `${header.offsetHeight + 40}px`;
    window.dispatchEvent(new Event('resize'));
    return header.offsetHeight;
  });
  await expect.poll(() => toc.evaluate(el => el.style.top)).toBe(`${headerHeight + 25.5}px`);
});

for (const { width, path } of [{ width: 390, path: 'long-toc/' }, { width: 820, path: 'long-toc/' }, { width: 390, path: 'ar/guide/' }]) {
  test(`the TOC of ${path} opens from the bottom of a page ${width}px wide`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width, height: 600 });
    await page.goto(`/fuse/blog/${path}`);
    const button = page.locator('.toc-button');
    const toc = page.locator('#toc-auto');
    await expect(button).toBeInViewport({ ratio: .9 });
    await expect(toc).toBeHidden();
    const first = toc.locator('.toc-content a').first();
    await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));

    await button.click();
    await expect(toc.locator('a.active')).toBeInViewport({ ratio: .9 });
    await expect(first).not.toHaveClass(/active/);
    // Pressing what takes no focus, such as a link in Safari, moves it to the element around the TOC.
    await toc.locator('.toc-title').click();
    await expect(page.locator('#main-content')).toBeFocused();
    await expect(toc).toBeVisible();
    const { violations } = await new AxeBuilder({ page }).include('#toc-auto').analyze();
    expect(violations.map(({ id, nodes }) => [id, nodes.map(node => node.target)])).toEqual([]);
    await first.click();
    await expect(toc).toBeHidden();
    await expect(page.locator('.single > .content :is(h2, h3)').first()).toBeInViewport();
    // A tap on the page behind only closes it.
    await button.click();
    await page.mouse.click(width / 2, 100);
    await expect(toc).toBeHidden();
    await button.click();
    await toc.locator('button').click();
    await expect(toc).toBeHidden();
    await button.click();
    await page.keyboard.press('Escape');
    await expect(toc).toBeHidden();
    await expect(button).toBeFocused();
    // The keyboard moves on to the page behind.
    await button.press('Enter');
    await expect(toc).toBeVisible();
    await page.locator('footer.footer a').first().focus();
    await expect(toc).toBeHidden();

    // Beside the page on wide screens.
    await button.click();
    await page.setViewportSize({ width: 1280, height: 600 });
    await expect(toc).toBeVisible();
    await expect.poll(() => toc.evaluate(el => el.matches(':popover-open'))).toBe(false);
    await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
    await expect(toc.locator('a.active')).toHaveCount(1);
    await page.setViewportSize({ width, height: 600 });
    await expect(toc).toBeHidden();
  });
}

test('a finger pulls down the sheet of the TOC to close it, but first scrolls its list', async ({ browser, browserName }) => {
  test.skip(browserName !== 'chromium', 'Playwright only sends the moves of a finger to Chromium');
  const context = await browser.newContext({ viewport: { width: 390, height: 600 }, hasTouch: true, isMobile: true });
  const page = await context.newPage();
  await page.goto('/fuse/blog/long-toc/');
  const cdp = await context.newCDPSession(page);
  // The events carry their own time, so that a slow machine does not change the speed of the finger.
  let time;
  const touch = (type, y) => cdp.send('Input.dispatchTouchEvent', {
    type, timestamp: time / 1000, touchPoints: type === 'touchEnd' ? [] : [{ x: 150, y }],
  });
  const wait = async delay => {
    await page.waitForTimeout(delay);
    time += delay;
  };
  const swipe = async (from, distance, { steps = 10, delay = 20 } = {}) => {
    time = Date.now();
    await touch('touchStart', from);
    for (let step = 1; step <= steps; step++) {
      await wait(delay);
      await touch('touchMove', from + distance * step / steps);
    }
  };
  const toc = page.locator('#toc-auto');
  const list = page.locator('#toc-content-auto');
  const top = () => toc.evaluate(el => Math.round(el.getBoundingClientRect().top));
  const open = async () => {
    await page.locator('.toc-button').tap();
    await expect.poll(top).toBe(180);
  };

  await open();
  await swipe(500, -200);
  await wait(200);
  await touch('touchEnd');
  const scrolled = await list.evaluate(el => el.scrollTop);
  expect(scrolled).toBeGreaterThan(100);
  await swipe(400, 60);
  expect(await top()).toBe(180);
  await touch('touchEnd');
  expect(await list.evaluate(el => el.scrollTop)).toBeLessThan(scrolled);
  await expect(toc).toBeVisible();

  // Back in place after a short pull that stops, closed after a long one.
  await swipe(200, 60);
  expect(await top()).toBe(240);
  await wait(200);
  await touch('touchEnd');
  await expect.poll(top).toBe(180);
  await swipe(200, 250);
  await wait(200);
  await touch('touchEnd');
  await expect(toc).toBeHidden();

  // A tap that moves a little is still one: Chromium hides such moves from the page, Safari does not.
  expect(await toc.evaluate(el => {
    const touch = (type, clientY) => el.dispatchEvent(new TouchEvent(type, {
      bubbles: true, cancelable: true, touches: [new Touch({ identifier: 1, target: el, clientX: 150, clientY })],
    }));
    el.showPopover();
    const kept = [touch('touchstart', 200), touch('touchmove', 203), touch('touchmove', 220)];
    el.dispatchEvent(new TouchEvent('touchcancel'));
    el.hidePopover();
    return kept;
  })).toEqual([true, true, false]);

  // From the top of the list, a quick one is enough.
  await open();
  await list.evaluate(el => { el.scrollTop = 0; });
  await swipe(300, 80, { steps: 2, delay: 10 });
  await touch('touchEnd');
  await expect(toc).toBeHidden();
  expect(await toc.getAttribute('style')).toBeFalsy();
  await open();
  await context.close();
});

test('a button hides the TOC beside the page, on other pages too, but not the sheet of narrow screens', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 600 });
  await page.goto('/fuse/blog/long-toc/');
  const button = page.locator('.toc-button');
  const toc = page.locator('#toc-auto');
  await expect(toc).toBeVisible();
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  await button.click();
  await expect(toc).toBeHidden();
  await expect(button).toHaveAttribute('aria-expanded', 'false');

  await page.goto('/fuse/blog/guide/');
  await expect(button).toHaveAttribute('aria-expanded', 'false');
  await expect(toc).toBeHidden();
  await page.setViewportSize({ width: 390, height: 600 });
  await expect(button).not.toHaveAttribute('aria-expanded', /./);
  await button.click();
  await expect(toc).toBeVisible();
  await page.setViewportSize({ width: 1280, height: 600 });
  await expect(toc).toBeHidden();

  // Shown again where the reader is by then.
  await page.goto('/fuse/blog/long-toc/#section-20');
  await expect(button).toHaveAttribute('aria-expanded', 'false');
  await button.click();
  await expect(toc.locator('a.active')).toHaveText('Section 20');
  await expect(toc.locator('a.active')).toBeInViewport();
  await page.reload();
  await expect(toc).toBeVisible();
});

test('without scripts, the TOC opens on narrow screens and is beside the page on wide ones', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false, reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto('/fuse/blog/long-toc/');
  const toc = page.locator('#toc-auto');
  await expect(toc).toBeHidden();
  await page.locator('.toc-button').click();
  await expect(toc).toBeVisible();
  await toc.locator('button').click();
  await expect(toc).toBeHidden();
  await page.setViewportSize({ width: 1280, height: 800 });
  await expect(toc).toBeVisible();
  await context.close();
});

test('the auto TOC of a page that is not a post follows the content and stays in place', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 600 });
  await page.goto('/fuse/blog/notes/toc/');
  const toc = page.locator('#toc-auto');
  await expect(toc).toBeVisible();
  // No section is marked before its heading is reached.
  await expect(toc.locator('a.active')).toHaveCount(0);
  // A last section too short to fill the screen
  await page.locator('#last ~ p').evaluateAll(paragraphs => paragraphs.slice(1).forEach(el => el.remove()));
  // Right below the header, from the start to the end of the page.
  expect((await toc.boundingBox()).y).toBe(85.5);
  await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
  // The page is long enough for the last heading to reach the top, on a higher screen too, but not on paper.
  await expect(toc.locator('a.active')).toHaveText('Last');
  expect((await toc.boundingBox()).y).toBe(85.5);
  await page.setViewportSize({ width: 1280, height: 700 });
  await expect.poll(() => page.locator('#last').evaluate(el => {
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' });
    return Math.abs(el.getBoundingClientRect().top - parseFloat(getComputedStyle(el).scrollMarginTop));
  })).toBeLessThan(2);
  await page.emulateMedia({ media: 'print' });
  expect(await page.locator('main').evaluate(el => el.offsetHeight - el.firstElementChild.offsetHeight)).toBeLessThan(100);
});

test('the auto TOC is placed again after later DOMContentLoaded handlers change the header', async ({ page }) => {
  // A script after the theme script, like the script shortcode, makes the header taller.
  await page.route('**/fuse/blog/long-toc/', async route => {
    const response = await route.fetch();
    const late = `<script>document.addEventListener('DOMContentLoaded', () => {
      document.getElementById('header-desktop').style.height = '120px';
    });</script>`;
    await route.fulfill({ response, body: (await response.text()).replace('</body>', `${late}</body>`) });
  });
  await page.setViewportSize({ width: 1280, height: 600 });
  await page.goto('/fuse/blog/long-toc/');
  await page.waitForFunction(() => document.readyState === 'complete');
  await page.evaluate(() => {
    const top = document.getElementById('section-35').getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top - 10, behavior: 'instant' });
  });
  const toc = page.locator('#toc-auto');
  await expect.poll(() => toc.evaluate(el => getComputedStyle(el).position)).toBe('fixed');
  await expect.poll(() => toc.evaluate(el => el.style.top)).toBe('145.5px');
});

test('first-screen avatar loads directly and scroll bursts share a frame', async ({ page }) => {
  await page.goto('/fuse/blog/');
  const avatar = page.locator('.home-avatar img');
  await expect(avatar).toHaveAttribute('loading', 'eager');
  await expect(avatar).toHaveAttribute('fetchpriority', 'high');
  await expect(avatar).not.toHaveAttribute('src', /loading\.svg/);
  await expect(avatar).toHaveAttribute('sizes', '6rem');
  // The largest width (288, 3x of 6rem) caps the copies, and the src is the widest copy.
  await expect(avatar).toHaveAttribute('srcset', /\.webp 192w, (\S+\.webp) 288w$/);
  const srcset = await avatar.getAttribute('srcset');
  await expect(avatar).toHaveAttribute('src', srcset.split(', ').at(-1).split(' ')[0]);
  const frames = await page.evaluate(() => {
    let count = 0;
    const original = window.requestAnimationFrame;
    window.requestAnimationFrame = callback => { count++; return original(callback); };
    for (let i = 0; i < 20; i++) window.dispatchEvent(new Event('scroll'));
    window.requestAnimationFrame = original;
    return count;
  });
  expect(frames).toBe(1);
});

test('the home profile stays above the content without posts', async ({ page }) => {
  await page.goto('/fuse/blog/');
  const profile = page.locator('.home-profile');
  const padding = await profile.evaluate(el => getComputedStyle(el).paddingTop);
  const gap = await page.evaluate(() => {
    const home = document.querySelector('.home');
    home.removeAttribute('data-home');
    home.querySelector('.home-posts').outerHTML = '<div class="single"><div class="content"><p>Content</p></div></div>';
    return home.querySelector('.single').getBoundingClientRect().top - home.querySelector('.home-profile').getBoundingClientRect().bottom;
  });
  expect(gap).toBeGreaterThanOrEqual(0);
  await expect(profile).toHaveCSS('padding-top', padding);
});

test('the theme script is a module, starts before later DOMContentLoaded handlers, and a feature that fails to start does not stop the ones after it', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = [];
  const logged = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') logged.push(message.text()); });
  // Without its library, the ECharts feature throws when it starts.
  await page.route('**/echarts.min.js', route => route.abort());
  await page.goto('/fuse/blog/feature-isolation/');
  await expect(page.locator('script[src*="/js/theme"]')).toHaveAttribute('type', 'module');
  // The typing animation and the TOC start after ECharts.
  await expect(page.locator('.typeit > div')).toHaveText('Typed after the chart');
  await expect(page.locator('#toc-auto')).toBeVisible();
  await expect(page.locator('.toc-button')).toHaveAttribute('aria-expanded', 'true');
  expect(logged.some(text => text.includes('the echarts feature failed to start'))).toBe(true);
  // The script shortcode's DOMContentLoaded handler finds the code block already working.
  expect(await page.evaluate(() => window.shortcodeSawTheme)).toBe(true);
  expect(errors).toEqual([]);
  await context.close();
});

test('the theme starts when the config and theme scripts are added after the page has loaded', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  // A site that delays both scripts, e.g. until the reader interacts with the page.
  await page.route('**/fuse/blog/guide/', async route => {
    const response = await route.fetch();
    let html = await response.text();
    const config = html.match(/<script>(window\.config=[\s\S]*?)<\/script>/)[1];
    const src = html.match(/<script src=([^ >]+\/js\/theme[^ >]*\.js)[^>]*><\/script>/)[1];
    html = html.replace(`<script>${config}</script>`, '').replace(/<script src=[^ >]+\/js\/theme[^>]*><\/script>/, '');
    const late = `<script>addEventListener('load', () => setTimeout(() => {
      const config = document.createElement('script');
      config.textContent = ${JSON.stringify(config)};
      document.body.append(config);
      const theme = document.createElement('script');
      theme.type = 'module';
      theme.src = ${JSON.stringify(src)};
      // A module script fires load once it has run.
      theme.onload = () => { window.lateThemeRan = true; };
      document.body.append(theme);
    }));</script>`;
    await route.fulfill({ response, body: html.replace('</body>', `${late}</body>`) });
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/fuse/blog/guide/');
  await page.waitForFunction(() => window.lateThemeRan);
  const menuToggle = page.getByRole('button', { name: 'Menu' });
  await menuToggle.click();
  await expect(menuToggle).toHaveAttribute('aria-expanded', 'true');
  expect(errors).toEqual([]);
});

test('content shortcodes survive cached content and nesting; grouped typing animations run in order', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/fuse/blog/typeit/');
  const lines = page.locator('.typeit > div');
  await expect(lines.nth(0)).toContainText('First typed line', { timeout: 15_000 });
  await expect(lines.nth(1)).toContainText('Second typed line', { timeout: 15_000 });
  // The cursor stays only in the last element of the group, outside its inline elements.
  await expect(lines.nth(0).locator('.ti-cursor')).toHaveCount(0);
  await expect(lines.nth(1).locator('> strong + .ti-cursor')).toHaveCSS('animation-name', 'ti-cursor-blink');
  await expect(page.locator('.typeit > input')).toHaveValue('Typed input', { timeout: 15_000 });
  await expect(page.locator('.raw-check')).toHaveText('Raw HTML');
  await expect(page.getByText('Styled text')).toHaveCSS('color', 'rgb(1, 2, 3)');
  await expect(page.getByText('Nested alpha')).toHaveCSS('color', 'rgb(4, 5, 6)');
  await expect(page.getByText('Nested beta')).toHaveCSS('color', 'rgb(7, 8, 9)');
  expect(await page.evaluate(() => window.scriptOrder)).toEqual(['first', 'second', 'nested a', 'nested b']);
  await expect(page.locator('.mermaid svg.pele')).toBeVisible();
  const ids = await page.$$eval('[id^="id-"]', elements => elements.map(element => element.id));
  expect(new Set(ids).size).toBe(ids.length);
  expect(errors).toEqual([]);
});

// Two seconds of silence.
const silence = () => {
  const wav = Buffer.alloc(44 + 16_000, 128);
  wav.write('RIFF', 0);
  wav.writeUInt32LE(36 + 16_000, 4);
  wav.write('WAVEfmt ', 8);
  [16, 0x00010001, 8000, 8000, 0x00080001].forEach((value, index) => wav.writeUInt32LE(value, 16 + index * 4));
  wav.write('data', 36);
  wav.writeUInt32LE(16_000, 40);
  return wav;
};

test('music shortcode plays the songs of the Meting API, skips those that fail and links to the platform', async ({ page }) => {
  test.skip(isWebKit18(page), 'Playwright 1.48 does not answer the requests of its audio elements');
  const errors = [];
  const requests = [];
  page.on('pageerror', error => errors.push(error.message));
  // Without a sound card, as on CI, Firefox skips to the end of a song that is not muted.
  await page.addInitScript(() => {
    const { play } = HTMLMediaElement.prototype;
    HTMLMediaElement.prototype.play = function () {
      this.muted = true;
      return play.call(this);
    };
  });
  const song = (name, file) => ({ name, artist: 'Artist', url: `https://meting.test/${file}`, pic: '', lrc: 'https://meting.test/lyric' });
  await page.route(/^https:\/\/(api\.injahow\.cn|meting\.test)\//, route => {
    const url = route.request().url();
    if (url.includes('/ok')) return route.fulfill({ contentType: 'audio/wav', body: silence() });
    if (url.includes('/broken')) return route.fulfill({ contentType: 'text/html', body: '' });
    if (url.includes('/lyric')) return route.fulfill({ contentType: 'text/plain', body: '[ti:Song]\n[00:01.00]Second line[00:00.00]First line', headers: { 'Access-Control-Allow-Origin': '*' } });
    requests.push(url.replace(/&r=[\d.]+$/, ''));
    const songs = url.includes('type=playlist') ? [song('One', 'ok1'), song('Two', 'broken'), song('Three', 'ok3')] : [song('Alone', 'broken')];
    return route.fulfill({ contentType: 'application/json', body: JSON.stringify(songs), headers: { 'Access-Control-Allow-Origin': '*' } });
  });
  await page.goto('/fuse/blog/music/');
  const [single, playlist, local] = [0, 1, 2].map(index => page.getByRole('group', { name: 'Music player' }).nth(index));
  await expect(playlist.getByRole('listitem')).toHaveCount(3);
  expect(requests.sort()).toEqual([
    'https://api.injahow.cn/meting/?server=netease&type=song&id=1868553',
    'https://meting.test/api?server=netease&type=playlist&id=60198',
  ]);

  // The song after the first one fails: the player goes on with the next.
  await playlist.getByRole('button', { name: 'Play', exact: true }).click();
  await expect(playlist.getByRole('button', { name: 'Pause' })).toBeVisible();
  await expect(playlist.locator('.music-lines .is-current')).toHaveText('Second line');
  await expect(playlist.locator('.music-name')).toHaveText('Three', { timeout: 10_000 });
  await expect(playlist.locator('.music-list .is-broken')).toContainText('Two');
  await expect(playlist.locator('[aria-current]')).toContainText('Three');

  await single.getByRole('button', { name: 'Play', exact: true }).click();
  await expect(single.getByRole('status')).toContainText('The music could not be played.');
  await expect(single.getByRole('link')).toHaveAttribute('href', 'https://music.163.com/#/song?id=1868553');
  // A file of the site, with lyrics of the site.
  await expect(local.locator('.music-lines .is-current')).toHaveText('Local line');
  // Starting a player pauses the others.
  await expect(playlist.getByRole('button', { name: 'Play', exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});

test('passthrough math renders on the server and loads only the KaTeX stylesheet', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/fuse/blog/math/');
  await expect(page.locator('.content .katex')).toHaveCount(2);
  await expect(page.locator('.content .katex-display')).toBeVisible();
  await expect(page.locator('.content .katex-mathml').first()).toHaveCSS('position', 'absolute');
  // KaTeX >= 0.18 prefixes internal classes; old Hugo's markup must be renamed to match the bundled stylesheet.
  await expect(page.locator('.content .katex-html > .katex-base').first()).toHaveCSS('display', 'inline-block');
  await expect(page.locator('.content .katex-strut').first()).toHaveCSS('display', 'inline-block');
  await expect(page.locator('.content .katex-html .base, .content .katex-html .strut')).toHaveCount(0);
  await expect(page.locator('link[href*="katex"]')).toHaveCount(1);
  await expect(page.locator('script[src*="katex"]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('ECharts renders with the site themes and re-renders on theme switch', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/fuse/blog/echarts/');
  await expect(page.locator('script[src*="echarts.min.js"]')).toHaveCount(1);
  const chart = page.locator('.echarts svg');
  await expect(chart).toBeVisible();
  await expect(chart).toContainText('Weekly visits');
  await expect(chart).toContainText('Visits');
  expect(await page.evaluate(() => echarts.version)).toMatch(/^6\./);
  const background = () => page.locator('.echarts').evaluate(element => echarts.getInstanceByDom(element).getOption().backgroundColor);
  await expect(page.locator('body')).toHaveAttribute('theme', 'light');
  expect(await background()).toBe('rgba(0,0,0,0)');
  for (let i = 0; i < 3 && await page.locator('body').getAttribute('theme') !== 'dark'; i++) await page.locator('#header-desktop .theme-switch').click();
  await expect(page.locator('body')).toHaveAttribute('theme', 'dark');
  expect(await background()).toBe('#1c1f24');
  await expect(chart).toContainText('Weekly visits');
  expect(errors).toEqual([]);
});

test('ECharts loads near the viewport, and printing draws the charts further down', async ({ page }) => {
  const errors = [];
  const requests = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('request', request => { if (request.url().includes('echarts.min')) requests.push(request.url()); });
  await page.goto('/fuse/blog/echarts-lazy/');
  // The TOC starts after ECharts.
  await expect(page.locator('.toc-button')).toHaveAttribute('aria-expanded', 'true');
  await page.waitForTimeout(300);
  expect(requests).toEqual([]);
  const charts = page.locator('.echarts');
  const drawn = page.locator('.echarts:has(svg)');
  await charts.first().scrollIntoViewIfNeeded();
  await expect(charts.first().locator('svg')).toContainText('First chart');
  await expect(drawn).toHaveCount(1);
  await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
  await expect(drawn).toHaveCount(2);
  await expect(charts.last().locator('svg')).toContainText('Second chart');
  await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
  await charts.last().scrollIntoViewIfNeeded();
  await expect(drawn).toHaveCount(2);
  expect(requests).toHaveLength(1);
  expect(errors).toEqual([]);
});

const place = { type: 'Point', coordinates: [121.485, 31.233] };
// A map in the styles of the page, with a dot in its middle, which the dark style loads from
// place.json. "status" has the response of each style.
async function openMap(page, status = {}) {
  const requests = [];
  page.on('request', request => { if (/maplibre-gl|openfreemap/.test(request.url())) requests.push(request.url().split('/').at(-1).replace(/\?.*/, '')); });
  await page.route('https://tiles.openfreemap.org/styles/*', route => {
    const name = route.request().url().split('/').at(-1);
    const data = name === 'dark' ? 'https://tiles.openfreemap.org/place.json' : place;
    const style = {
      version: 8,
      sources: { place: { type: 'geojson', data, attribution: '© Map data' } },
      layers: [
        { id: 'background', type: 'background', paint: { 'background-color': name === 'dark' ? '#000' : '#fff' } },
        { id: 'dot', type: 'circle', source: 'place', paint: { 'circle-radius': 20 } },
      ],
    };
    return route.fulfill({ status: status[name] ?? 200, json: style, headers: { 'access-control-allow-origin': '*' } });
  });
  await page.goto('/fuse/blog/map/');
  await expect(page.locator('.toc-button')).toHaveAttribute('aria-expanded', 'true');
  await page.waitForTimeout(300);
  // Nothing until the reader gets near it.
  expect(requests).toEqual([]);
  const map = page.locator('.loveit-map');
  await map.scrollIntoViewIfNeeded();
  const switchTo = async theme => {
    for (let i = 0; i < 3 && await page.locator('body').getAttribute('theme') !== theme; i++) await page.locator('#header-desktop .theme-switch').click();
    await expect(page.locator('body')).toHaveAttribute('theme', theme);
  };
  const height = () => map.evaluate(element => element.offsetHeight);
  // Firefox has no WebGL 2 without a graphics card.
  const supported = await page.evaluate(() => Boolean(document.createElement('canvas').getContext('webgl2')));
  return { requests, map, link: map.locator('> a'), switchTo, height, supported };
}

test('a map loads near the viewport, follows the theme and prints, else the page links to its place', async ({ page }) => {
  const { requests, map, link, switchTo, height, supported } = await openMap(page);
  await expect(link).toHaveAttribute('href', 'https://www.openstreetmap.org/?mlat=31.233&mlon=121.485#map=12/31.233/121.485');
  if (!supported) {
    await expect(map).toHaveClass(/is-failed/);
    await expect(link).toBeVisible();
    expect(await height()).toBeLessThan(60);
    return;
  }
  await expect(map).toHaveClass(/is-loaded/);
  await expect(link).toBeHidden();
  expect(await height()).toBeGreaterThan(300);
  // The attribution is a <details>, which does not look like those of the content.
  const attribution = map.locator('.maplibregl-ctrl-attrib');
  await expect(attribution).toContainText('© Map data');
  expect(await attribution.locator('summary').evaluate(element => getComputedStyle(element, '::after').content)).toBe('none');

  let release;
  const held = new Promise(resolve => { release = resolve; });
  await page.route('**/place.json', async route => {
    await held;
    await route.fulfill({ json: place, headers: { 'access-control-allow-origin': '*' } });
  });
  await switchTo('dark');
  await expect.poll(() => requests).toContain('place.json');
  await page.emulateMedia({ media: 'print' });
  const print = () => page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
  // Not ready for the printer while its style loads
  await print();
  await expect(link).toBeVisible();
  expect(await height()).toBeLessThan(60);
  release();
  await expect(async () => {
    await print();
    await expect(map).toHaveClass(/is-printed/, { timeout: 100 });
  }).toPass();
  await expect(link).toBeHidden();
  expect(await height()).toBeGreaterThan(300);
});

test('a map whose style or worker fails shows its link, and comes back with the other theme', async ({ page }) => {
  const { map, link, switchTo, height, supported } = await openMap(page, { dark: 404 });
  test.skip(!supported, 'No WebGL 2');
  await expect(map).toHaveClass(/is-loaded/);
  await switchTo('dark');
  await expect(map).toHaveClass(/is-failed/);
  await expect(link).toBeVisible();
  expect(await height()).toBeLessThan(60);
  await switchTo('light');
  await expect(map).toHaveClass(/is-loaded/);
  await expect(link).toBeHidden();

  await page.route('**/maplibre-gl-worker*', route => route.abort());
  const failed = page.waitForEvent('requestfailed', request => request.url().includes('maplibre-gl-worker'));
  await page.reload();
  await expect(page.locator('.toc-button')).toHaveAttribute('aria-expanded', 'true');
  await map.scrollIntoViewIfNeeded();
  await failed;
  // The map covers the link only when it has loaded.
  await link.click({ trial: true });
});

test('Waline loads its UMD build, renders comments and the page views, and follows the dark theme', async ({ page }) => {
  const errors = [];
  const requests = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route(/^https:\/\/emoji\.test\//, route => route.fulfill({ contentType: 'application/json', body: JSON.stringify({ name: 'twemoji', prefix: '', type: 'png', icon: '1f603', items: ['1f603'] }) }));
  await page.route(/^https:\/\/waline\.test\//, route => {
    const request = route.request();
    const url = new URL(request.url());
    const params = Object.fromEntries(url.searchParams);
    requests.push({ method: request.method(), pathname: url.pathname, params, body: request.postDataJSON() });
    const comment = (objectId, text, extra = {}) => ({ objectId, nick: 'Mocked visitor', comment: `<p>${text}</p>`, time: Date.UTC(2025, 0, 5), link: '', avatar: '', like: 0, children: [], ...extra });
    let data = [];
    if (url.pathname === '/api/comment' && params.path) {
      // The second comment awaits moderation, which only its author sees, with a notice.
      data = { page: 1, totalPages: 1, pageSize: 10, count: 2, data: [comment('1', 'Mocked comment'), comment('2', 'Pending comment', { status: 'waiting' })] };
    } else if (url.pathname === '/api/comment' && request.method() === 'POST') {
      data = comment('3', 'New comment');
    } else if (url.pathname === '/api/article') {
      data = [{ time: 42 }];
    }
    route.fulfill({ contentType: 'application/json', body: JSON.stringify({ errno: 0, errmsg: '', data }) });
  });
  // The page is published at waline-评论-%2541/, so the browser escapes its % again.
  await page.goto('/fuse/blog/waline-评论-%252541/');
  await expect(page.locator('script[src*="waline"]')).toHaveCount(1);
  await expect(page.locator('#waline .wl-card .wl-content').first()).toHaveText('Mocked comment');
  await expect(page.locator('#waline .wl-warning')).toHaveCount(1);

  // The post footer shows the page views of the page, counted by the path decoded once, as Waline looks up
  // the comments and as Valine stored them: %25 becomes %, and no more.
  await expect(page.locator('.post-footer .waline-pageview [data-count]')).toHaveText('42');
  await expect(page.locator('.post-footer .waline-pageview')).toBeVisible();
  const path = '/fuse/blog/waline-评论-%2541/';
  expect(requests).toContainEqual(expect.objectContaining({ pathname: '/api/comment', params: expect.objectContaining({ path, lang: 'en' }) }));
  expect(requests).toContainEqual(expect.objectContaining({ method: 'POST', pathname: '/api/article', body: expect.objectContaining({ path, type: 'time', action: 'inc' }) }));
  expect(requests.filter(request => request.pathname === '/api/article')).toHaveLength(1);
  expect(requests.filter(request => request.pathname === '/api/comment' && request.method === 'GET')).toHaveLength(1);

  // Waline takes the colors of the theme, and its text keeps at least 4.5:1 contrast in both themes.
  // Its buttons fade between colors; turn that off so the checks see the final ones.
  await page.addStyleTag({ content: '#waline, #waline * { transition: none !important; }' });
  const colors = () => page.locator('#waline').evaluate(element => {
    // Resolves a CSS color (hex, rgb(), color-mix()) to [r, g, b, a] as the browser computes it.
    const probe = document.createElement('span');
    element.append(probe);
    const rgba = value => {
      probe.style.color = value;
      const [r, g, b, a = 1] = getComputedStyle(probe).color.match(/[\d.]+/g).map(Number);
      return [r, g, b, a];
    };
    const over = ([r, g, b, a], [br, bg, bb]) => [r * a + br * (1 - a), g * a + bg * (1 - a), b * a + bb * (1 - a), 1];
    // The background painted behind a node: its own and its ancestors' backgrounds, over white.
    const painted = node => {
      const layers = [];
      for (let current = node; current; current = current.parentElement) layers.push(rgba(getComputedStyle(current).backgroundColor));
      return layers.reverse().reduce((below, layer) => over(layer, below), [255, 255, 255, 1]);
    };
    const luminance = color => color.slice(0, 3).map(v => v / 255).map(v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
      .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
    const contrast = (a, b) => {
      const [la, lb] = [luminance(a), luminance(b)];
      return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
    };
    const variable = name => getComputedStyle(element).getPropertyValue(name).trim();
    // The placeholder as painted on the editor, in its current (focused or not) state.
    const editor = element.querySelector('.wl-editor');
    const style = getComputedStyle(editor, '::placeholder');
    const [r, g, b, a] = rgba(style.color);
    const background = painted(editor);
    const result = {
      background: variable('--waline-bg-color'),
      link: rgba(variable('--waline-theme-color')).join(),
      border: rgba(variable('--waline-border-color')).join(),
      panelBorder: rgba(getComputedStyle(element.querySelector('.wl-panel')).borderTopColor).join(),
      placeholder: contrast(over([r, g, b, a * Number(style.opacity)], background), background),
    };
    probe.remove();
    return result;
  });
  const editor = page.locator('#waline .wl-editor');
  for (const [theme, background, link] of [['light', '#fff', '29,111,148,1'], ['dark', '#131417', '85,189,226,1']]) {
    await page.evaluate(theme => document.body.setAttribute('theme', theme), theme);
    const { background: actualBackground, link: actualLink, border, panelBorder, placeholder } = await colors();
    expect(actualBackground).toBe(background);
    expect(actualLink).toBe(link);
    // The panel border follows the border color of the palette, not the one Waline resolved on :root.
    expect(panelBorder).toBe(border);
    // The editor placeholder is readable on the editor, which changes background when focused.
    expect(placeholder).toBeGreaterThanOrEqual(4.5);
    await editor.focus();
    expect((await colors()).placeholder).toBeGreaterThanOrEqual(4.5);
    await editor.blur();
    const { violations } = await new AxeBuilder({ page }).include('#waline').withRules(['color-contrast']).analyze();
    expect(violations.flatMap(violation => violation.nodes.map(node => node.target.join(' ')))).toEqual([]);
  }

  await editor.fill('New comment');
  await page.locator('#waline .wl-btn.primary').click();
  await expect(page.locator('#waline .wl-count .wl-num')).toHaveText('3');
  expect(errors).toEqual([]);
});

test('Waline page views stay hidden when they cannot be loaded', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route(/^https:\/\/emoji\.test\//, route => route.abort());
  await page.route(/^https:\/\/waline\.test\//, route => {
    const url = new URL(route.request().url());
    if (url.pathname === '/api/article' || url.searchParams.has('path')) return route.abort();
    route.fulfill({ contentType: 'application/json', body: JSON.stringify({ errno: 0, errmsg: '', data: { page: 1, totalPages: 0, pageSize: 10, count: 0, data: [] } }) });
  });
  const failed = page.waitForEvent('requestfailed', request => request.url().includes('/api/article'));
  await page.goto('/fuse/blog/waline-评论-%252541/');
  await failed;
  await expect(page.locator('#waline .wl-panel')).toBeVisible();
  // The widget offers to reload the comments it could not load.
  await expect(page.locator('#waline .wl-operation')).toBeVisible();
  await expect(page.locator('.post-footer .waline-pageview')).toBeHidden();
  expect(errors).toEqual([]);
});

test('A page with Waline shows only Waline and its page views, whatever its Twikoo options', async ({ page }) => {
  const errors = [];
  const articles = [];
  const twikoo = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route(/^https:\/\/waline\.test\//, route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.pathname === '/api/article') articles.push(request.method());
    // Older Waline servers answer a page view with the count itself.
    const data = url.pathname === '/api/article' ? [42] : url.pathname === '/api/comment' && url.searchParams.has('path') ? { page: 1, totalPages: 0, pageSize: 10, count: 0, data: [] } : [];
    route.fulfill({ contentType: 'application/json', body: JSON.stringify({ errno: 0, errmsg: '', data }) });
  });
  page.on('request', request => {
    if (request.url().includes('twikoo.')) twikoo.push(request.url());
  });
  await page.goto('/fuse/blog/waline-twikoo/');
  // One comment system per page: the Twikoo options do not load Twikoo.
  await expect(page.locator('#tcomment')).toHaveCount(0);
  expect(await page.evaluate(() => 'twikoo' in (window.config.comment ?? {}))).toBe(false);
  await expect(page.locator('.post-footer .waline-pageview [data-count]')).toHaveText('42');
  await expect(page.locator('#waline .wl-empty')).toBeVisible();
  // One view count, counted once: by Waline, not by Twikoo.
  await expect(page.locator('.twikoo-pageview')).toHaveCount(0);
  await expect(page.locator('.post-footer').getByText('views')).toHaveCount(1);
  expect(articles).toEqual(['POST']);
  expect(twikoo).toEqual([]);
  expect(errors).toEqual([]);
});

test('Twikoo loads its bundled build and translation, and renders comments', async ({ page }) => {
  const errors = [];
  const events = [];
  const locales = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('request', request => {
    if (request.url().includes('/lib/twikoo/locales/')) locales.push(new URL(request.url()).pathname);
  });
  // The Twikoo server takes every request as a POST of {event, ...} to its URL.
  await page.route(/^https:\/\/twikoo\.test\//, route => {
    const body = route.request().postDataJSON();
    events.push(body.event === 'COMMENT_GET' ? `${body.event} ${body.url}` : body.event);
    const result = body.event === 'COMMENT_GET'
      ? { data: [{ id: '1', nick: 'Mocked visitor', comment: '<p>Mocked comment</p>', created: Date.UTC(2025, 0, 5), avatar: '', link: '', replies: [] }], more: false, count: 1 }
      : { config: {} };
    route.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(result) });
  });
  await page.goto('/fuse/blog/twikoo/');
  await expect(page.locator('script[src*="twikoo"]')).toHaveAttribute('src', '/fuse/blog/lib/twikoo/twikoo.min.js');
  // Twikoo renders its own #twikoo element inside the container, so the ID appears once.
  await expect(page.locator('#tcomment > #twikoo')).toHaveCount(1);
  await expect(page.locator('#tcomment .tk-comment .tk-content')).toHaveText('Mocked comment');
  expect(events).toContain('COMMENT_GET /fuse/blog/twikoo/');
  // The page sets the Japanese translation, which Twikoo imports from the published locales.
  expect(locales).toEqual(['/fuse/blog/lib/twikoo/locales/ja-JP.js']);
  await expect(page.locator('#tcomment .tk-submit button.tk-send')).toHaveText('送信');
  // Twikoo counts no views on localhost, as here, so the post footer shows none.
  expect(events).not.toContain('COUNTER_GET');
  await expect(page.locator('.post-footer .twikoo-pageview')).toBeHidden();
  expect(errors).toEqual([]);
});

test('Twikoo keeps the sort order and icons of the comments on a narrow screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.route(/^https:\/\/twikoo\.test\//, route => {
    const result = route.request().postDataJSON().event === 'COMMENT_GET'
      ? { data: [{ id: '1', nick: 'Visitor', comment: '<p>Comment</p>', created: Date.UTC(2025, 0, 5), avatar: '', link: '', replies: [] }], more: false, count: 290 }
      : { config: {} };
    route.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(result) });
  });
  await page.goto('/fuse/blog/twikoo/');
  await expect(page.locator('#tcomment .tk-comments-count')).toHaveText('290 件のコメント');
  await expect(page.locator('#tcomment .tk-sort-item')).toHaveCount(3);
  const right = selector => page.locator(selector).evaluate(element => element.getBoundingClientRect().right);
  // They end where the comments do, on the line of the count or below it.
  expect(await right('#tcomment .tk-comments-actions')).toBeCloseTo(await right('#tcomment .tk-comments-title'), 0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320 - await scrollbarWidth(page));
});

test('Twikoo controls have accessible names, also in reply forms', async ({ page }) => {
  const comment = (id, extra = {}) => ({ id, nick: 'Visitor', comment: `<p>Comment ${id}</p>`, created: Date.UTC(2025, 0, 5), avatar: '', link: '', ups: 0, downs: 0, replies: [], ...extra });
  let dislike = 'true';
  await page.route(/^https:\/\/twikoo\.test\//, route => {
    const result = route.request().postDataJSON().event === 'COMMENT_GET'
      ? { data: [comment('1', { ups: 2, replies: [comment('3', { rid: '1', pid: '1' })] }), comment('2', { isOwner: true })], more: false, count: 2 }
      : { config: { SHOW_DISLIKE: dislike } };
    route.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(result) });
  });
  const names = index => page.locator('#tcomment .tk-action').nth(index).getByRole('button');
  await page.goto('/fuse/blog/twikoo/');
  await expect(page.locator('#tcomment .tk-comment')).toHaveCount(3);
  // The count beside an icon stays part of the name.
  for (const [index, label] of ['Like 2', 'Dislike', 'Reply 1'].entries()) await expect(names(0).nth(index)).toHaveAccessibleName(label);
  for (const [index, label] of ['Like', 'Dislike', 'Reply'].entries()) await expect(names(1).nth(index)).toHaveAccessibleName(label);
  // The reader's own comment has a button to delete it.
  for (const [index, label] of ['Delete', 'Like', 'Dislike', 'Reply'].entries()) await expect(names(2).nth(index)).toHaveAccessibleName(label);
  await expect(page.locator('#tcomment').getByRole('textbox', { name: 'Your comment' })).toHaveCount(1);
  await names(1).nth(2).click();
  await expect(page.locator('#tcomment').getByRole('textbox', { name: 'Your comment' })).toHaveCount(2);
  await expect(page.locator('#tcomment').getByRole('link', { name: 'Markdown is supported' })).toHaveCount(2);
  // The page sets the Japanese translation of Twikoo, which labels the fields.
  await expect(page.locator('#tcomment input[name="nick"]').first()).toHaveAccessibleName('名前');
  const { violations } = await new AxeBuilder({ page }).include('#tcomment').withRules(['button-name', 'label', 'link-name']).analyze();
  expect(violations.flatMap(violation => violation.nodes.map(node => node.html))).toEqual([]);

  dislike = 'false';
  await page.reload();
  await expect(page.locator('#tcomment .tk-comment')).toHaveCount(3);
  await expect(names(0)).toHaveCount(2);
  for (const [index, label] of ['Like 2', 'Reply 1'].entries()) await expect(names(0).nth(index)).toHaveAccessibleName(label);
  for (const [index, label] of ['Delete', 'Like', 'Reply'].entries()) await expect(names(2).nth(index)).toHaveAccessibleName(label);
});

for (const [name, counter, shown] of [
  ['shows the page views', { data: {}, time: 1234, updated: 1 }, '1,234'],
  ['shows 0 page views on the first visit', { data: {}, time: 0, updated: 1 }, '0'],
  ['hides the page views that the server cannot count', { message: 'Mocked error' }, null],
  ['hides the page views that cannot be loaded', null, null],
]) {
  test(`Twikoo ${name}`, async ({ page }) => {
    const errors = [];
    const counted = [];
    page.on('pageerror', error => errors.push(error.message));
    // Twikoo counts no views on localhost, so the site is served under another name.
    await page.route(/^http:\/\/loveit\.test\//, async route => {
      const url = new URL(route.request().url());
      const response = await route.fetch({ url: `http://127.0.0.1:48137${url.pathname}${url.search}` });
      await route.fulfill({ response });
    });
    await page.route(/^https:\/\/twikoo\.test\//, route => {
      const body = route.request().postDataJSON();
      let result = body.event === 'COMMENT_GET' ? { data: [], more: false, count: 0 } : { config: {} };
      if (body.event === 'COUNTER_GET') {
        counted.push(body.url);
        if (!counter) return route.abort();
        result = counter;
      }
      route.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(result) });
    });
    // Keeps the promise of twikoo.init, which the theme waits for before it shows the count.
    await page.addInitScript(() => {
      let client;
      Object.defineProperty(window, 'twikoo', {
        set: value => { client = value; },
        get: () => client && { ...client, init: options => (window.twikooReady = client.init(options)) },
      });
    });
    await page.goto('http://loveit.test/fuse/blog/twikoo/');
    await expect(page.locator('#tcomment .tk-submit')).toBeVisible();
    const views = page.locator('.post-footer .twikoo-pageview');
    await page.waitForFunction(() => Boolean(window.twikooReady));
    await page.evaluate(() => window.twikooReady.then(() => {}));
    expect(counted).toEqual(['/fuse/blog/twikoo/']);
    if (shown) {
      await expect(views).toBeVisible();
      await expect(views.locator('[data-count]')).toHaveText(shown);
      await expect(page.locator('.post-footer').getByText('views')).toHaveCount(1);
    } else {
      await expect(views).toBeHidden();
    }
    expect(errors).toEqual([]);
  });
}

// Serves the Twikoo post with content that keeps the comments far below the first screen, and a
// mocked server; 20 comments fill a screen. Returns the URLs that Twikoo requests.
async function longTwikooPost(page, count = 20) {
  const requests = [];
  page.on('request', request => {
    if (/twikoo[^/]*\.js$|^https:\/\/twikoo\.test\//.test(request.url())) requests.push(request.url());
  });
  await page.route(/\/fuse\/blog\/twikoo\/(?:$|\?)/, async route => {
    const response = await route.fetch();
    await route.fulfill({ response, body: (await response.text()).replace('</head>', '<style>.single > .content { min-height: 5000px }</style></head>') });
  });
  await page.route(/^https:\/\/twikoo\.test\//, async route => {
    const comment = index => ({ id: `comment${index}`, nick: 'Visitor', comment: `<p>Comment ${index}</p>`, created: Date.UTC(2025, 0, 5), avatar: '', link: '', replies: [] });
    const result = route.request().postDataJSON().event === 'COMMENT_GET'
      ? { data: Array.from({ length: count }, (_, index) => comment(index)), more: false, count }
      : { config: {} };
    // Long enough for a jump to the comments to end before they show.
    await new Promise(resolve => setTimeout(resolve, 300));
    await route.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(result) });
  });
  return requests;
}

test('a comment system loads nothing until the reader gets near the comments', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const requests = await longTwikooPost(page);
  await page.goto('/fuse/blog/twikoo/');
  await page.waitForTimeout(300);
  expect(requests).toEqual([]);
  await expect(page.locator('script[src*="twikoo.min"]')).toHaveCount(0);
  const comments = page.locator('#comments');
  await expect(comments).toHaveAttribute('data-pending', /.*/);
  await page.evaluate(() => window.scrollTo({ top: document.getElementById('comments').offsetTop - window.innerHeight - 300, behavior: 'instant' }));
  await expect(page.locator('#tcomment .tk-comment')).toHaveCount(20);
  // The library and the module of the theme load once.
  expect(requests.filter(url => url.endsWith('.js') && !url.includes('/locales/')).map(url => new URL(url).pathname).sort())
    .toEqual(['/fuse/blog/js/features/comment/twikoo.js', '/fuse/blog/lib/twikoo/twikoo.min.js']);
  await expect(page.locator('script[src*="twikoo.min"]')).toHaveCount(1);
  await expect(page.locator('#comments template')).toHaveCount(0);
  // A reader who scrolls to the comments needs no room kept for them.
  await expect(comments).not.toHaveAttribute('data-pending', /.*/, { timeout: 1000 });
  expect(errors).toEqual([]);
});

test('a link to a comment and the way back from signing in load the comments at once, a link to the page does not', async ({ page }) => {
  const requests = await longTwikooPost(page);
  await page.goto('/fuse/blog/twikoo/#main-content');
  await page.waitForTimeout(300);
  expect(requests).toEqual([]);
  // Twikoo scrolls to the comment that the hash names.
  await page.evaluate(() => { window.location.hash = '#comment15'; });
  await expect(page.locator('#tcomment .tk-comment')).toHaveCount(20);
  for (const url of ['/fuse/blog/twikoo/#comment15', '/fuse/blog/twikoo/?code=1234']) {
    await page.goto('about:blank');
    await page.goto(url);
    await expect(page.locator('#tcomment .tk-comment'), url).toHaveCount(20);
  }
});

test('the button to the comments follows them when the page grows on the way, until the reader does something else', async ({ page }) => {
  await longTwikooPost(page);
  await page.goto('/fuse/blog/twikoo/');
  await page.waitForTimeout(500);
  const grow = () => page.locator('.single > .content').evaluate(element => { element.style.minHeight = `${element.offsetHeight + 2000}px`; });
  const top = () => page.locator('#comments').evaluate(element => Math.round(element.getBoundingClientRect().top));
  await page.locator('#view-comments').click();
  await page.waitForTimeout(100);
  await grow();
  await expect.poll(top).toBeLessThan(100);
  expect(await top()).toBeGreaterThanOrEqual(0);
  await page.keyboard.press('Shift');
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await grow();
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

for (const [count, viewport] of [[20, { width: 1280, height: 720 }], [20, { width: 390, height: 844 }], [0, { width: 1280, height: 1100 }]]) {
  test(`the button to the comments ends at their top and stays there, with ${count} comments at ${viewport.width}px`, async ({ browser }) => {
    const context = await browser.newContext({ viewport, reducedMotion: 'reduce' });
    const page = await context.newPage();
    await longTwikooPost(page, count);
    await page.goto('/fuse/blog/twikoo/');
    // While the page loads, the browser itself moves the jump along with its target.
    await page.waitForTimeout(500);
    await page.evaluate(() => document.getElementById('view-comments').click());
    await expect(page.locator('#tcomment .tk-submit')).toBeVisible();
    await expect(page.locator('#tcomment .tk-comment')).toHaveCount(count);
    const comments = page.locator('#comments');
    const top = () => comments.evaluate(element => element.getBoundingClientRect().top);
    const before = await top();
    expect(before).toBeGreaterThanOrEqual(0);
    expect(before).toBeLessThan(100);
    if (count) {
      await expect(comments).not.toHaveAttribute('data-pending', /.*/, { timeout: 10_000 });
      expect(await top()).toBe(before);
    } else {
      // Without the room, the page would be too short to keep the comments at the top of the screen.
      await page.waitForTimeout(4000);
      await expect(comments).toHaveAttribute('data-pending', /.*/);
      expect(await top()).toBe(before);
      // Once the reader scrolls up, giving the room back moves nothing on the screen.
      await page.evaluate(() => window.scrollBy({ top: -900, behavior: 'instant' }));
      await expect(comments).not.toHaveAttribute('data-pending', /.*/);
      expect(await top()).toBeCloseTo(before + 900, 0);
    }
    await context.close();
  });
}

test('a post that fits on the screen with its comments keeps no room for them', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 1200 });
  await page.route(/^https:\/\/twikoo\.test\//, route => {
    const result = route.request().postDataJSON().event === 'COMMENT_GET' ? { data: [], more: false, count: 0 } : { config: {} };
    route.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(result) });
  });
  await page.goto('/fuse/blog/twikoo/');
  await expect(page.locator('#tcomment .tk-submit')).toBeVisible();
  const comments = page.locator('#comments');
  await expect(comments).not.toHaveAttribute('data-pending', /.*/);
  expect(await comments.evaluate(element => element.offsetHeight)).toBeLessThan(800);
});

test('printing a post before its comments load leaves no room for them', async ({ page }) => {
  await longTwikooPost(page);
  await page.goto('/fuse/blog/twikoo/');
  const comments = page.locator('#comments');
  await expect(comments).toHaveAttribute('data-pending', /.*/);
  await expect(comments).toHaveCSS('min-height', `${page.viewportSize().height}px`);
  await page.emulateMedia({ media: 'print' });
  await expect(comments).toHaveCSS('min-height', '0px');
});

// A post on a mocked Mastodon server and its replies, in the thread order of /context.
function mastodonThread() {
  const account = (id, acct, name, extra = {}) => ({ id, acct, username: acct.split('@')[0], display_name: name, url: `https://mastodon.test/@${acct}`, avatar_static: `https://mastodon.test/avatars/${id}.png`, emojis: [], ...extra });
  const author = account('1', 'author', 'Post Author');
  const alice = account('2', 'alice', 'Alice :blob:', { emojis: [{ shortcode: 'blob', url: 'https://mastodon.test/emoji/blob.gif', static_url: 'https://mastodon.test/emoji/blob.png' }] });
  const bob = account('3', 'bob@other.test', '', { username: 'bob' });
  const reply = (id, inReplyTo, by, content, extra = {}) => ({ id, in_reply_to_id: inReplyTo, account: by, content, created_at: '2025-01-06T08:30:00.000Z', url: `https://mastodon.test/@${by.acct}/${id}`, language: 'en', emojis: [], media_attachments: [], spoiler_text: '', sensitive: false, ...extra });
  return {
    status: { id: '100', account: author, content: '<p>New post</p>' },
    descendants: [
      reply('101', '100', alice, '<p>Hello <span class="h-card"><a href="https://mastodon.test/@author" class="u-url mention theme-class">@<span>author</span></a></span> <a href="https://example.com/a/very/long/path" class="external"><span class="invisible">https://</span><span class="ellipsis">example.com/a/very</span><span class="invisible">/long/path</span></a> :blob:</p><img src="x" onerror="window.mastodonXSS = 1"><script>window.mastodonXSS = 2</script><p aria-hidden="true"><a href="javascript:window.mastodonXSS = 3" aria-label="Not a link">click</a><iframe src="https://evil.test/"></iframe></p>', { emojis: alice.emojis }),
      reply('102', '101', author, '<p>Thanks!</p>'),
      reply('103', '102', bob, '<p>Third level</p>'),
      reply('104', '103', alice, '<p>Fourth level</p>'),
      // A reply to a post the API leaves out is listed under the root post.
      reply('105', 'gone', bob, '<p>Orphan</p>'),
      reply('106', '100', bob, '<p>Behind a warning</p>', { spoiler_text: 'Spoilers :blob:', emojis: alice.emojis }),
      reply('107', '100', alice, '<p>Sensitive photo</p>', { sensitive: true, media_attachments: [{ type: 'image', url: 'https://mastodon.test/media/1.png', preview_url: 'https://mastodon.test/media/1-small.png', description: 'A cat' }] }),
    ],
  };
}

async function mockMastodon(page, { status = 200, thread = mastodonThread() } = {}) {
  const requests = [];
  await page.route(/^https:\/\/mastodon\.test\//, route => {
    const url = new URL(route.request().url());
    if (!url.pathname.startsWith('/api/')) return route.fulfill({ status: 204 });
    requests.push(url.pathname);
    if (status !== 200) return route.fulfill({ status, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: '{"error":"Record not found"}' });
    const body = url.pathname.endsWith('/context') ? { ancestors: [], descendants: thread.descendants } : thread.status;
    return route.fulfill({ contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify(body) });
  });
  return requests;
}

test('Mastodon comments load when in view, sanitize replies, nest them and follow the dark theme', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const requests = await mockMastodon(page);
  await page.goto('/fuse/blog/mastodon/');
  const root = page.locator('#mastodon');
  const sanitizer = page.locator('script[src*="dompurify/purify.min"]');
  await expect(root.locator('.mastodon-prompt a')).toHaveAttribute('href', 'https://mastodon.test/@author/100');
  // Nothing is requested before the comments come near the viewport.
  await page.waitForTimeout(300);
  expect(requests).toEqual([]);
  await expect(sanitizer).toHaveCount(0);
  await root.scrollIntoViewIfNeeded();
  await expect(sanitizer).toHaveCount(1);
  const replies = root.locator('.mastodon-reply');
  await expect(replies).toHaveCount(7);
  expect(requests.sort()).toEqual(['/api/v1/statuses/100', '/api/v1/statuses/100/context']);
  await expect(root.locator('.mastodon-status')).toHaveText('');
  await expect(root).not.toHaveAttribute('aria-busy', /.*/);

  // Sanitized: no script, handler, iframe or javascript: link, and only Mastodon's own classes.
  expect(await page.evaluate(() => window.mastodonXSS)).toBeUndefined();
  await expect(root.locator('script, iframe, [onerror], .mastodon-content [aria-hidden], .mastodon-content [aria-label]')).toHaveCount(0);
  const first = replies.first();
  await expect(first.locator('.mastodon-content a')).toHaveCount(3);
  await expect(first.locator('.mastodon-content a:not([href])')).toHaveText('click');
  await expect(first.locator('.mastodon-content a.mention')).toHaveAttribute('class', 'u-url mention');
  await expect(first.locator('.mastodon-content a[href^="https://example.com"]')).not.toHaveAttribute('class', /.*/);
  // Mastodon's shortened link text: the hidden parts are not shown.
  await expect(first.locator('.mastodon-content a[href^="https://example.com"]')).toHaveText('example.com/a/very', { useInnerText: true });
  expect(await first.locator('.mastodon-content .ellipsis').evaluate(element => getComputedStyle(element, '::after').content)).toBe('"…"');
  await expect(first.locator('.mastodon-content a[href]').first()).toHaveAttribute('rel', 'nofollow ugc noopener noreferrer');
  await expect(first.locator('.mastodon-content')).toHaveAttribute('lang', 'en');
  // Custom emojis in names and text are static images named by their shortcode.
  await expect(first.locator('.mastodon-display-name img.mastodon-emoji')).toHaveAttribute('src', 'https://mastodon.test/emoji/blob.png');
  await expect(first.locator('.mastodon-content img.mastodon-emoji')).toHaveAttribute('alt', ':blob:');
  await expect(first.locator('.mastodon-acct')).toHaveText('@alice');
  await expect(first.locator('.mastodon-avatar')).toHaveAttribute('alt', '');
  await expect(first.locator('.mastodon-date')).toHaveAttribute('href', 'https://mastodon.test/@alice/101');
  await expect(first.locator('time')).toHaveAttribute('datetime', '2025-01-06T08:30:00.000Z');

  // Replies nest up to three levels; deeper ones are listed at the third.
  const top = root.locator(':scope > .mastodon-replies > .mastodon-reply-item');
  await expect(top).toHaveCount(4);
  await expect(top.nth(0).locator(':scope > .mastodon-replies > li > .mastodon-replies > li')).toHaveCount(2);
  await expect(top.nth(0).locator('.mastodon-replies .mastodon-replies .mastodon-replies')).toHaveCount(0);
  await expect(top.nth(1).locator('.mastodon-content')).toHaveText('Orphan');
  // The post author's replies are marked; a local account's handle is shown as the API gives it
  // (its domain can differ from the API host), a remote one with its domain.
  await expect(root.locator('.mastodon-author')).toHaveCount(1);
  await expect(replies.nth(1).locator('.mastodon-author')).toHaveText('Author');
  await expect(replies.nth(2).locator('.mastodon-acct')).toHaveText('@bob@other.test');
  await expect(replies.nth(2).locator('.mastodon-display-name')).toHaveText('bob');

  // A content warning hides the reply; sensitive media without one is hidden on its own.
  const warned = replies.nth(5).locator('details.mastodon-spoiler');
  await expect(warned.locator('summary')).toContainText('Spoilers');
  await expect(warned.locator('summary img.mastodon-emoji')).toHaveCount(1);
  await expect(warned.locator('.mastodon-content')).toBeHidden();
  await warned.locator('summary').click();
  await expect(warned.locator('.mastodon-content')).toBeVisible();
  const sensitive = replies.nth(6);
  await expect(sensitive.locator(':scope > .mastodon-content')).toHaveText('Sensitive photo');
  await expect(sensitive.locator('details summary')).toHaveText('Sensitive content');
  await expect(sensitive.locator('details img')).toHaveAttribute('alt', 'A cat');
  await expect(sensitive.locator('details img')).toBeHidden();

  const border = () => replies.first().evaluate(element => getComputedStyle(element).borderTopColor);
  await page.evaluate(() => document.body.setAttribute('theme', 'light'));
  const light = await border();
  await page.evaluate(() => document.body.setAttribute('theme', 'dark'));
  expect(await border()).not.toBe(light);

  const { violations } = await new AxeBuilder({ page }).include('#mastodon').analyze();
  expect(violations).toEqual([]);
  expect(errors).toEqual([]);
});

test('Mastodon comments say when there are no replies or they cannot be loaded', async ({ page }) => {
  await mockMastodon(page, { thread: { status: { id: '100', account: { id: '1' } }, descendants: [] } });
  await page.goto('/fuse/blog/mastodon/');
  await page.locator('#mastodon').scrollIntoViewIfNeeded();
  await expect(page.locator('#mastodon .mastodon-status')).toHaveText('No comments yet.');
  await expect(page.locator('#mastodon .mastodon-replies')).toBeHidden();

  await page.unrouteAll();
  await mockMastodon(page, { status: 404 });
  await page.goto('/fuse/blog/mastodon/');
  await page.locator('#mastodon').scrollIntoViewIfNeeded();
  await expect(page.locator('#mastodon .mastodon-status')).toHaveText('The comments could not be loaded.');
  await expect(page.locator('#mastodon .mastodon-status')).toHaveAttribute('role', 'status');
});

const theme = page => page.locator('body').getAttribute('theme');
const chartColors = async page => {
  const texts = page.locator('.echarts svg text');
  // A chart that is gone has no colors, which is no change of theme.
  await expect(texts).not.toHaveCount(0);
  return texts.evaluateAll(texts => [...new Set(texts.map(text => text.getAttribute('fill')))].sort());
};

test('in the auto mode, the whole page follows the color scheme of the system', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/fuse/blog/echarts/');
  await expect(page.locator('.echarts svg')).toBeVisible();
  const light = await chartColors(page);
  const scheme = () => page.evaluate(() => getComputedStyle(document.documentElement).colorScheme);
  const themeColor = page.locator('meta[name="theme-color"]');
  expect(await scheme()).toBe('light');
  await expect(themeColor).toHaveAttribute('content', '#ffffff');

  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(page.locator('body')).toHaveAttribute('theme', 'dark');
  await expect(page.locator('body')).toHaveAttribute('cfg-theme', 'auto');
  // The charts are drawn again in the dark theme.
  await expect.poll(() => chartColors(page)).not.toEqual(light);
  expect(await scheme()).toBe('dark');
  await expect(themeColor).toHaveAttribute('content', '#1b1c20');

  await page.emulateMedia({ colorScheme: 'light' });
  await expect.poll(() => chartColors(page)).toEqual(light);
  await expect(themeColor).toHaveAttribute('content', '#ffffff');
  expect(errors).toEqual([]);
});

test('without JavaScript, the auto mode follows the system, and prints in the light theme', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, colorScheme: 'dark' });
  const page = await context.newPage();
  await page.goto('/fuse/blog/');
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(19, 20, 23)');
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark');
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  await page.emulateMedia({ media: 'screen', colorScheme: 'light' });
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  await context.close();
});

test('the first click of the switch changes the look of the page, all at once', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  const cycle = async () => {
    const modes = [];
    for (let i = 0; i < 3; i++) {
      await page.locator('#header-desktop .theme-switch').click();
      modes.push(await page.locator('body').getAttribute('cfg-theme'));
    }
    return modes;
  };
  await page.goto('/fuse/blog/');
  expect(await cycle()).toEqual(['dark', 'light', 'auto']);
  await page.emulateMedia({ colorScheme: 'dark' });
  expect(await cycle()).toEqual(['light', 'dark', 'auto']);

  // The color of this button has a transition, which the switch leaves out.
  const color = () => page.locator('#back-to-top').evaluate(button => getComputedStyle(button).color);
  const [before, after] = await page.evaluate(() => {
    const color = () => getComputedStyle(document.getElementById('back-to-top')).color;
    const before = color();
    applyTheme('light');
    return [before, color()];
  });
  expect(after).not.toBe(before);
  await page.waitForTimeout(500);
  expect(await color()).toBe(after);

  // On a site with a default of its own, the cycle starts from it.
  await page.evaluate(() => localStorage.clear());
  await page.route('/fuse/blog/', async route => {
    const response = await route.fetch();
    const body = (await response.text()).replace(/cfg-theme="?auto"? data-default-theme="?auto"?/, 'theme=light cfg-theme=light data-default-theme=light');
    await route.fulfill({ response, body });
  });
  await page.goto('/fuse/blog/');
  expect(await theme(page)).toBe('light');
  expect(await cycle()).toEqual(['dark', 'auto', 'light']);
});

test('a theme chosen in another tab, or before coming back to a cached page, applies', async ({ page, context }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/fuse/blog/');
  const other = await context.newPage();
  await other.emulateMedia({ colorScheme: 'light' });
  await other.goto('/fuse/blog/echarts/');
  await page.locator('#header-desktop .theme-switch').click();
  await expect(other.locator('body')).toHaveAttribute('theme', 'dark');
  await expect(other.locator('#header-desktop .theme-switch')).toHaveAccessibleName('Switch Theme: Dark');

  // Playwright turns the back/forward cache off, so this stands in for a page restored from it.
  await page.evaluate(() => {
    localStorage.setItem('theme', 'light');
    window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
  });
  expect(await theme(page)).toBe('light');
  await expect(page.locator('#header-desktop .theme-switch')).toHaveAccessibleName('Switch Theme: Light');
});

test('the theme applies and switches when the browser blocks localStorage', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('Access is denied', 'SecurityError'); } }));
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/fuse/blog/');
  expect(await theme(page)).toBe('dark');
  await page.locator('#header-desktop .theme-switch').click();
  expect(await theme(page)).toBe('light');
  // The choice holds on this page, also when the color scheme of the system changes.
  await page.emulateMedia({ colorScheme: 'light' });
  await page.emulateMedia({ colorScheme: 'dark' });
  expect(await theme(page)).toBe('light');
  expect(errors).toEqual([]);
});

test('a theme chosen while browser storage is full survives printing and a change of the system', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('theme', 'auto');
    Storage.prototype.setItem = () => { throw new DOMException('Storage is full', 'QuotaExceededError'); };
  });
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/fuse/blog/');
  expect(await theme(page)).toBe('dark');
  await page.locator('#header-desktop .theme-switch').click();
  expect(await theme(page)).toBe('light');
  await page.evaluate(() => { for (const type of ['beforeprint', 'afterprint']) window.dispatchEvent(new Event(type)); });
  expect(await theme(page)).toBe('light');
  await page.emulateMedia({ colorScheme: 'light' });
  await page.emulateMedia({ colorScheme: 'dark' });
  expect(await theme(page)).toBe('light');
  await expect(page.locator('body')).toHaveAttribute('cfg-theme', 'light');
});

test('a page in the dark theme prints in the light theme', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/fuse/blog/echarts/');
  await expect(page.locator('.echarts svg')).toBeVisible();
  const dark = await chartColors(page);
  await page.evaluate(() => {
    window.printed = [];
    for (const type of ['beforeprint', 'afterprint']) window.addEventListener(type, () => window.printed.push([type, document.body.getAttribute('theme')]));
  });
  // The chart is drawn complete at once, although its series asks for an animation.
  const [first, later] = await page.evaluate(async () => {
    const chart = () => document.querySelector('.echarts svg').innerHTML;
    const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
    window.dispatchEvent(new Event('beforeprint'));
    for (let i = 0; i < 3; i++) await frame();
    const first = chart();
    await new Promise(resolve => setTimeout(resolve, 300));
    return [first, chart()];
  });
  expect(later).toBe(first);
  expect(await theme(page)).toBe('light');
  await expect.poll(() => chartColors(page)).not.toEqual(dark);
  // Another tab that stores something else leaves the page in the light theme.
  await page.evaluate(() => window.dispatchEvent(new StorageEvent('storage', { key: 'search-slash' })));
  expect(await theme(page)).toBe('light');
  await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
  expect(await theme(page)).toBe('dark');
  await expect.poll(() => chartColors(page)).toEqual(dark);
  expect(await page.evaluate(() => window.printed)).toEqual([['beforeprint', 'light'], ['afterprint', 'dark']]);
  await expect(page.locator('body')).toHaveAttribute('cfg-theme', 'auto');
});

test('text keeps 4.5:1 contrast in the dark theme, and 7:1 for body text and links', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  for (const path of ['', 'code-blocks/', 'tables/', 'headings/', 'guide/', 'tags/']) {
    await page.goto(`/fuse/blog/${path}`);
    expect(await theme(page)).toBe('dark');
    const { violations } = await new AxeBuilder({ page }).withRules(['color-contrast']).analyze();
    expect(violations.flatMap(violation => violation.nodes.map(node => `${path} ${node.target.join(' ')}`))).toEqual([]);
  }
  await page.goto('/fuse/blog/guide/');
  // Secondary text and links: the post meta.
  const { violations, passes } = await new AxeBuilder({ page }).include('.single').withRules(['color-contrast-enhanced']).analyze();
  expect(violations.flatMap(violation => violation.nodes.map(node => node.target.join(' ')))).toEqual([]);
  expect(passes.flatMap(pass => pass.nodes)).not.toEqual([]);
});

test('headings that share an ID with the comments leave them and their button working', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.route('https://giscus.app/**', route => route.fulfill({ contentType: 'text/javascript', body: '' }));
  await page.route(/\/fuse\/blog\/comment-headings\/$/, async route => {
    const response = await route.fetch();
    await route.fulfill({ response, body: (await response.text()).replace('</head>', '<style>.single > .content { min-height: 5000px }</style></head>') });
  });
  // A link to the heading opens at the heading and loads no comments.
  await page.goto('/fuse/blog/comment-headings/#comments');
  await expect(page.locator('h2#comments')).toBeInViewport();
  await expect(page.locator('h2#comments')).toHaveCSS('padding-top', '0px');
  await page.waitForTimeout(300);
  const script = page.locator('script[src="https://giscus.app/client.js"]');
  await expect(script).toHaveCount(0);
  // The button goes to the comments, which load in their own container.
  await expect(page.locator('h2#view-comments')).toBeVisible();
  await page.evaluate(() => document.querySelector('#fixed-buttons > a#view-comments').click());
  await expect(page.locator('div#comments > div#giscus > script[src="https://giscus.app/client.js"]')).toHaveCount(1);
  await expect(script).toHaveCount(1);
  const top = await page.locator('div#giscus').evaluate(element => element.getBoundingClientRect().top);
  expect(top).toBeGreaterThanOrEqual(0);
  expect(top).toBeLessThan(200);
  await context.close();
});

test('giscus follows the theme and keeps its reactions', async ({ page }) => {
  // A stand-in for client.js of giscus: an iframe whose messages are recorded.
  await page.route('https://giscus.app/**', route => route.fulfill({ contentType: 'text/javascript', body: '' }));
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/fuse/blog/giscus/');
  await expect(page.locator('script[src="https://giscus.app/client.js"]')).toHaveAttribute('data-theme', 'light');
  await page.evaluate(() => {
    const iframe = document.createElement('iframe');
    iframe.className = 'giscus-frame';
    document.getElementById('giscus').append(iframe);
    window.giscusMessages = [];
    iframe.contentWindow.postMessage = message => window.giscusMessages.push(message);
  });
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect.poll(() => page.evaluate(() => window.giscusMessages)).toEqual([{ giscus: { setConfig: { theme: 'dark' } } }]);
  // The iframe has no color scheme of its own, so a widget that declares none stays transparent.
  expect(await page.locator('.giscus-frame').evaluate(iframe => getComputedStyle(iframe).colorScheme)).toBe('normal');
});

test('Comentario loads the script of its server once and its theme follows the site theme', async ({ page }) => {
  const errors = [];
  const requests = [];
  page.on('pageerror', error => errors.push(error.message));
  // A stand-in for comentario.js: the web component records the attributes it starts with.
  await page.route(/^https:\/\/comentario\.test\//, route => {
    requests.push(new URL(route.request().url()).pathname);
    route.fulfill({
      contentType: 'text/javascript',
      body: `customElements.define('comentario-comments', class extends HTMLElement {
        connectedCallback() { window.comentarioStart = Object.fromEntries([...this.attributes].map(({ name, value }) => [name, value])); }
      });`,
    });
  });
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/fuse/blog/comentario/');
  // The theme is set before Comentario starts, and the options of the page are attributes.
  await expect.poll(() => page.evaluate(() => window.comentarioStart)).toEqual({ lang: 'fr', 'max-level': '3', 'live-update': 'false', 'no-fonts': 'true', theme: 'light' });
  await expect(page.locator('script[src="https://comentario.test/sub/comentario.js"]')).toHaveCount(1);
  expect(requests).toEqual(['/sub/comentario.js']);

  const comments = page.locator('#comentario comentario-comments');
  for (let i = 0; i < 3 && await page.locator('body').getAttribute('theme') !== 'dark'; i++) await page.locator('#header-desktop .theme-switch').click();
  await expect(comments).toHaveAttribute('theme', 'dark');
  // In the auto mode, the theme follows the color scheme of the system.
  for (let i = 0; i < 3 && await page.locator('body').getAttribute('cfg-theme') !== 'auto'; i++) await page.locator('#header-desktop .theme-switch').click();
  await expect(comments).toHaveAttribute('theme', 'light');
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(comments).toHaveAttribute('theme', 'dark');
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(comments).toHaveAttribute('theme', 'light');
  expect(errors).toEqual([]);
});

test('Remark42 loads the embed script of its server once and its theme follows the site theme', async ({ page }) => {
  const errors = [];
  const requests = [];
  page.on('pageerror', error => errors.push(error.message));
  // A stand-in for embed.mjs: it records remark_config as it starts and the themes it is given afterwards.
  await page.route(/^https:\/\/remark42\.test\//, route => {
    requests.push(new URL(route.request().url()).pathname);
    route.fulfill({
      contentType: 'text/javascript',
      body: `window.remark42Start = structuredClone(window.remark_config);
        window.remark42Themes = [];
        window.REMARK42 = { changeTheme: theme => window.remark42Themes.push(theme) };
        window.dispatchEvent(new Event('REMARK42::ready'));`,
    });
  });
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/fuse/blog/remark42/');
  await expect.poll(() => page.evaluate(() => window.remark42Start)).toEqual({
    host: 'https://remark42.test/sub',
    site_id: 'blog',
    url: 'http://127.0.0.1:48137/fuse/blog/remark42/',
    page_title: 'Remark42',
    locale: 'fr',
    no_footer: true,
    components: ['embed'],
    theme: 'light',
  });
  await expect(page.locator('script[src="https://remark42.test/sub/web/embed.mjs"][type="module"]')).toHaveCount(1);
  expect(requests).toEqual(['/sub/web/embed.mjs']);

  const themes = () => page.evaluate(() => window.remark42Themes.at(-1));
  for (let i = 0; i < 3 && await page.locator('body').getAttribute('theme') !== 'dark'; i++) await page.locator('#header-desktop .theme-switch').click();
  await expect.poll(themes).toBe('dark');
  // In the auto mode, the theme follows the color scheme of the system.
  for (let i = 0; i < 3 && await page.locator('body').getAttribute('cfg-theme') !== 'auto'; i++) await page.locator('#header-desktop .theme-switch').click();
  await expect.poll(themes).toBe('light');
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect.poll(themes).toBe('dark');
  expect(await page.evaluate(() => window.remark_config.theme)).toBe('dark');
  await page.emulateMedia({ colorScheme: 'light' });
  await expect.poll(themes).toBe('light');
  expect(errors).toEqual([]);
});

test('fixed buttons fade in after scrolling down and the auto header hides until scrolling up', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  // Switch the desktop header to the "auto" mode before the theme script reads it.
  await page.addInitScript(() => document.addEventListener('DOMContentLoaded', () => document.body.setAttribute('data-header-desktop', 'auto')));
  await page.goto('/fuse/blog/guide/');
  const fixedButtons = page.locator('#fixed-buttons');
  const backToTop = page.locator('#back-to-top');
  const header = page.locator('#header-desktop');
  await expect(backToTop).toBeHidden();
  await page.evaluate(() => { document.body.style.minHeight = '3000px'; window.scrollTo({ top: 400, behavior: 'instant' }); });
  await expect(fixedButtons).toHaveClass(/\bis-visible\b/);
  await expect(backToTop).toBeVisible();
  await expect(backToTop).toHaveCSS('pointer-events', 'auto');
  await expect(header).toHaveClass(/\bis-hidden\b/);
  await expect(header).toHaveCSS('opacity', '0');
  await page.evaluate(() => window.scrollTo({ top: 200, behavior: 'instant' }));
  await expect(header).not.toHaveClass(/\bis-hidden\b/);
  await expect(header).toHaveCSS('opacity', '1');
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect(fixedButtons).not.toHaveClass(/\bis-visible\b/);
  // Hidden at once for clicks, even while it fades out.
  await expect(backToTop).toHaveCSS('pointer-events', 'none');
  await expect(backToTop).toBeHidden();
  // No page loads animate.css any more; the page title animates with the theme styles.
  await expect(page.locator('link[href*="animate"]')).toHaveCount(0);
  await expect(page.locator('h1.single-title')).toHaveCSS('animation-name', /^title-/);
  expect(errors).toEqual([]);
});

for (const width of [320, 390, 960]) {
  test(`one capsule at the bottom of a page ${width}px wide holds the buttons and covers no text at its end`, async ({ page }) => {
    await page.route('https://giscus.app/**', route => route.fulfill({ contentType: 'text/javascript', body: '' }));
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width, height: 600 });
    await page.goto('/fuse/blog/comment-headings/');
    const capsule = page.locator('#fixed-buttons');
    const buttons = capsule.locator(':scope > *');
    const top = page.locator('#back-to-top');
    const scroll = top => page.evaluate(top => window.scrollTo({ top, behavior: 'instant' }), top);
    const toc = page.locator('.toc-button');
    const comments = capsule.locator('#view-comments');
    await page.evaluate(() => {
      document.querySelector('.single > .content').style.minHeight = '3000px';
      document.querySelector('div#comments .comment').style.minHeight = '300px';
    });
    await expect(comments).toBeVisible();
    await expect(toc).toBeVisible();
    await expect(toc).toHaveAccessibleName('Contents');
    // The styles of the buttons leave the headings with their IDs alone.
    expect(await page.locator('h2#view-comments + *').evaluate(element => getComputedStyle(element, '::before').content)).toBe('none');
    await expect(top).toBeHidden();
    // Whatever the direction, the buttons stay.
    for (const y of [400, 800, 500]) {
      await scroll(y);
      await expect(top).toBeVisible();
      await expect(toc).toBeInViewport({ ratio: .9 });
    }
    for (const button of await buttons.all()) {
      const { width, height } = await button.boundingBox();
      expect(Math.min(width, height)).toBeGreaterThanOrEqual(44);
    }
    // At the comments, the button to them folds.
    await scroll(100_000);
    await expect(comments).toBeHidden();
    await expect(comments).toHaveCSS('width', '0px');
    await expect(top).toBeVisible();
    await expect(toc).toBeInViewport({ ratio: .9 });
    const box = await capsule.boundingBox();
    const center = await page.evaluate(() => document.documentElement.clientWidth / 2);
    expect(Math.abs(box.x + box.width / 2 - center)).toBeLessThanOrEqual(1);
    expect(box.x).toBeGreaterThanOrEqual(0);
    const footer = await page.locator('.wrapper > footer > .footer-container').boundingBox();
    expect(footer.y + footer.height).toBeLessThanOrEqual(box.y);
    const { violations } = await new AxeBuilder({ page }).include('#fixed-buttons').analyze();
    expect(violations.map(({ id, nodes }) => [id, nodes.map(node => node.target)])).toEqual([]);
    await scroll(500);
    await expect(comments).toBeVisible();

    // A page without a TOC and comments only has the button to its top, once it has left it.
    await page.goto('/fuse/blog/');
    await expect(capsule).toBeHidden();
    await page.evaluate(() => { document.body.style.minHeight = '3000px'; });
    await scroll(400);
    await expect(top).toBeVisible();
    await expect(page.locator('#view-comments')).toBeHidden();
    await scroll(0);
    await expect(capsule).toBeHidden();
  });
}

test('the lightbox opens linked images with their caption, zooms and gives the focus back', async ({ page }) => {
  const errors = [];
  const missing = [];
  const requested = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => { if (response.status() >= 400) missing.push(response.url()); });
  page.on('request', request => requested.push(request.url()));
  // Hugo does not know the size of the file under static/, and the browser gets it late.
  await page.route('**/android-chrome-192x192.png', async route => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    await route.continue();
  });
  await page.goto('/fuse/blog/gallery/');
  // The image shortcode without alt uses the URL of its original file, which the lightbox opens.
  await expect(page.locator('.single > .content img').nth(1)).toHaveAttribute('alt', /\/images\/avatar\.png$/);
  const links = page.locator('a.lightbox-link');
  await expect(links).toHaveCount(3);
  await expect.poll(() => requested.some(url => url.includes('photoswipe-lightbox.esm.min.js'))).toBe(true);
  await page.waitForLoadState('load');
  // The core loads when an image opens.
  expect(requested.filter(url => url.includes('/photoswipe.esm.min'))).toEqual([]);

  await links.first().focus();
  await expect(async () => {
    await page.keyboard.press('Enter');
    await expect(page.locator('.pswp')).toBeVisible({ timeout: 1000 });
  }).toPass();
  const dialog = page.getByRole('dialog', { name: 'Image viewer' });
  const caption = dialog.locator('.lightbox-caption');
  const image = dialog.locator('.pswp__item[aria-hidden="false"] img:not(.pswp__img--placeholder)');
  await expect(dialog).toHaveAttribute('aria-modal', 'true');
  await expect(image).toHaveAttribute('src', /Wavelength\.jpg$/);
  await expect(dialog.locator('.pswp__counter')).toHaveText('1 / 3');
  // The caption, without repeating the same title below it.
  await expect(caption).toHaveText('Wavelength');
  const width = () => image.evaluate(element => Math.round(element.getBoundingClientRect().width));
  await expect.poll(width).toBe(600);
  // Smaller than the window, the image still zooms.
  await dialog.getByRole('button', { name: 'Zoom' }).click();
  await expect.poll(width).toBe(1200);

  await dialog.getByRole('button', { name: 'Next image' }).click();
  await expect(dialog.locator('.pswp__counter')).toHaveText('2 / 3');
  await expect(caption).toHaveText('Avatar');
  await dialog.getByRole('button', { name: 'Next image' }).click();
  await expect(caption.locator('em')).toHaveText('static');
  await expect(caption.locator('p')).toHaveText('Icon');
  await expect(image).toHaveAttribute('src', /android-chrome-192x192\.png$/);
  await expect.poll(() => image.evaluate(element => { const { width, height } = element.getBoundingClientRect(); return [width, height].map(Math.round); })).toEqual([192, 192]);

  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(links.first()).toBeFocused();

  // An image of unknown size also opens first, here from a link without a thumbnail that tells it,
  // also when the browser knows the size before PhotoSwipe is open.
  await page.unrouteAll();
  await page.reload();
  await links.nth(2).evaluate(link => link.replaceChildren('Icon'));
  // A click on an arrow while PhotoSwipe opens does nothing: the next slide is not there yet.
  await page.evaluate(() => {
    const click = () => {
      const next = document.querySelector('.pswp--ui-visible .pswp__button--arrow--next');
      if (next) next.click();
      else requestAnimationFrame(click);
    };
    click();
  });
  await expect(async () => {
    await links.nth(2).press('Enter');
    await expect(dialog).toBeVisible({ timeout: 1000 });
  }).toPass();
  await expect.poll(() => image.evaluate(element => Math.round(element.getBoundingClientRect().width))).toBe(192);
  await expect(dialog.getByRole('button', { name: 'Zoom' })).toBeVisible();
  await expect(dialog.locator('.pswp__counter')).toHaveText('3 / 3');
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  expect(errors).toEqual([]);
  expect(missing).toEqual([]);
});

test('the lightbox tries a failed image again, and without its core the image opens as a link', async ({ page }) => {
  const link = page.locator('a.lightbox-link').last();
  await page.route('**/android-chrome-192x192.png', route => route.abort());
  await page.goto('/fuse/blog/gallery/', { waitUntil: 'networkidle' });
  await link.press('Enter');
  await expect(page.locator('.pswp__error-msg')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('.pswp')).toHaveCount(0);
  await page.unrouteAll();
  await link.press('Enter');
  await expect(page.getByRole('button', { name: 'Zoom' })).toBeVisible();

  await page.route('**/photoswipe.esm.min*.js', route => route.abort());
  await page.goto('/fuse/blog/gallery/', { waitUntil: 'networkidle' });
  const failed = page.waitForEvent('requestfailed', request => request.url().includes('/photoswipe.esm.min'));
  await link.press('Enter');
  await failed;
  await expect(page).toHaveURL(/android-chrome-192x192\.png$/);
});

test('local images get their size, WebP srcset and native lazy loading; others are left alone', async ({ page }) => {
  await page.goto('/fuse/blog/image-processing/');
  await expect(page.locator('script[src*="lazysizes"], img.lazyload, img[data-src]')).toHaveCount(0);
  const images = page.locator('.single > .content img');
  // Exif orientation 6: the 600x400 JPEG is shown 400x600, and its WebP copy is rotated to match.
  const rotated = images.nth(0);
  // The src is the widest WebP copy of at most 1024 pixels.
  await expect(rotated).toHaveAttribute('src', /\/image-processing\/rotated_hu_\w+\.webp$/);
  await expect(rotated).toHaveAttribute('width', '400');
  await expect(rotated).toHaveAttribute('height', '600');
  await expect(rotated).toHaveAttribute('srcset', /^\S+\.webp 400w$/);
  await expect(rotated).toHaveAttribute('sizes', /100vw/);
  await expect(rotated).toHaveAttribute('loading', 'lazy');
  await expect(rotated).toHaveAttribute('decoding', 'async');
  await rotated.scrollIntoViewIfNeeded();
  // naturalWidth follows the density that sizes gives the candidate, so compare the aspect ratio.
  await expect.poll(() => rotated.evaluate(img => img.complete && [img.currentSrc.endsWith('.webp'), Math.round(img.naturalHeight / img.naturalWidth * 10) / 10]))
    .toEqual([true, 1.5]);
  // A width alone gets the height that keeps the aspect ratio.
  const narrow = images.nth(1);
  await expect(narrow).toHaveAttribute('width', '200');
  await expect(narrow).toHaveAttribute('height', '300');
  // Files under static/ and remote images are used as they are.
  for (const [index, src] of [[2, /\/android-chrome-192x192\.png$/], [3, /^https:\/\/cdn\.example\.com\/remote\.png$/]]) {
    const image = images.nth(index);
    await expect(image).toHaveAttribute('src', src);
    await expect(image).not.toHaveAttribute('srcset');
    await expect(image).not.toHaveAttribute('width');
    await expect(image).toHaveAttribute('loading', 'lazy');
  }
  // The Exif orientation of a PNG counts too.
  const png = images.nth(4);
  await expect(png).toHaveAttribute('width', '40');
  await expect(png).toHaveAttribute('height', '60');
  await png.scrollIntoViewIfNeeded();
  await expect(png).toHaveAttribute('srcset', /^\S+\.webp 40w$/);
  await expect.poll(() => png.evaluate(img => img.complete && [img.currentSrc.endsWith('.webp'), Math.round(img.naturalHeight / img.naturalWidth * 10) / 10]))
    .toEqual([true, 1.5]);
  // Animated PNG and WebP keep their animation: their size, but no WebP copies.
  // The APNG has a text chunk that mentions IDAT and acTL before its real acTL chunk.
  for (const [index, size] of [[5, ['60', '40']], [6, ['160', '33']]]) {
    const image = images.nth(index);
    await expect(image).toHaveAttribute('src', /\/image-processing\/animated\.(png|webp)$/);
    await expect(image).not.toHaveAttribute('srcset');
    await expect(image).toHaveAttribute('width', size[0]);
    await expect(image).toHaveAttribute('height', size[1]);
  }
  // A width of 0 counts as missing.
  await expect(images.nth(7)).toHaveAttribute('width', '400');
  await expect(images.nth(7)).toHaveAttribute('height', '600');
  // An oriented JPEG Hugo cannot decode keeps its size and is used as it is, without failing the build.
  const broken = images.nth(8);
  await expect(broken).toHaveAttribute('src', /\/image-processing\/broken\.jpg$/);
  await expect(broken).toHaveAttribute('width', '400');
  await expect(broken).toHaveAttribute('height', '600');
  await expect(broken).not.toHaveAttribute('srcset');

  const truncated = page.getByAltText('Truncated JPEG', { exact: true });
  await expect(truncated).toHaveAttribute('src', /\/image-processing\/truncated\.jpg$/);
  await expect(truncated).toHaveAttribute('width', '120');
  await expect(truncated).not.toHaveAttribute('height');
  await expect(truncated).not.toHaveAttribute('srcset');

  const paddedApng = page.locator('.single > .content img[title="APNG with metadata"]');
  await expect(paddedApng).toHaveAttribute('src', /\/image-processing\/animated-metadata\.png$/);
  await expect(paddedApng).toHaveAttribute('width', '60');
  await expect(paddedApng).toHaveAttribute('height', '40');
  await expect(paddedApng).not.toHaveAttribute('srcset');

  // The description of a Markdown image is its alt text, without markup or escapes, and an empty one stays empty.
  await expect(images.nth(2)).toHaveAttribute('alt', 'Static');
  await expect(images.nth(3)).toHaveAttribute('alt', 'Remote');
  const styled = page.getByAltText('A styled alt & text', { exact: true });
  await expect(styled).toHaveAttribute('src', /\/image-processing\/rotated_hu_\w+\.webp$/);
  await expect(styled).toHaveAttribute('title', 'A styled alt & text');
  const captioned = page.locator('.single > .content figure').filter({ hasText: 'The caption' });
  await expect(captioned.locator('img')).toHaveAttribute('alt', 'Captioned alt');
  await expect(captioned.locator('a.lightbox-link')).toHaveAttribute('title', 'Captioned alt');
  // The link has the size of the original as it is shown, for the lightbox.
  await expect(captioned.locator('a.lightbox-link')).toHaveAttribute('data-width', '400');
  await expect(captioned.locator('a.lightbox-link')).toHaveAttribute('data-height', '600');
  const escaped = page.locator('.single > .content figure').filter({ hasText: 'Escaped' });
  await expect(escaped.locator('img')).toHaveAttribute('alt', 'Cost *extra* & fees');
  await expect(escaped.locator('a.lightbox-link')).toHaveAttribute('title', 'Cost *extra* & fees');
  const decorative = page.locator('.single > .content p > img[alt=""]');
  await expect(decorative).toHaveCount(1);
  await expect(decorative).toHaveAttribute('src', /\/image-processing\/rotated_hu_\w+\.webp$/);
  await expect(decorative).not.toHaveAttribute('title');
  // A decorative image with a caption keeps its empty alt; the caption names the link to the lightbox.
  const decorativeLink = page.getByRole('link', { name: 'Decorative caption', exact: true });
  await expect(decorativeLink.locator('img')).toHaveAttribute('alt', '');
  // A nested image gives its own alt text, as CommonMark does.
  await expect(page.getByAltText('Outer inner label', { exact: true })).toHaveAttribute('title', 'Outer inner label');
  await expect(page.getByAltText('See logo.', { exact: true })).toHaveAttribute('title', 'See logo.');
  await expect(page.locator('.single > .content img[alt$=".jpg"], .single > .content img[alt$=".png"], .single > .content img[alt$=".webp"]')).toHaveCount(0);

  // The bundle's featured image is the first-screen image: loaded at once with a high priority.
  const featured = page.locator('.featured-image img');
  await expect(featured).toHaveAttribute('src', /\/image-processing\/featured-image_hu_\w+\.webp$/);
  await expect(featured).toHaveAttribute('fetchpriority', 'high');
  await expect(featured).toHaveAttribute('loading', 'eager');
  await expect(featured).not.toHaveAttribute('decoding');
  await expect(featured).toHaveAttribute('width', '600');
  await expect(featured).toHaveAttribute('height', '400');
  await expect.poll(() => featured.evaluate(img => img.offsetWidth === img.parentElement.clientWidth)).toBe(true);
  await expect(featured).toHaveAttribute('srcset', /^\S+\.webp 480w, \S+\.webp 600w$/);
});

test('skip link is the first tab stop and moves focus to the main content', async ({ page }) => {
  await page.goto('/fuse/blog/guide/');
  const skipLink = page.locator('.skip-link');
  await expect(skipLink).toHaveText('Skip to main content');
  expect((await skipLink.boundingBox()).y + (await skipLink.boundingBox()).height).toBeLessThanOrEqual(0);
  await page.keyboard.press('Tab');
  await expect(skipLink).toBeFocused();
  await expect(skipLink).toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main-content')).toBeFocused();
  await page.goto('/fuse/blog/zh-cn/');
  await expect(page.locator('.skip-link')).toHaveText('跳到正文');
});

test('reduced motion disables smooth scrolling, transitions and the typing animation', async ({ browser, page }) => {
  await page.goto('/fuse/blog/guide/');
  await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'smooth');

  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const reduced = await context.newPage();
  const errors = [];
  reduced.on('pageerror', error => errors.push(error.message));
  await reduced.goto('/fuse/blog/typeit/');
  await expect(reduced.locator('html')).toHaveCSS('scroll-behavior', 'auto');
  const lines = reduced.locator('.typeit > div');
  await expect(lines).toHaveText(['First typed line', 'Second typed line'], { timeout: 1_000 });
  await expect(reduced.locator('.typeit > input')).toHaveValue('Typed input', { timeout: 1_000 });
  await expect(reduced.locator('.ti-cursor')).toHaveCount(0);
  await reduced.evaluate(() => { document.body.style.minHeight = '3000px'; window.scrollTo(0, 400); });
  const fixedButtons = reduced.locator('#fixed-buttons');
  await expect(fixedButtons).toHaveClass(/\bis-visible\b/);
  expect(parseFloat(await fixedButtons.evaluate(element => getComputedStyle(element).transitionDuration))).toBeLessThan(0.01);
  await reduced.goto('/fuse/blog/guide/');
  await expect(reduced.locator('h1.single-title')).toHaveCSS('animation-name', 'none');
  expect(errors).toEqual([]);
  await context.close();
});

// A node of the one JSON-LD @graph of a page.
async function structuredData(page, path, type) {
  await page.goto(path);
  const scripts = page.locator('script[type="application/ld+json"]');
  await expect(scripts).toHaveCount(1);
  const data = JSON.parse(await scripts.textContent());
  expect(data['@context']).toBe('https://schema.org');
  return data['@graph'].find(node => node['@type'] === type);
}

test('JSON-LD is valid for home and pages with special characters and non-raster images', async ({ page }) => {
  const site = await structuredData(page, '/fuse/blog/', 'WebSite');
  expect(site).toMatchObject({ name: 'LoveIt', inLanguage: 'en' });
  expect(site.image).toMatchObject({ '@type': 'ImageObject', width: 1280, height: 640 });
  expect(site.thumbnailUrl).toMatch(/\/fuse\/blog\/images\/screenshot\.png$/);
  const rtlSite = await structuredData(page, '/fuse/blog/ar/', 'WebSite');
  expect(rtlSite.thumbnailUrl).toBe('https://cdn.example.com/thumbnail.png');

  const post = await structuredData(page, '/fuse/blog/structured-data/', 'BlogPosting');
  expect(post).toMatchObject({
    headline: 'Structured "data" \\ </script> check',
    description: 'Quotes " and a closing </script><script>window.injected = true</script> tag',
    keywords: 'quote "tag", plain',
    datePublished: '2025-01-02T00:00:00+00:00',
    dateModified: '2025-01-03T00:00:00+00:00',
  });
  expect(post.wordCount).toBeGreaterThan(0);
  expect(post.image).toEqual([
    { '@type': 'ImageObject', url: expect.stringMatching(/\/fuse\/blog\/structured-data\/diagram\.svg$/) },
    'https://cdn.example.com/cover.png',
  ]);
  expect(await page.evaluate(() => window.injected)).toBeUndefined();

  const translated = await structuredData(page, '/fuse/blog/zh-cn/guide/', 'BlogPosting');
  expect(translated).toMatchObject({ headline: '中文搜索指南', inLanguage: 'zh-CN' });
  expect(translated).not.toHaveProperty('description');
});

async function socialImages(page, path) {
  await page.goto(path);
  return page.locator('head').evaluate(head => ({
    og: [...head.querySelectorAll('meta[property^="og:image"]')].map(meta => [meta.getAttribute('property'), meta.content]),
    card: head.querySelector('meta[name="twitter:card"]')?.content,
    twitter: head.querySelector('meta[name="twitter:image"]')?.content,
  }));
}

test('Open Graph and Twitter Cards use the theme images and publish local ones', async ({ page, request }) => {
  const home = await socialImages(page, '/fuse/blog/');
  expect(home.og).toEqual([
    ['og:image', expect.stringMatching(/\/fuse\/blog\/images\/social-preview\.png$/)],
    ['og:image:width', '1280'],
    ['og:image:height', '640'],
  ]);
  expect(home).toMatchObject({ card: 'summary_large_image', twitter: home.og[0][1] });

  // seo.images comes first; empty entries and SVG images are skipped.
  const post = await socialImages(page, '/fuse/blog/structured-data/');
  expect(post).toEqual({
    og: [['og:image', 'https://cdn.example.com/cover.png']],
    card: 'summary_large_image',
    twitter: 'https://cdn.example.com/cover.png',
  });

  const featured = await socialImages(page, '/fuse/blog/social-image/');
  expect(featured.og).toEqual([
    ['og:image', expect.stringMatching(/\/fuse\/blog\/images\/zion-national-park\.jpg$/)],
    ['og:image:width', '600'],
    ['og:image:height', '400'],
  ]);
  expect(featured.twitter).toBe(featured.og[0][1]);

  // Like Hugo's own templates, a bundle image named like *cover* is used without any image parameter.
  const bundle = await socialImages(page, '/fuse/blog/bundle-cover/');
  expect(bundle.og).toEqual([
    ['og:image', expect.stringMatching(/\/fuse\/blog\/bundle-cover\/cover\.jpg$/)],
    ['og:image:width', '800'],
    ['og:image:height', '533'],
  ]);
  for (const url of [home.og[0][1], featured.og[0][1], bundle.og[0][1]]) {
    expect((await request.get(url)).ok()).toBe(true);
  }
});

test('copy buttons copy code verbatim and unknown languages keep the code block style', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/fuse/blog/code-blocks/');
  const blocks = page.locator('.code-block');
  await expect(blocks).toHaveCount(4);
  // Options of an unknown language apply to its plain-text fallback.
  await expect(blocks.nth(1)).toHaveAttribute('style', /counter-reset: ?code-block 4\b/);
  await expect(blocks.nth(1)).toHaveClass(/\bcode-line-numbers\b/);
  await expect(blocks.nth(3)).not.toHaveClass(/\bcode-line-numbers\b/);
  const expected = ['echo one\n  echo two\necho three', 'let answer = 42;\nprint answer', 'plain one\nplain two'];
  for (const [index, text] of expected.entries()) {
    const block = blocks.nth(index);
    // Every block is highlighted by Chroma, so it gets line numbers and the code colors.
    await expect(block.locator('pre.chroma span.line')).toHaveCount(text.split('\n').length);
    const copy = block.getByRole('button', { name: 'Copy to clipboard' });
    await copy.focus();
    await page.keyboard.press('Enter');
    await expect(block).toHaveClass(/\bcopied\b/);
    await expect(block.getByRole('status')).toHaveText('Copy to clipboard: Success');
    await expectClipboard(page, text);
  }
  await expect(blocks.first()).not.toHaveClass(/\bcopied\b/, { timeout: 5_000 });
  await expect(page.locator('script[src*="clipboard"]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('keyboard users can expand a collapsed code block and copy it', async ({ page }) => {
  await page.goto('/fuse/blog/code-collapsed/');
  const block = page.locator('.code-block');
  const toggle = block.locator('> summary');
  const copy = block.getByRole('button', { name: 'Copy to clipboard' });
  const code = block.locator('.highlight pre');
  const arrow = () => toggle.evaluate(element => getComputedStyle(element, '::after').transform);
  await expect(toggle).toHaveAccessibleName('Bash');
  await expect(block).not.toHaveAttribute('open');
  await expect(copy).toBeHidden();
  await expect(code).toBeHidden();
  await toggle.focus();
  await page.keyboard.press('Tab');
  await expect(code).not.toBeFocused();

  await page.locator('html').evaluate(element => { element.dir = 'rtl'; });
  await expect.poll(arrow).toContain('matrix(-0.707107, -0.707107, 0.707107, -0.707107, 0, 0)');
  await toggle.focus();
  await page.keyboard.press('Enter');
  await expect(block).toHaveAttribute('open');
  await expect(code).toBeVisible();
  await expect.poll(arrow).toContain('matrix(-0.707107, 0.707107, -0.707107, -0.707107, 0, 0)');
  await page.keyboard.press('Tab');
  await expect(block.getByRole('button', { name: 'Line numbers' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(block.getByRole('button', { name: 'Wrap lines' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(copy).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(block.getByRole('status')).toHaveText('Copy to clipboard: Success');
  await expectClipboard(page, 'echo one\necho two\necho three');
});

test('code blocks taller than maxShownLines scroll, with wrapped lines too, and print in full', async ({ page }) => {
  await page.goto('/fuse/blog/code-toggles/');
  const pre = page.locator('.code-block pre').first();
  const row = await pre.locator('.line').nth(1).evaluate(element => element.getBoundingClientRect().height);
  await pre.locator('.cl').first().evaluate(element => { element.textContent = 'going and '.repeat(1000); });
  const size = () => pre.evaluate(element => [element.clientHeight, element.scrollHeight]);
  const [height, full] = await size();
  expect(height, 'two and a half rows and the padding above').toBeCloseTo(row * 2.9, -1);
  expect(full).toBeGreaterThan(height);
  await pre.focus();
  await page.keyboard.press('End');
  await expect.poll(() => pre.evaluate(element => Math.round(element.scrollTop))).toBe(full - height);
  await page.emulateMedia({ media: 'print' });
  const [shown, all] = await size();
  expect(shown).toBe(all);
});

test('line numbers and wrapping follow the site, page and block options and readers can toggle them', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.setViewportSize({ width: 600, height: 800 });
  // The site defaults: line numbers off, wrapping off.
  await page.goto('/fuse/blog/code-blocks/');
  const plain = page.locator('.code-block').first();
  await expect(plain).not.toHaveClass(/\bcode-line-numbers\b/);
  await expect(plain).not.toHaveClass(/\bcode-wrap\b/);
  await expect(plain.getByRole('button', { name: 'Line numbers' })).toHaveAttribute('aria-pressed', 'false');
  await expect(plain.getByRole('button', { name: 'Wrap lines' })).toHaveAttribute('aria-pressed', 'false');

  // The page turns line numbers off and wrapping on; the second block and the shortcode turn them back.
  await page.goto('/fuse/blog/code-toggles/');
  const blocks = page.locator('.code-block');
  await expect(blocks).toHaveCount(4);
  const states = () => blocks.evaluateAll(elements => elements.map(element => [
    element.classList.contains('code-line-numbers'), element.classList.contains('code-wrap'),
    ...[...element.querySelectorAll('[aria-pressed]')].map(button => button.getAttribute('aria-pressed') === 'true'),
  ]));
  expect(await states()).toEqual([[false, true, false, true], [true, false, true, false], [true, false, true, false], [false, false, false, false]]);
  // The theme options are not passed on to Chroma, and the other options still apply.
  await expect(blocks.nth(2)).toHaveAttribute('style', /counter-reset: ?code-block 2\b/);
  await expect(blocks.nth(3)).toHaveAttribute('style', /counter-reset: ?code-block 6\b/);

  const first = blocks.first();
  const lineNumbers = first.getByRole('button', { name: 'Line numbers' });
  const wrap = first.getByRole('button', { name: 'Wrap lines' });
  const code = first.locator('pre');
  const line = first.locator('span.line').first();
  const before = element => getComputedStyle(element, '::before').content;
  // Wrapped lines fit in the block and keep the copied text unchanged.
  expect(await code.evaluate(element => element.scrollWidth <= element.clientWidth)).toBe(true);
  expect((await line.boundingBox()).height).toBeGreaterThan(40);
  expect(await line.evaluate(before)).toBe('none');
  await expect(first.locator('code')).toHaveText(/^echo "a long line .* going"\necho short\n?$/);
  // Only the icon of a toggle that is on is highlighted, also while hovered.
  await expect(wrap).toHaveCSS('color', 'rgb(29, 111, 148)');
  await expect(lineNumbers).toHaveCSS('color', 'rgb(98, 98, 98)');
  await expect(wrap).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  await wrap.hover();
  await expect(wrap).toHaveCSS('color', 'rgb(29, 111, 148)');
  await lineNumbers.hover();
  await expect(lineNumbers).toHaveCSS('color', 'rgb(22, 18, 9)');

  await lineNumbers.click();
  await expect(first).toHaveClass(/\bcode-line-numbers\b/);
  await expect(lineNumbers).toHaveAttribute('aria-pressed', 'true');
  await expect(lineNumbers).toHaveCSS('color', 'rgb(29, 111, 148)');
  expect(await line.evaluate(before)).toBe('counter(code-block)');
  // A wrapped line continues to the right of its number.
  const cl = await line.locator('.cl').boundingBox();
  const lineBox = await line.boundingBox();
  expect(cl.x).toBeGreaterThan(lineBox.x + 20);
  expect(cl.height).toBeGreaterThan(40);

  await wrap.press('Enter');
  await expect(first).not.toHaveClass(/\bcode-wrap\b/);
  await expect(wrap).toHaveAttribute('aria-pressed', 'false');
  expect(await code.evaluate(element => element.scrollWidth > element.clientWidth)).toBe(true);
  expect((await line.boundingBox()).height).toBeLessThan(30);
  // Toggling one block leaves the others as they were.
  expect((await states()).slice(1, 3)).toEqual([[true, false, true, false], [true, false, true, false]]);
  expect(errors).toEqual([]);
});

test('code block options are case-insensitive and toggle states are true or false', async ({ page }) => {
  await page.goto('/fuse/blog/code-options/');
  const blocks = page.locator('.code-block');
  await expect(blocks).toHaveCount(7);
  // The page turns line numbers off; linenos=true (in a fence or the shortcode) and lineNos=inline turn them on.
  for (const index of [0, 1, 2]) {
    await expect(blocks.nth(index)).toHaveClass(/\bcode-line-numbers\b/);
    await expect(blocks.nth(index).getByRole('button', { name: 'Line numbers' })).toHaveAttribute('aria-pressed', 'true');
    await expect(blocks.nth(index).getByRole('button', { name: 'Wrap lines' })).toHaveAttribute('aria-pressed', 'false');
  }
  // Inline code has no lines to number or wrap, so it gets no toggle buttons.
  await expect(blocks.nth(3).locator('.line-numbers-toggle, .wrap-toggle')).toHaveCount(0);
  await expect(blocks.nth(3).getByRole('button', { name: 'Copy to clipboard' })).toBeVisible();
  // Whether the code is inline follows the markup Chroma renders, not the spelling of the option.
  await expect(blocks.nth(4).locator('pre')).toHaveCount(1);
  await expect(blocks.nth(4).locator('.line-numbers-toggle, .wrap-toggle')).toHaveCount(2);
  // Boolean values are case-insensitive too, and lineNos=table turns the line numbers on.
  const pressed = index => blocks.nth(index).locator('.line-numbers-toggle, .wrap-toggle')
    .evaluateAll(buttons => buttons.map(button => button.getAttribute('aria-pressed')));
  expect(await pressed(5)).toEqual(['false', 'false']);
  await expect(blocks.nth(5)).not.toHaveClass(/\bcode-(line-numbers|wrap)\b/);
  expect(await pressed(6)).toEqual(['true', 'true']);
  await expect(blocks.nth(6)).toHaveClass(/\bcode-line-numbers\b.*\bcode-wrap\b/);
});

test('the site code options set the initial state of code blocks without options', async ({ page }) => {
  // The Arabic site turns line numbers and wrapping on, and a page or a block turns them off.
  await page.goto('/fuse/blog/ar/code-page/');
  const pageBlock = page.locator('.code-block');
  await expect(pageBlock).toHaveCount(1);
  await expect(pageBlock).not.toHaveClass(/\bcode-line-numbers\b/);
  await expect(pageBlock).toHaveClass(/\bcode-wrap\b/);
  await page.goto('/fuse/blog/ar/code-site/');
  const blocks = page.locator('.code-block');
  await expect(blocks).toHaveCount(2);
  await expect(blocks.first()).toHaveClass(/\bcode-line-numbers\b/);
  await expect(blocks.first()).toHaveClass(/\bcode-wrap\b/);
  await expect(blocks.nth(1)).not.toHaveClass(/\bcode-line-numbers\b/);
  await expect(blocks.nth(1)).not.toHaveClass(/\bcode-wrap\b/);
  // A wrapped line continues to the right of its number, on a right-to-left page too.
  await page.setViewportSize({ width: 400, height: 800 });
  const line = blocks.first().locator('span.line');
  const cl = await line.locator('.cl').boundingBox();
  const lineBox = await line.boundingBox();
  expect(cl.height).toBeGreaterThan(30);
  expect(cl.x).toBeGreaterThan(lineBox.x + 20);
});

test('copy buttons fall back to execCommand and leave the code selected when copying fails', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => {
    window.copied = [];
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new DOMException('Denied', 'NotAllowedError')) } });
    document.execCommand = command => {
      if (command !== 'copy' || window.failCopy) return false;
      const { value, selectionStart, selectionEnd } = document.querySelector('body > textarea');
      window.copied.push(value.slice(selectionStart, selectionEnd));
      return true;
    };
  });
  await page.goto('/fuse/blog/code-blocks/');
  const block = page.locator('.code-block').first();
  await block.locator('.copy').click();
  await expect(block).toHaveClass(/\bcopied\b/);
  expect(await page.evaluate(() => window.copied)).toEqual(['echo one\n  echo two\necho three']);
  // The hidden textarea used for the fallback is removed again.
  await expect(page.locator('body > textarea')).toHaveCount(0);

  await page.evaluate(() => { window.failCopy = true; });
  await block.locator('.copy').click();
  await expect(block).toHaveClass(/\bcopy-failed\b/);
  await expect(block).not.toHaveClass(/\bcopied\b/);
  await expect(block.getByRole('status')).toHaveText('Copy to clipboard: Failure');
  expect(await page.evaluate(() => window.getSelection().toString().trim())).toContain('echo three');
  await expect(block.locator('.copy')).toHaveCSS('color', 'rgb(198, 40, 40)');
  expect(errors).toEqual([]);
});

test('code blocks style plain text, diff tokens, inline highlights, RTL code, long blocks, and home summaries', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.setViewportSize({ width: 600, height: 800 });
  await page.goto('/fuse/blog/code-rendering/');

  // #4 & #13: case-insensitive labels match accessible names, and id/class pass through.
  const pyBlock = page.locator('#py-block.code-block.custom-code');
  await expect(pyBlock).toHaveCount(1);
  await expect(pyBlock.locator('> summary')).toHaveAccessibleName('Python');
  await expect(pyBlock).not.toHaveAttribute('style');

  // #3: <pre> owns horizontal scrolling and .hl spans the full scrolled code width.
  const pre = pyBlock.locator('pre');
  const hlWidth = await pyBlock.locator('span.line.hl').evaluate(el => el.getBoundingClientRect().width);
  const codeWidth = await pyBlock.locator('pre code').evaluate(el => el.getBoundingClientRect().width);
  expect(await pre.evaluate(el => el.scrollWidth > el.clientWidth)).toBe(true);
  expect(Math.abs(hlWidth - codeWidth)).toBeLessThanOrEqual(1);

  // #4: alias "js" renders and names the block "JavaScript".
  const jsBlock = page.locator('.code-block').nth(1);
  await expect(jsBlock.locator('> summary')).toHaveAccessibleName('JavaScript');

  // #8: diff inserted (.gi) is green while deleted (.gd) is red; markdown .ge/.gs are italic/bold.
  const diffBlock = page.locator('.code-block').nth(2);
  await expect(diffBlock.locator('.gi')).toHaveCSS('color', 'rgb(28, 126, 52)');
  await expect(diffBlock.locator('.gd')).toHaveCSS('color', 'rgb(208, 41, 58)');
  const mdBlock = page.locator('.code-block').nth(3);
  await expect(mdBlock.locator('.ge')).toHaveCSS('font-style', 'italic');
  await expect(mdBlock.locator('.gs')).toHaveCSS('font-weight', '700');

  // #2: plain untokenized pre code uses neutral text color rather than inline code red.
  const plainBlock = page.locator('.code-block').nth(4);
  await expect(plainBlock.locator('> summary')).toHaveAccessibleName('Code');
  await expect(plainBlock.locator('pre code')).toHaveCSS('color', 'rgb(51, 51, 51)');

  // #5 & #6: fenced hl_inline keeps syntax colors, preserves multiline indentation even when minified,
  // and collapses/expands; shortcode hl_inline stays inline in <p>.
  const inlineFence = page.locator('.code-block').nth(5);
  const inlineCode = inlineFence.locator('pre > code.code-inline');
  await expect(inlineCode.locator('.s2').first()).toHaveCSS('color', 'rgb(28, 126, 52)');
  expect(await inlineCode.textContent()).toBe('echo "inline fence"\n  echo "indented second line"');
  expect((await inlineCode.boundingBox()).height).toBeGreaterThan(30);
  await inlineFence.locator('> summary').click();
  await expect(inlineFence).not.toHaveAttribute('open');
  await expect(inlineCode).toBeHidden();
  await inlineFence.locator('> summary').click();
  await expect(inlineCode).toBeVisible();

  const inlineShortcode = page.locator('.single > .content p > code.code-inline');
  await expect(inlineShortcode).toHaveCount(1);
  await expect(inlineShortcode.locator('.kr')).toHaveCSS('color', 'rgb(181, 1, 169)');
  await expect(inlineShortcode).toHaveCSS('color', 'rgb(51, 51, 51)');

  // #6: typeit with code=... receives syntax highlight colors once scrolled into view.
  await page.locator('.typeit .highlight').scrollIntoViewIfNeeded();
  await expect(page.locator('.typeit .highlight .kr')).toHaveCSS('color', 'rgb(181, 1, 169)', { timeout: 5_000 });

  // #10: collapsing animates smoothly without stretching .code-header, over the code,
  // all lines of a long block can be reached,
  // and custom wrapper classes still follow the fold rules.
  const foldSamples = await diffBlock.evaluate(async block => {
    const header = block.querySelector('.code-header');
    const body = block.querySelector(':scope > .highlight');
    const initialHeader = header.getBoundingClientRect().height;
    const initialBlock = block.getBoundingClientRect().height;
    const samples = [];
    const start = performance.now();
    header.click();
    await new Promise(resolve => {
      function tick(now) {
        const b = block.getBoundingClientRect().height;
        const h = header.getBoundingClientRect().height;
        samples.push({ block: b, header: h, shown: body.checkVisibility({ contentVisibilityAuto: true }) });
        if (now - start < 320) requestAnimationFrame(tick);
        else resolve();
      }
      requestAnimationFrame(tick);
    });
    // Without ::details-content (Firefox before 143), the content disappears at once.
    return { initialHeader, initialBlock, samples, staysVisible: CSS.supports('selector(::details-content)') };
  });
  for (const s of foldSamples.samples) {
    expect(Math.abs(s.header - foldSamples.initialHeader)).toBeLessThan(1);
    expect(s.block).toBeLessThanOrEqual(foldSamples.initialBlock + 1);
    if (foldSamples.staysVisible && s.block > foldSamples.initialHeader + 1) expect(s.shown).toBe(true);
  }
  const heights = foldSamples.samples.map(s => s.block);
  expect(new Set(heights).size).toBeGreaterThan(3);
  expect(Math.abs(heights.at(-1) - foldSamples.initialHeader)).toBeLessThan(1);
  await expect(diffBlock.locator('> .highlight')).toBeHidden();
  // Out from under the header first: a click while the page still scrolls smoothly can miss.
  await diffBlock.evaluate(block => block.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await diffBlock.locator('> summary').click();
  await expect(diffBlock.locator('> .highlight')).toBeVisible();

  // Without the animation, which would still move the page during the click on the line numbers.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await pyBlock.locator('pre code').evaluate(el => {
    const line = el.querySelector('span.line');
    const frag = document.createDocumentFragment();
    for (let i = 0; i < 1200; i++) frag.appendChild(line.cloneNode(true));
    el.appendChild(frag);
  });
  const pyHighlight = pyBlock.locator('> .highlight');
  expect(await pre.evaluate(el => el.scrollHeight)).toBeGreaterThan(20_000);
  await pyHighlight.evaluate(el => { el.className = 'custom-wrapper'; });
  await pyBlock.locator('> summary').click();
  await expect(pyBlock.locator('> .custom-wrapper')).toBeHidden();
  await pyBlock.locator('> summary').click();
  await expect(pyBlock.locator('> .custom-wrapper')).toBeVisible();
  await page.emulateMedia({ reducedMotion: null });

  // Line numbers use a dedicated slate color distinct from code text, meet text contrast
  // targets in both themes (4.5:1 light, 7:1 dark), and stay steady when copying.
  const lineNumberContrast = () => jsBlock.evaluate(block => {
    const fg = getComputedStyle(block.querySelector('span.line'), '::before').color;
    const bg = getComputedStyle(block.querySelector('pre')).backgroundColor;
    const lum = rgb => {
      const [r, g, b] = rgb.match(/\d+/g).map(n => {
        const v = Number(n) / 255;
        return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const l1 = lum(fg), l2 = lum(bg);
    return { fg, ratio: (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05) };
  });
  await jsBlock.getByRole('button', { name: 'Line numbers' }).click();
  await expect(jsBlock).toHaveClass(/\bcode-line-numbers\b/);
  const lightLineNumbers = await lineNumberContrast();
  expect(lightLineNumbers.fg).toBe('rgb(101, 109, 118)');
  expect(lightLineNumbers.ratio).toBeGreaterThanOrEqual(4.5);
  await jsBlock.evaluate(el => el.classList.add('copied'));
  await expect(jsBlock.locator('pre code')).toHaveCSS('animation-name', 'none');
  await expect(jsBlock.locator('span.cl').first()).toHaveCSS('animation-name', 'code-copied-flash');
  await jsBlock.evaluate(el => el.classList.remove('copied'));

  // Dark theme checks for #2, #5, #8 (WCAG AAA 7:1 on dark .hl), and AAA dark line numbers.
  await page.locator('body').evaluate(el => el.setAttribute('theme', 'dark'));
  await expect(plainBlock.locator('pre code')).toHaveCSS('color', 'rgb(176, 185, 198)');
  await expect(inlineShortcode).toHaveCSS('color', 'rgb(176, 185, 198)');
  await expect(diffBlock.locator('.gi')).toHaveCSS('color', 'rgb(144, 201, 116)');
  const darkLineNumbers = await lineNumberContrast();
  expect(darkLineNumbers.fg).toBe('rgb(161, 171, 184)');
  expect(darkLineNumbers.ratio).toBeGreaterThanOrEqual(7);

  // #11: on a right-to-left page, `.env` keeps its dot on the left in the text and the table of contents.
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/fuse/blog/ar/code-site/');
  for (const selector of ['h2 code', '#toc-auto code']) {
    expect(await page.locator(selector).evaluate(el => {
      const x = offset => {
        const range = document.createRange();
        range.setStart(el.firstChild, offset);
        range.setEnd(el.firstChild, offset + 1);
        return range.getBoundingClientRect().x;
      };
      return x(0) < x(3);
    }), selector).toBe(true);
  }
  await page.setViewportSize({ width: 600, height: 800 });

  // #15: home page manual summaries hide code block headers, cap long collapsed previews,
  // and omit focusable tabindex="0" on clipped <pre> elements.
  await page.goto('/fuse/blog/ar/');
  const longSummary = page.locator('.home .summary').filter({ hasText: 'معاينة شيفرة طويلة' });
  const collapsedBlock = longSummary.locator('.content .code-block').first();
  await expect(collapsedBlock).toHaveCount(1);
  await expect(collapsedBlock).toHaveAttribute('open');
  await expect(collapsedBlock.locator('.code-header')).toBeHidden();
  await expect(collapsedBlock.locator('.highlight')).toBeVisible();
  expect((await collapsedBlock.boundingBox()).height).toBeLessThan(120);
  await expect(longSummary.locator('.content pre[tabindex]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('blocks fold on their own, turn back during the animation and print their content', async ({ page }) => {
  await page.goto('/fuse/blog/folding/');
  const outer = page.locator('.admonition.info');
  const inner = outer.locator('.admonition.tip');
  // The shortcode has open="false".
  await expect(outer).not.toHaveAttribute('open');
  await outer.locator('> summary').click();
  await expect(inner.locator('> summary')).toBeVisible();
  await expect(inner.locator('.admonition-content')).toBeHidden();

  await expect(outer).not.toHaveAttribute('data-folding');
  expect(await outer.evaluate(async element => {
    const wait = time => new Promise(resolve => { setTimeout(resolve, time); });
    const summary = element.querySelector('summary');
    const full = element.offsetHeight;
    summary.click();
    await wait(100);
    const between = element.offsetHeight;
    summary.click();
    await wait(400);
    return [between > summary.offsetHeight && between < full, element.open, element.offsetHeight === full];
  })).toEqual([true, true, true]);

  const folded = page.locator('.admonition.tip, .single > .content details:not(.details)');
  const heights = () => folded.evaluateAll(elements => elements.map(element => element.offsetHeight > element.querySelector('summary').offsetHeight + 20));
  expect(await heights()).toEqual([false, false]);
  // Safari 18.0 to 18.3 and Firefox 132 to 142 print folded blocks as they are.
  if (!await page.evaluate(() => CSS.supports('selector(::details-content)'))) return;
  await page.emulateMedia({ media: 'print' });
  expect(await heights()).toEqual([true, true]);
});

test('tabs follow the keyboard, their group and links to their headings, and print all panels', async ({ page }) => {
  // Chromium drops the jump to a link target while the page still scrolls smoothly.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/fuse/blog/tabs/');
  const lists = page.getByRole('tablist');
  const selected = page.locator('[role=tab][aria-selected=true]');
  await expect(selected).toHaveText(['Linux', 'Linux', 'Text']);
  await expect(page.getByRole('tablist', { name: 'System' })).toBeVisible();

  // The panel of the first tabs grows, and the second ones stay in place.
  await page.setViewportSize({ width: 1000, height: 400 });
  const second = lists.nth(1);
  await second.evaluate(element => window.scrollTo({ top: element.getBoundingClientRect().top + window.scrollY - 200, behavior: 'instant' }));
  await second.getByRole('tab', { name: 'Linux' }).focus();
  const { y } = await second.boundingBox();
  await page.keyboard.press('ArrowLeft');
  await expect(selected).toHaveText(['macOS', 'macOS', 'Text']);
  await expect(second.getByRole('tab', { name: 'macOS' })).toBeFocused();
  expect(Math.abs((await second.boundingBox()).y - y)).toBeLessThan(2);
  // The first tabs have no "Windows".
  await page.keyboard.press('Home');
  await expect(selected).toHaveText(['macOS', 'Windows', 'Text']);
  await page.keyboard.press('Tab');
  await expect(page.getByRole('tabpanel', { name: 'Windows' })).toBeFocused();

  // Not the hidden panel of "Linux" before it, nor past a panel with only a heading and text.
  await page.getByRole('tab', { name: 'macOS' }).first().focus();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('tabpanel', { name: 'macOS' }).first()).toBeFocused();

  // The link also opens a closed block around the tabs, in a panel that stays visible.
  // Safari before 26.2 and Firefox before 148 do not open a hidden panel for a link.
  const opensPanels = await page.evaluate(() => 'onbeforematch' in document);
  if (opensPanels) await page.evaluate(() => {
    const block = document.createElement('details');
    const [, outer, inner] = document.querySelectorAll('.loveit-tabs');
    outer.querySelector('.tab-content:not([hidden])').append(block);
    block.append(inner);
    location.hash = 'inside-a-tab';
  });
  if (opensPanels) {
    await expect(selected).toHaveText(['macOS', 'Windows', 'Chart']);
    await expect(page.locator('#inside-a-tab')).toBeInViewport();
  }
  expect((await new AxeBuilder({ page }).include('.loveit-tabs').analyze()).violations).toEqual([]);

  await page.emulateMedia({ media: 'print' });
  await expect(page.getByText('Plain text')).toBeVisible();
  await expect(lists.first()).toBeHidden();
  // The panels that were hidden, or hold only a code block, keep their distance.
  expect(await page.locator('.loveit-tabs > .tab-content').evaluateAll(panels => panels.filter(panel => getComputedStyle(panel).paddingTop === '0px').length)).toBe(0);
});

test('tabs are blocks that fold one another without JavaScript', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  await page.goto('/fuse/blog/tabs/');
  const text = page.getByText('Plain text');
  await expect(text).toBeVisible();
  await page.locator('summary', { hasText: 'Chart' }).click();
  await expect(text).toBeHidden();
  await page.close();
});

test('cards in the content are links as a whole and do not look like links in the text', async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 800 });
  await page.goto('/fuse/blog/cards/');
  const cards = page.locator('.cards > .card');
  const [linked, plain] = await cards.evaluateAll(elements => elements.map(element => element.getBoundingClientRect().toJSON()));
  expect(linked.y).toBe(plain.y);
  const link = cards.getByRole('link', { name: 'Tabs <T>', exact: true });
  await expect(link).toHaveCount(1);
  await expect(link).toHaveCSS('text-decoration-line', 'none');
  expect((await new AxeBuilder({ page }).include('.cards').analyze()).violations).toEqual([]);
  await expect(cards.last()).toContainText('Alone');
  await page.mouse.click(linked.right - 5, linked.bottom - 5);
  await expect(page).toHaveURL(/\/tabs\/$/);
  // A link in the description has a target of its own.
  await page.goBack();
  await cards.getByRole('link', { name: 'link', exact: true }).click();
  await expect(page).toHaveURL(/\/typed\/$/);
});

test('steps number the headings of their level, also around nested steps and in a list item', async ({ page, browserName }) => {
  await page.goto('/fuse/blog/steps/');
  // Only the accessibility tree has the numbers, and only Chromium gives it to a test.
  if (browserName === 'chromium') {
    const { nodes } = await (await page.context().newCDPSession(page)).send('Accessibility.getFullAXTree');
    const text = node => node.role.value === 'StaticText' ? [node.name.value] : node.childIds.flatMap(id => text(nodes.find(child => child.nodeId === id)));
    const headings = nodes.filter(node => node.role?.value === 'heading').map(node => text(node).join(' '));
    expect(headings).toEqual(expect.arrayContaining(['1 Install', '1 Download', 'Detail', '2 Check', '2 Finish', '1 Inside', 'y Listed', 'z Last']));
  }
  await expect(page.locator('li', { hasText: 'Still in the item' }).locator('.loveit-steps')).toHaveCount(1);
  expect((await new AxeBuilder({ page }).include('.loveit-steps').analyze()).violations).toEqual([]);
});

test('home page and its feed list the posts section and pages typed "posts" or "post"', async ({ page, request }) => {
  await page.goto('/fuse/blog/');
  const titles = page.locator('.home .single-title');
  await expect(titles.filter({ hasText: 'Typed post' })).toHaveCount(1);
  await expect(titles.filter({ hasText: 'Posts type elsewhere' })).toHaveCount(1);
  await expect(titles.filter({ hasText: 'Post type elsewhere' })).toHaveCount(1);
  await expect(titles.filter({ hasText: 'Plain note' })).toHaveCount(0);
  const feed = await (await request.get('/fuse/blog/index.xml')).text();
  expect(feed).toContain('<title>Typed post</title>');
  expect(feed).toContain('<title>Posts type elsewhere</title>');
  expect(feed).toContain('<title>Post type elsewhere</title>');
  expect(feed).not.toContain('<title>Plain note</title>');
});

test.describe('heading anchors without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('are built into article headings, named by them and keep their formatting', async ({ page }) => {
    await page.goto('/fuse/blog/headings/');
    const content = page.locator('.single > .content');
    const anchors = content.locator('> :is(h2, h3, h4, h5, h6) > a.header-mark');
    await expect(anchors).toHaveCount(5);
    for (const [id, name] of [
      ['plain-section', 'Plain section'],
      ['section-with-code-and-emphasis', 'Section with code and emphasis'],
      ['custom-id', 'Custom attributes'],
      ['content', 'Content'],
      ['last-section', 'Last section'],
    ]) {
      const anchor = content.locator(`#${id} > a.header-mark`);
      await expect(anchor).toBeVisible();
      await expect(anchor).toHaveAttribute('href', `#${id}`);
      await expect(anchor).toHaveAccessibleName(name);
      // The decorative "#" or "|" mark stays out of the heading's own name.
      await expect(content.getByRole('heading', { name, exact: true })).toHaveAttribute('id', id);
    }
    const formatted = content.locator('#section-with-code-and-emphasis');
    await expect(formatted.locator('code')).toHaveText('code');
    await expect(formatted.locator('em')).toHaveText('emphasis');
    const custom = content.locator('#custom-id');
    await expect(custom).toHaveClass('custom-class');
    await expect(custom).toHaveAttribute('data-count', '42');
    await expect(custom).toHaveAttribute('title', 'Say "hi" & <go>');
    // Headings the theme never marked keep no visible or focusable anchor.
    await expect(content.locator('#top-level-heading > a.header-mark')).toBeHidden();
    await expect(content.locator('.admonition #nested-heading > a.header-mark')).toBeHidden();
    // An empty heading keeps its ID but gets no unnamed link. It sits in the admonition to stay out of the TOC.
    await expect(content.locator('h5#divider')).toBeAttached();
    await expect(content.locator('#divider > a')).toHaveCount(0);
    await expect(content.locator('h5#space-divider')).toBeAttached();
    await expect(content.locator('#space-divider > a')).toHaveCount(0);
    await expect(content.locator('h5#formatted-space-divider')).toBeAttached();
    await expect(content.locator('#formatted-space-divider > a')).toHaveCount(0);

    await content.locator('#last-section > a.header-mark').click();
    await expect(page).toHaveURL(/\/headings\/#last-section$/);
  });

  test('stay out of the feed and the Markdown output', async ({ request }) => {
    const feed = await (await request.get('/fuse/blog/index.xml')).text();
    expect(feed).toContain('<h2 id="plain-section">Plain section</h2>');
    expect(feed).not.toContain('header-mark');
    const markdown = await (await request.get('/fuse/blog/headings/index.md')).text();
    expect(markdown).toContain('## Plain section');
    expect(markdown).not.toContain('header-mark');
  });
});

const targetSizeCases = [
  { name: 'desktop', width: 1280 },
  { name: 'mobile', width: 412 },
  // Hugo renders a numbered TOC (markup.tableOfContents.ordered) with <ol>.
  { name: 'mobile numbered TOC', width: 412, ordered: true },
];
for (const { name, width, ordered } of targetSizeCases) {
  test(`${name}: TOC links and share buttons are targets of at least 24×24 CSS px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/fuse/blog/headings/');
    if (ordered) {
      await page.evaluate(() => {
        for (const list of [...document.querySelectorAll('#TableOfContents ul')].reverse()) {
          const numbered = document.createElement('ol');
          numbered.replaceChildren(...list.childNodes);
          list.replaceWith(numbered);
        }
      });
    }
    if (width === 412) await page.locator('.toc-button').click();
    // Scroll to the nested heading so the auto TOC expands the sub-level that holds it.
    await page.evaluate(() => {
      const top = document.getElementById('custom-id').getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: top - 10, behavior: 'instant' });
    });
    await expect(page.locator(`#toc-auto ${ordered ? 'ol' : 'ul'} a[href$="#custom-id"]`)).toBeVisible();
    await expect(page.locator('.post-info-share a[href^="https://x.com/"]')).toBeVisible();

    const targets = page.locator('#toc-auto .toc-content a, .post-info-share a');
    const boxes = (await Promise.all((await targets.all()).map(target => target.boundingBox()))).filter(Boolean);
    expect(boxes.length).toBeGreaterThan(4);
    for (const box of boxes) {
      expect(box.width).toBeGreaterThanOrEqual(24);
      expect(box.height).toBeGreaterThanOrEqual(24);
    }
    const { violations } = await new AxeBuilder({ page }).include('#toc-auto').include('.post-info-share').withRules(['target-size']).analyze();
    expect(violations).toEqual([]);
  });
}

test('every level of a deep numbered auto TOC keeps a 24×24 CSS px visible target', async ({ page }) => {
  // Just above the 960 px breakpoint the auto TOC is at its narrowest.
  await page.goto('/fuse/blog/headings/');
  await page.setViewportSize({ width: 961 + await scrollbarWidth(page), height: 800 });
  await page.reload();
  await expect(page.locator('#toc-auto')).toBeVisible();
  // A numbered TOC (markup.tableOfContents.ordered) of headings h2 to h6 nests five <ol>.
  await page.evaluate(() => {
    let html = '';
    for (const level of [6, 5, 4, 3, 2]) html = `<ol><li><a href="#plain-section">Heading level ${level}</a>${html}</li></ol>`;
    document.getElementById('TableOfContents').innerHTML = html;
  });
  const content = await page.locator('#toc-content-auto').boundingBox();
  const links = await page.locator('#toc-content-auto ol a').all();
  expect(links).toHaveLength(5);
  for (const link of links) {
    const box = await link.boundingBox();
    const visibleWidth = Math.min(box.x + box.width, content.x + content.width) - Math.max(box.x, content.x);
    expect(visibleWidth).toBeGreaterThanOrEqual(24);
    expect(box.height).toBeGreaterThanOrEqual(24);
  }
});

test('every link on an article with heading anchors has an accessible name', async ({ page }) => {
  await page.goto('/fuse/blog/headings/');
  const { violations } = await new AxeBuilder({ page }).withRules(['link-name']).analyze();
  expect(violations).toEqual([]);
});

for (const missing of [false, true]) {
  test(`the auto TOC follows the article headings it links to${missing ? ', skipping links without a heading' : ''}`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    // With autoHeadingID off, Hugo links headings that have no ID to "#".
    if (missing) {
      await page.route('**/fuse/blog/headings/', async route => {
        const response = await route.fetch();
        const body = (await response.text()).replace(/<a href=["']?#(plain-section|section-with-code-and-emphasis)["']?>/g, '<a href="#">');
        await route.fulfill({ response, body });
      });
    }
    // Low enough to scroll the last heading to the top.
    await page.setViewportSize({ width: 1280, height: 360 });
    await page.goto('/fuse/blog/headings/');
    const content = page.locator('#toc-content-auto');
    await expect(page.locator('#toc-auto')).toBeVisible();
    if (missing) await expect(content.locator('a[href="#"]')).toHaveCount(2);
    // A link to a heading finds it, whatever its ID. A smooth scroll would still run during the next ones.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/fuse/blog/headings/#content');
    await expect(page.getByRole('heading', { name: 'Content', exact: true })).toBeInViewport();
    const sections = [['custom-id', 'Custom attributes'], ['content', 'Content'], ['last-section', 'Last section']];
    if (!missing) sections.unshift(['plain-section', 'Plain section']);
    for (const [id, name] of sections) {
      await page.locator(`.content :is(h2, h3)[id="${id}"]`).evaluate(heading => {
        const top = heading.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({ top: top - 10, behavior: 'instant' });
      });
      await expect(content.locator('a.active')).toHaveText(name);
    }
    expect(errors).toEqual([]);
  });
}

test('Read More links name their post, microdata uses https and summaries keep it', async ({ page }) => {
  await page.goto('/fuse/blog/');
  const readMore = page.locator('.home .summary .post-footer > a').first();
  // Only "Read More" shows; the post title stays in the link text for crawlers but off screen.
  await expect(readMore).toHaveAccessibleName(/^Read More: \S/);
  const typed = page.getByRole('link', { name: 'Read More: Typed post' });
  await expect(typed).toHaveText('Read More Typed post', { useInnerText: true });
  expect(await typed.evaluate(link => link.firstChild.textContent)).toBe('Read More');
  const hidden = await typed.locator('.visually-hidden').boundingBox();
  expect(hidden.width * hidden.height).toBeLessThanOrEqual(1);
  await typed.focus();
  await expect(typed).toBeFocused();
  const literalTitle = 'std::vector<int> & 😄';
  const literal = page.getByRole('link', { name: `Read More: ${literalTitle}`, exact: true });
  await expect(literal.locator('.visually-hidden')).toHaveText(literalTitle);
  await expect(page.locator('[itemtype^="http:"]')).toHaveCount(0);
  await expect(page.locator('.summary[itemtype="https://schema.org/Article"]').first()).toBeAttached();
  await expect(page.locator('.footer [itemtype="https://schema.org/CreativeWork"]')).toHaveCount(1);
  await page.goto('/fuse/blog/zh-cn/');
  await expect(page.getByRole('link', { name: '阅读全文：中文搜索指南' })).toHaveCount(1);
});

test('footnotes and their references are highlighted when a link jumps to them', async ({ browser, page }) => {
  await page.goto('/fuse/blog/long-toc/');
  const reference = page.locator('sup[id^="fnref"]').first();
  const note = page.locator('.footnotes li').first();
  await expect(note).not.toHaveCSS('outline-style', 'solid');
  await reference.locator('a').focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#fn:1$/);
  await expect(note).toHaveCSS('outline-style', 'solid');
  await expect(note).toHaveCSS('animation-name', 'footnote-target');
  await expect(note).toBeInViewport();
  await note.locator('a.footnote-backref').focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#fnref:1$/);
  await expect(reference).toHaveCSS('outline-style', 'solid');
  await expect(note).not.toHaveCSS('outline-style', 'solid');

  // Highlighted text and links keep at least 4.5:1 contrast in both themes.
  const contrast = locator => locator.evaluate(element => {
    const rgba = value => value.match(/[\d.]+/g).map(Number);
    const over = ([r, g, b, a = 1], [br, bg, bb]) => [r * a + br * (1 - a), g * a + bg * (1 - a), b * a + bb * (1 - a)];
    const target = element.closest(':target');
    const background = over(rgba(getComputedStyle(target).backgroundColor), rgba(getComputedStyle(document.body).backgroundColor));
    const luminance = rgb => rgb.map(v => v / 255).map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
      .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
    const [a, b] = [luminance(over(rgba(getComputedStyle(element).color), background)), luminance(background)];
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  });
  for (const theme of ['light', 'dark']) {
    await page.goto('/fuse/blog/long-toc/#fnref:1');
    await page.evaluate(theme => document.body.setAttribute('theme', theme), theme);
    expect(await contrast(reference.locator('a'))).toBeGreaterThanOrEqual(4.5);
    await page.goto('/fuse/blog/long-toc/#fn:1');
    await page.evaluate(theme => document.body.setAttribute('theme', theme), theme);
    expect(await contrast(note.locator('p'))).toBeGreaterThanOrEqual(4.5);
    expect(await contrast(note.locator('a.footnote-backref'))).toBeGreaterThanOrEqual(4.5);
  }
  await expect(note).toHaveCSS('outline-color', 'rgb(85, 189, 226)');

  // Reduced motion keeps the highlight but drops the animation.
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const reduced = await context.newPage();
  await reduced.goto('/fuse/blog/long-toc/#fn:1');
  const reducedNote = reduced.locator('.footnotes li').first();
  await expect(reducedNote).toHaveCSS('outline-style', 'solid');
  await expect(reducedNote).toHaveCSS('animation-name', 'none');
  await context.close();
});

test('tables: inline code breaks cleanly, prose columns stay readable and wrappers are keyboard-focusable', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/fuse/blog/tables/');

  const wrappers = page.locator('.single > .content .table-wrapper');
  await expect(wrappers).toHaveCount(8);

  // Page itself must not overflow horizontally on phones.
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  // Table 1 (EN): dotted code breaks only at dots (not mid-word), copied text stays exact,
  // and only the description column gets the wide floor.
  const en = wrappers.nth(0);
  await expect(en).toHaveAttribute('tabindex', '0');
  await expect(en.locator('thead th').nth(0)).not.toHaveClass(/\btable-col-wide\b/);
  await expect(en.locator('thead th').nth(1)).not.toHaveClass(/\btable-col-wide\b/);
  await expect(en.locator('thead th').nth(2)).not.toHaveClass(/\btable-col-wide\b/);
  await expect(en.locator('thead th').nth(3)).toHaveClass(/\btable-col-wide\b/);
  await expect(en.locator('tbody td:first-child code').first()).toHaveText('params.compatibility.polyfill');
  expect(await en.locator('tbody td:first-child code').first().locator('wbr').count()).toBe(2);
  const firstCodeBox = await en.locator('tbody td:first-child code').first().boundingBox();
  expect(firstCodeBox.width).toBeGreaterThanOrEqual(110);
  expect(firstCodeBox.height).toBeLessThan(90);
  expect((await en.locator('thead th').nth(3).boundingBox()).width).toBeGreaterThanOrEqual(150);

  // Table 2 (ZH): short CJK headers stay on one line and the pure-CJK description column is not crushed.
  const zh = wrappers.nth(1);
  await expect(zh.locator('thead th').nth(3)).toHaveClass(/\btable-col-wide\b/);
  for (const header of await zh.locator('thead th').all()) {
    await expect(header).toHaveClass(/\btable-head-keep\b/);
    expect((await header.boundingBox()).height).toBeLessThan(44);
  }
  expect((await zh.locator('thead th').nth(3).boundingBox()).width).toBeGreaterThanOrEqual(150);

  // Table 3 (2-col): compact tables fit the viewport without horizontal scrolling.
  const compact = wrappers.nth(2);
  expect(await compact.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);

  // Table 4 (Languages with shortcode): shortcode placeholder does not mark Language wide,
  // and short hyphenated code like zh-cn / pt-br stays on one line.
  const langs = wrappers.nth(3);
  await expect(langs.locator('thead th').nth(0)).not.toHaveClass(/\btable-col-wide\b/);
  for (const code of await langs.locator('tbody code').all()) {
    expect((await code.boundingBox()).height).toBeLessThan(36);
  }

  // Table 5 (multi-word inline code): wraps at spaces instead of stretching to one 700px+ line.
  const multi = wrappers.nth(4);
  expect(await multi.evaluate(el => el.scrollWidth)).toBeLessThan(500);

  // Table 6 (long CJK header without spaces): does not get table-head-keep and wraps cleanly even at 320px.
  const longHead = wrappers.nth(5);
  await expect(longHead.locator('thead th').first()).not.toHaveClass(/\btable-head-keep\b/);

  // Table 7 (two wide prose columns): fits phones at 390px and 320px without horizontal scrolling.
  const twoProse = wrappers.nth(6);
  await expect(twoProse.locator('thead th').nth(0)).toHaveClass(/\btable-col-wide\b/);
  await expect(twoProse.locator('thead th').nth(1)).toHaveClass(/\btable-col-wide\b/);
  expect(await twoProse.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);

  await page.setViewportSize({ width: 320, height: 844 });
  expect(await longHead.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  expect(await twoProse.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  // Table 8 (HTML): scrolls on its own, and has its cells at the top and its header aligned like them.
  const html = wrappers.nth(7);
  expect(await html.evaluate(el => el.scrollWidth > el.clientWidth)).toBe(true);
  await expect(html.locator('td').first()).toHaveCSS('vertical-align', 'top');
  await expect(html.locator('th').first()).toHaveCSS('text-align', 'start');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  // Accessibility: scrollable wrappers pass scrollable-region-focusable and landmark-unique.
  await page.setViewportSize({ width: 390, height: 844 });
  const axeMobile = await new AxeBuilder({ page })
    .include('.single > .content')
    .withRules(['scrollable-region-focusable', 'landmark-unique'])
    .analyze();
  expect(axeMobile.violations).toEqual([]);

  // Tablet and laptop widths: Deprecated Options, Languages and multi-word inline code fit without scrolling.
  for (const width of [768, 1180, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    expect(await en.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    expect(await langs.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    expect(await multi.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  }
  const axeDesktop = await new AxeBuilder({ page })
    .include('.single > .content')
    .withRules(['scrollable-region-focusable', 'landmark-unique'])
    .analyze();
  expect(axeDesktop.violations).toEqual([]);

  // At the default 16px font size (the fixture overrides it to 17px), EN Deprecated Options
  // also fits without scrolling at 1024px (iPad landscape with TOC sidebar) and 681px.
  await page.evaluate(() => { document.documentElement.style.fontSize = '16px'; });
  const scrollbar = await scrollbarWidth(page);
  for (const width of [681, 1024]) {
    await page.setViewportSize({ width: width + scrollbar, height: 800 });
    expect(await en.evaluate(el => el.scrollWidth - el.clientWidth), `en at ${width}px`).toBeLessThanOrEqual(0);
    expect(await langs.evaluate(el => el.scrollWidth - el.clientWidth), `langs at ${width}px`).toBeLessThanOrEqual(0);
  }
  await page.setViewportSize({ width: 1000 + scrollbar, height: 800 });
  expect(await langs.evaluate(el => el.scrollWidth - el.clientWidth), 'langs at 1000px').toBeLessThanOrEqual(0);
});

for (const { language, dir } of [{ language: '', dir: 'ltr' }, { language: 'ar/', dir: 'rtl' }]) {
  test(`${dir}: a documentation page shows the page tree and its TOC beside it`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 800 });
    await page.goto(`/fuse/blog/${language}docs/start/install/`);
    const nav = page.locator('.docs-nav');
    const toc = page.locator('#toc-auto');
    await expect(toc).toBeVisible();
    const article = page.locator('.docs .page');
    const boxes = await Promise.all([nav, article, toc].map(part => part.boundingBox()));
    if (dir === 'rtl') boxes.reverse();
    expect(boxes[0].x + boxes[0].width).toBeLessThanOrEqual(boxes[1].x);
    expect(boxes[1].x + boxes[1].width).toBeLessThanOrEqual(boxes[2].x);
    await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
    await expect(toc.locator('a.active')).toHaveText('Step 4');
    await expect(toc).toBeInViewport();
    // The links to the neighbors end above the footer of the site.
    const pager = await page.locator('.page-nav').boundingBox();
    expect(pager.y + pager.height).toBeLessThanOrEqual((await page.locator('.wrapper > footer').boundingBox()).y);
    await expect(nav).toBeInViewport();
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map(({ id, nodes }) => [id, nodes.map(node => node.target)])).toEqual([]);

    // Without its TOC, the page stays where it is.
    const { width } = await article.boundingBox();
    await page.locator('.toc-button').click();
    await expect(toc).toBeHidden();
    expect((await article.boundingBox()).width).toBe(width);

    // The skip link passes over the tree.
    await page.locator('.skip-link').focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Tab');
    await expect(page.locator('.docs-breadcrumb a').first()).toBeFocused();

    // Far down in the tree, the current page is in view, and the next page finds the tree where it was.
    await page.goto(`/fuse/blog/${language}docs/topic-30/`);
    await expect(nav.locator('[aria-current]')).toBeInViewport();
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    const scrolled = () => nav.locator('.toc-content').evaluate(el => Math.round(el.scrollTop));
    const before = await scrolled();
    expect(before).toBeGreaterThan(0);
    await nav.getByText('Topic 31', { exact: true }).click();
    await expect(nav.locator('[aria-current]')).toHaveText('Topic 31');
    expect(await scrolled()).toBe(before);
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`buttons open the page tree and the TOC of a documentation on narrower screens ${javaScriptEnabled ? 'with' : 'without'} scripts`, async ({ browser }) => {
    const context = await browser.newContext({ baseURL: 'http://127.0.0.1:48137', viewport: { width: 1100, height: 800 }, javaScriptEnabled, reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto('/fuse/blog/docs/start/install/');
    const nav = page.locator('.docs-nav');
    const navButton = page.locator('.docs-button');
    const toc = page.locator('#toc-auto');
    const tocButton = page.locator('.toc-button');
    // The TOC is a card over the page, beside the button.
    await expect(nav).toBeVisible();
    await expect(navButton).toBeHidden();
    await expect(toc).toBeHidden();
    await tocButton.click();
    await expect(toc).toBeVisible();
    const [card, button] = await Promise.all([toc, tocButton].map(part => part.boundingBox()));
    expect(card.x + card.width).toBeLessThanOrEqual(button.x);
    await toc.locator('button').click();
    await expect(toc).toBeHidden();

    await page.setViewportSize({ width: 390, height: 844 });
    await expect(nav).toBeHidden();
    await tocButton.click();
    await expect(toc.locator('a').last()).toBeInViewport();
    await toc.locator('button').click();
    await navButton.click();
    await expect(nav.locator('[aria-current]')).toBeInViewport();
    await page.keyboard.press('Escape');
    await expect(nav).toBeHidden();
    await navButton.click();
    await nav.locator('.toc-header button').click();
    await expect(nav).toBeHidden();

    if (javaScriptEnabled) {
      await navButton.click();
      const { violations } = await new AxeBuilder({ page }).include('.docs-nav').analyze();
      expect(violations.map(({ id, nodes }) => [id, nodes.map(node => node.target)])).toEqual([]);
      // The sheet closes when the keyboard leaves it, and on a wide screen, where the tree stays in view.
      await nav.locator('a').last().focus();
      await page.keyboard.press('Tab');
      await expect(nav).toBeHidden();
      await navButton.click();
      await page.setViewportSize({ width: 1440, height: 844 });
      await expect(nav).toHaveCSS('position', 'sticky');
      await page.setViewportSize({ width: 390, height: 844 });
      await expect(nav).toBeHidden();
    }
    await context.close();
  });
}
