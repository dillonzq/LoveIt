// Prebuilds the theme stylesheet, so sites that keep the theme styles need no Dart Sass.
//
// `npm run style` compiles assets/css/style.scss as layouts/_partials/plugin/style.html
// does and writes assets/css/dist/style.min.css, with assets/css/dist/style.json listing
// the hash of every file that can change the result. At build time
// layouts/_partials/function/style-changed.html hashes the same files of the site and
// uses the prebuilt file only when every hash matches; otherwise Hugo compiles the
// Sass sources with Dart Sass. `npm run style -- --check` fails when the committed
// files are out of date, so a change to the Sass sources must commit them too.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = fileURLToPath(new URL('../', import.meta.url));
const assets = path.join(root, 'assets');
export const stylesheet = 'assets/css/dist/style.min.css';
export const manifest = 'assets/css/dist/style.json';

// Kept in sync with resources.Match in layouts/_partials/function/style-changed.html:
// the Sass sources and the CSS file imported from outside assets/css.
function inputs() {
  const files = [];
  const walk = directory => {
    for (const entry of readdirSync(path.join(assets, directory), { withFileTypes: true })) {
      const file = `${directory}/${entry.name}`;
      if (entry.isDirectory()) walk(file);
      else if (directory.startsWith('lib/') || /\.(?:scss|sass)$/.test(entry.name)) files.push(file);
    }
  };
  walk('css');
  walk('lib/modern-normalize');
  return files.sort();
}

// CRLF becomes LF first, so a checkout with Git's autocrlf still matches.
export function hash(content) {
  return createHash('sha256').update(content.replaceAll('\r\n', '\n')).digest('hex');
}

export function hashes() {
  return Object.fromEntries(inputs().map(file => [file, hash(readFileSync(path.join(assets, file), 'utf8'))]));
}

export async function compile() {
  const sass = await import('sass-embedded');
  // Hugo builds the example site with --panicOnWarning, but it uses this file rather than
  // compiling the sources, so a Sass warning fails here instead.
  const warnings = [];
  const { css } = await sass.compileAsync(path.join(assets, 'css/style.scss'), {
    style: 'compressed',
    silenceDeprecations: ['import'],
    logger: { warn: (message, { span }) => warnings.push(span ? `${message} (${span.url}:${span.start.line + 1})` : message) },
  });
  if (warnings.length) throw new Error(`Sass warnings:\n${warnings.join('\n')}`);
  return css;
}

export async function render() {
  return {
    [stylesheet]: await compile(),
    [manifest]: `${JSON.stringify({ files: hashes() }, null, 2)}\n`,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const check = process.argv.includes('--check');
  const stale = [];
  for (const [file, content] of Object.entries(await render())) {
    const target = path.join(root, file);
    if (existsSync(target) && readFileSync(target, 'utf8') === content) continue;
    stale.push(file);
    if (!check) {
      mkdirSync(path.dirname(target), { recursive: true });
      writeFileSync(target, content);
    }
  }
  if (check && stale.length) {
    console.error(`Out of date: ${stale.join(', ')}\nRun \`npm run style\` and commit the result.`);
    process.exitCode = 1;
  } else {
    console.log(stale.length ? `Updated ${stale.join(', ')}` : 'The prebuilt stylesheet is up to date.');
  }
}
