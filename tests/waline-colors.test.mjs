import assert from 'node:assert/strict';
import path from 'node:path';
import test from 'node:test';
import * as sass from 'sass-embedded';
import { root } from '../scripts/tools.mjs';

// Compiles the theme stylesheet with the given variable overrides, as a site's _override.scss would.
// Fails on a warning, as a site build with --panicOnWarning does.
async function compile(overrides = '') {
  const source = `${overrides}\n@import "style";\n`;
  const warnings = [];
  const { css } = await sass.compileStringAsync(source, {
    loadPaths: [path.join(root, 'assets/css')],
    // The theme's stylesheets are written with @import.
    silenceDeprecations: ['import'],
    logger: { warn: message => warnings.push(message), debug() {} },
  });
  assert.deepEqual(warnings, []);
  return css;
}

// The --waline-* custom properties of the first rule with exactly this selector.
function palette(css, selector) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const block = css.match(new RegExp(`(?:^|})\\s*${escaped}\\s*\\{([^}]*)\\}`))?.[1];
  assert.ok(block, `no rule for ${selector}`);
  return Object.fromEntries([...block.matchAll(/(--waline-[\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [name, value.trim()]));
}

const rgb = value => {
  const hex = value.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i)?.[1];
  if (hex) {
    const full = hex.length === 3 ? [...hex].map(c => c + c).join('') : hex;
    return [0, 2, 4].map(i => parseInt(full.slice(i, i + 2), 16));
  }
  const channels = value.match(/^rgb\(\s*(\d+),\s*(\d+),\s*(\d+)\s*\)$/);
  assert.ok(channels, `not an opaque color: ${value}`);
  return channels.slice(1).map(Number);
};
const luminance = color => rgb(color).map(v => v / 255).map(v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
  .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a, b) => {
  const [la, lb] = [luminance(a), luminance(b)];
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
};

// Every text color Waline draws from the palette, with the backgrounds it is drawn on.
function assertReadable(colors, label) {
  const pairs = [
    ['--waline-color', ['--waline-bg-color', '--waline-bg-color-light']],
    ['--waline-info-color', ['--waline-bg-color', '--waline-bg-color-light']],
    ['--waline-light-grey', ['--waline-bg-color']],
    ['--waline-dark-grey', ['--waline-bg-color']],
    ['--waline-theme-color', ['--waline-bg-color', '--waline-bg-color-light']],
    ['--waline-active-color', ['--waline-bg-color']],
    ['--waline-badge-color', ['--waline-bg-color']],
    ['--waline-white', ['--waline-theme-color', '--waline-active-color']],
    ['--waline-bg-color', ['--waline-theme-color']],
    ['--waline-warning-color', ['--waline-warning-bg-color']],
    ['--waline-disable-color', ['--waline-disable-bg-color']],
  ];
  for (const [text, backgrounds] of pairs) {
    for (const background of backgrounds) {
      const ratio = contrast(colors[text], colors[background]);
      assert.ok(ratio >= 4.5, `${label}: ${text} ${colors[text]} on ${background} ${colors[background]} is ${ratio.toFixed(2)}:1`);
    }
  }
}

test('Waline text keeps 4.5:1 contrast in both themes with the default colors', async () => {
  const css = await compile();
  // The panel keeps Waline's fill, so a site can set it with --waline-bg-color.
  assert.doesNotMatch(css, /\.wl-panel\s*\{\s*background:\s*transparent/);
  assertReadable(palette(css, '#waline'), 'light');
  assertReadable(palette(css, '[theme=dark] #waline'), 'dark');
});

test('Waline text keeps 4.5:1 contrast on a mid-gray background', async () => {
  // No text color keeps 4.5:1 on both #777 and a darker shade of it, so the
  // input and label backgrounds are lighter instead.
  const css = await compile('$global-background-color: #777;');
  const colors = palette(css, '#waline');
  assert.ok(luminance(colors['--waline-bg-color-light']) > luminance('#777'));
  assertReadable(colors, 'light');
});

test('Waline colors build from runtime values and keep text on the page background', async () => {
  const css = await compile([
    '$global-background-color: var(--site-background, #fff);',
    '$global-background-color-dark: var(--site-background-dark, #292a2d);',
    '$global-border-color: var(--site-border, #ddd);',
    '$global-border-color-dark: var(--site-border-dark, #333);',
  ].join('\n'));
  for (const selector of ['#waline', '[theme=dark] #waline']) {
    const colors = palette(css, selector);
    // Sass cannot check contrast on a runtime background, so every background that Waline
    // draws text on is the page background, where the text colors of the site read.
    for (const name of ['--waline-bg-color-light', '--waline-info-bg-color', '--waline-warning-bg-color']) {
      assert.equal(colors[name], colors['--waline-bg-color'], `${selector} ${name}`);
    }
    assert.equal(colors['--waline-warning-color'], colors['--waline-color']);
    // Borders and hover states, which carry no text, are still shaded in CSS, and quotes keep their bar.
    assert.match(colors['--waline-border-color'], /^color-mix\(in srgb, var\(--site-border/);
    assert.equal(colors['--waline-bq-color'], 'var(--waline-border-color)');
    assert.match(colors['--waline-bg-color-hover'], /^color-mix\(in srgb, var\(--site-background/);
  }
});

test('Waline keeps text on the page background when a text color is a runtime value', async () => {
  // Sass cannot check a runtime text color on a shaded background, even a fixed one.
  const css = await compile([
    '$global-font-secondary-color: var(--site-secondary, #757575);',
    '$global-font-secondary-color-dark: var(--site-secondary-dark, #92929a);',
  ].join('\n'));
  for (const selector of ['#waline', '[theme=dark] #waline']) {
    const colors = palette(css, selector);
    for (const name of ['--waline-bg-color-light', '--waline-info-bg-color']) {
      assert.equal(colors[name], colors['--waline-bg-color'], `${selector} ${name}`);
    }
  }
});

test('Waline keeps the colors of the site on a translucent background', async () => {
  // How a translucent background looks depends on what is under it, so Sass cannot compute
  // contrast on it: the text keeps the colors of the site, on the page background.
  const css = await compile('$global-background-color: rgba(0, 0, 0, .1);');
  const colors = palette(css, '#waline');
  assert.equal(colors['--waline-color'], '#161209');
  assert.equal(colors['--waline-info-color'], '#666670');
  assert.equal(colors['--waline-theme-color'], '#1d6f94');
  // The input, label and notice backgrounds show the page through, rather than tint it again.
  for (const name of ['--waline-bg-color-light', '--waline-info-bg-color', '--waline-warning-bg-color']) {
    assert.equal(colors[name], 'transparent', name);
  }
  assert.equal(colors['--waline-warning-color'], '#161209');
  // The panel shows the page through, rather than tint it again, in the light theme only: the
  // dark page background is opaque, so the dark panel keeps its fill.
  // :where() keeps it as specific as #waline .wl-panel, which a site can fill in _custom.scss.
  assert.match(css, /:where\(body:not\(\[theme=dark\]\)\) #waline \.wl-panel\s*\{\s*background:\s*transparent/);
  assert.equal(css.match(/\.wl-panel\s*\{\s*background:\s*transparent/g).length, 1);
  // The text on the link-colored submit button is opaque.
  for (const fill of ['--waline-theme-color', '--waline-active-color']) {
    assert.ok(contrast(colors['--waline-white'], colors[fill]) >= 4.5, fill);
  }
});
