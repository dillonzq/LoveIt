import path from 'node:path';
import * as sass from 'sass-embedded';
import { root } from '../scripts/tools.mjs';

// Compiles what layouts/_partials/function/style-compat.html does for a site with these overrides,
// followed by the given SCSS. Fails on a warning, as a site build with --panicOnWarning does.
export async function compileCompat(overrides = '', custom = '') {
  const source = [
    '@import "_compat/_variables";', overrides,
    '@import "_compat/_mixin/_index";', '@import "_compat/_theme";', '@import "_compat/_output";', custom,
  ].join('\n');
  const { css } = await sass.compileStringAsync(source, {
    loadPaths: [path.join(root, 'assets/css')],
    silenceDeprecations: ['import'],
    logger: { warn: message => { throw new Error(message); }, debug() {} },
  });
  return css;
}

// The colors of the browser: whole sRGB channels. Other values are only trimmed.
export function normalize(value) {
  const hex = value.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i)?.[1];
  if (hex) {
    const full = hex.length === 3 ? [...hex].map(c => c + c).join('') : hex;
    return `rgb(${[0, 2, 4].map(i => parseInt(full.slice(i, i + 2), 16)).join(', ')})`;
  }
  return value.trim().replace(/^rgb\(([\d.]+)%, ([\d.]+)%, ([\d.]+)%\)$/, (_, ...channels) => `rgb(${channels.slice(0, 3).map(n => Math.round(n * 2.55)).join(', ')})`);
}

// The custom properties of every block that starts with exactly this selector.
export function properties(css, selector) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const blocks = [...css.matchAll(new RegExp(`^ *${escaped} \\{([^{}]*)`, 'gm'))];
  return Object.fromEntries(blocks.flatMap(([, block]) => [...block.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [name, value.trim()])));
}
