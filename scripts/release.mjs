// The same checks run in the test suite and on the exact commit being released.
// No npm install or Hugo build is needed on the write-enabled tag workflow.
import { appendFileSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { partial, render } from './version.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const repository = 'https://github.com/dillonzq/LoveIt';
const stable = /^(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)$/;

// GitHub Releases render single newlines as line breaks. Unwrap prose and
// list continuations in the overview, keeping Markdown block boundaries.
function overview(entry) {
  const lines = [];
  let fence;
  let paragraph;
  for (const line of entry.split('\n')) {
    const marker = line.match(/^ *(?:> *)?(`{3,}|~{3,})/)?.[1];
    if (fence || marker) {
      lines.push(line);
      if (!fence) fence = marker;
      else if (marker?.startsWith(fence) && line.trimEnd().endsWith(marker)) fence = undefined;
      paragraph = undefined;
      continue;
    }
    if (/^### (?:Added|Changed|Deprecated|Removed|Fixed|Security)\s*$/.test(line)) break;

    const quote = line.match(/^(?:> *)+/)?.[0] ?? '';
    const text = line.slice(quote.length).trim();
    const block = !text || /^(?:#{1,6} |\[![A-Z]+\]$|\||---+$)/.test(text);
    if (!block && paragraph === quote && !/^(?:[-*+]|\d+[.)])\s/.test(text)) {
      lines[lines.length - 1] += ' ' + text;
    } else {
      lines.push(line);
    }
    paragraph = block || /(?: {2}|\\)$/.test(line) ? undefined : quote;
  }
  return lines.join('\n').trim();
}

export function release(directory, tag) {
  const read = file => readFileSync(path.join(directory, file), 'utf8').replaceAll('\r\n', '\n');
  const { version } = JSON.parse(read('package.json'));
  if (typeof version !== 'string' || !stable.test(version)) throw new Error('Expected a stable X.Y.Z version in package.json');
  if (tag !== undefined && tag !== `v${version}`) throw new Error(`Expected tag v${version}, got ${tag}`);

  const lock = JSON.parse(read('package-lock.json'));
  if (lock.version !== version || lock.packages?.['']?.version !== version) {
    throw new Error(`package-lock.json must match ${version} in package.json`);
  }
  if (read(partial) !== render(version)) throw new Error(`${partial} is stale: run "npm run version"`);
  if (!read('.github/ISSUE_TEMPLATE/bug-report.md').includes(`Theme version/commit [e.g. ${version},`)) {
    throw new Error(`Update the theme version example in bug-report.md to ${version}`);
  }

  const changelog = read('CHANGELOG.md');
  const [, pending, latest, prior] = changelog.split(/^## (?=\[)/m);
  if (pending?.split('\n')[0] !== '[Unreleased]') throw new Error('Expected ## [Unreleased] first in CHANGELOG.md');
  if (tag !== undefined && pending.trim() !== '[Unreleased]') throw new Error('Unreleased must be empty when tagging');
  const heading = latest?.match(/^\[([\d.]+)\] - (\d{4}-\d{2}-\d{2})\n/);
  if (heading?.[1] !== version || !latest.slice(heading[0].length).trim()) {
    throw new Error(`Expected a nonempty ## [${version}] - YYYY-MM-DD entry after Unreleased in CHANGELOG.md`);
  }
  const previous = prior?.match(/^\[([\d.]+)\] - /)?.[1];
  if (!stable.test(previous) || previous.localeCompare(version, 'en', { numeric: true }) >= 0) {
    throw new Error('Expected a lower previous version in CHANGELOG.md');
  }
  const links = changelog.split('\n');
  for (const [label, range] of [['Unreleased', `v${version}...HEAD`], [version, `v${previous}...v${version}`]]) {
    const expected = `[${label}]: ${repository}/compare/${range}`;
    if (links.filter(line => line.startsWith(`[${label}]:`)).join('\n') !== expected) {
      throw new Error(`Expected CHANGELOG.md link: ${expected}`);
    }
  }

  // Keep the overview and any upgrade notes and highlights. Detailed entries
  // (including their reference links) stay in the tagged changelog.
  const summary = overview(latest.slice(heading[0].length));
  const anchor = `${version.replaceAll('.', '')}---${heading[2]}`;
  const link = `[Full changelog](${repository}/blob/v${version}/CHANGELOG.md#${anchor})`;
  return { previous: `v${previous}`, notes: [summary, link].filter(Boolean).join('\n\n') };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { notes, previous } = release(root, process.argv[2]);
  console.log(notes);
  if (process.env.GITHUB_OUTPUT) {
    appendFileSync(process.env.GITHUB_OUTPUT, `previous=${previous}\n`);
  }
}
