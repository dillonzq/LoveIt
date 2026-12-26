// The same checks run in the test suite and on the exact commit being released.
// No npm install or Hugo build is needed on the write-enabled tag workflow.
import { appendFileSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { partial, render } from './version.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const repository = 'https://github.com/dillonzq/LoveIt';
const stable = /^(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)$/;

function blockquote(line) {
  const prefix = line.match(/^(?: {0,3}>[ \t]?)*/)[0];
  return { depth: prefix.split('>').length - 1, content: line.slice(prefix.length) };
}

// Keep each fenced block together so example headings and reference links
// cannot be mistaken for release metadata or section boundaries.
function markdownLines(changelog) {
  const lines = [];
  let fence;
  for (const line of changelog.split('\n')) {
    const { depth, content } = blockquote(line);
    const marker = content.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
    // Leaving a blockquote also closes any open fence inside it.
    if (fence && depth < fence.depth) fence = undefined;
    if (fence) {
      lines[lines.length - 1] += '\n' + line;
      if (depth === fence.depth && marker?.[1].startsWith(fence.delimiter) && !marker[2].trim()) fence = undefined;
    } else {
      lines.push(line);
      // A backtick in the info string rules out a backtick fence.
      if (marker && !(marker[1].startsWith('`') && marker[2].includes('`'))) {
        fence = { depth, delimiter: marker[1] };
      }
    }
  }
  return lines;
}

// GitHub Releases render single newlines as line breaks. Unwrap prose and
// list continuations in the overview, keeping Markdown block boundaries.
function overview(entry) {
  const lines = [];
  let paragraphDepth;
  for (const line of entry) {
    const { depth, content } = blockquote(line);
    if (line.includes('\n') || /^(?: {4}|\t)/.test(content)) {
      lines.push(line);
      paragraphDepth = undefined;
      continue;
    }
    if (/^### (?:Added|Changed|Deprecated|Removed|Fixed|Security)\s*$/.test(line)) break;

    const text = content.trim();
    const block = !text || /^(?:#{1,6} |\[![A-Z]+\]$|\||---+$)/.test(text);
    if (!block && paragraphDepth === depth && !/^(?:[-*+]|\d+[.)])\s/.test(text)) {
      lines[lines.length - 1] += ' ' + text;
    } else {
      lines.push(line);
    }
    paragraphDepth = block || /(?: {2}|\\)$/.test(line) ? undefined : depth;
  }
  return lines.join('\n').replace(/^(?:[ \t]*\n)+/, '').trimEnd();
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

  const lines = markdownLines(read('CHANGELOG.md'));
  const entries = [];
  // The heading labels double as reference links to the comparisons below.
  // Escaping the brackets would turn those links into plain text.
  for (const line of lines) {
    if (line.startsWith('## [')) entries.push([line]);
    else entries.at(-1)?.push(line);
  }
  const [pending, latest, prior] = entries;
  if (pending?.[0] !== '## [Unreleased]') throw new Error('Expected ## [Unreleased] first in CHANGELOG.md');
  const heading = latest?.[0].match(/^## \[([\d.]+)\] - (\d{4}-\d{2}-\d{2})$/);
  if (heading?.[1] !== version || !latest.slice(1).some(line => line.trim())) {
    throw new Error(`Expected a nonempty ## [${version}] - YYYY-MM-DD entry after Unreleased in CHANGELOG.md`);
  }
  if (tag !== undefined && pending.slice(1).some(line => line.trim())) throw new Error('Unreleased must be empty when tagging');
  const previous = prior?.[0].match(/^## \[([\d.]+)\] - /)?.[1];
  if (!stable.test(previous) || previous.localeCompare(version, 'en', { numeric: true }) >= 0) {
    throw new Error('Expected a lower previous version in CHANGELOG.md');
  }
  for (const [label, range] of [['Unreleased', `v${version}...HEAD`], [version, `v${previous}...v${version}`]]) {
    const expected = `[${label}]: ${repository}/compare/${range}`;
    if (lines.filter(line => line.startsWith(`[${label}]:`)).join('\n') !== expected) {
      throw new Error(`Expected CHANGELOG.md link: ${expected}`);
    }
  }

  // Keep the overview and any upgrade notes and highlights. Detailed entries
  // (including their reference links) stay in the tagged changelog.
  const summary = overview(latest.slice(1));
  const anchor = `${version.replaceAll('.', '')}---${heading[2]}`;
  const link = `[Full changelog](${repository}/blob/v${version}/CHANGELOG.md#${anchor})`;
  return { previous: `v${previous}`, notes: [summary, link].filter(Boolean).join('\n\n') };
}

// A published release can be ahead of the documentation branch if its push
// failed. A delayed older tag must not take its Latest marker in the meantime.
export function publication(tag, releases) {
  const existing = releases.filter(item => item.tag_name === tag);
  if (existing.some(item => item.draft || item.prerelease)) {
    throw new Error(`Resolve the existing draft or prerelease for ${tag} first`);
  }
  const newer = releases.some(({ tag_name: name, draft, prerelease }) =>
    !draft && !prerelease && name.startsWith('v') && stable.test(name.slice(1)) &&
    name.localeCompare(tag, 'en', { numeric: true }) > 0);
  return { published: existing.length > 0, latest: !newer };
}

// GitHub copies pull request titles into its generated notes as Markdown. Show HTML tags and
// @names, such as <details> or @playwright/test, as text instead of rendering or mentioning them.
// Backslash escapes, code spans, autolinks and URLs stay as they are.
export function escapeTitles(notes) {
  const kept = /\\.|(?<!`)(`+)(?!`).*?(?<!`)\1(?!`)|<(?:[a-z][a-z\d+.-]+:|[^\s<>@]+@)[^\s<>]*>|https?:\/\/[^\s<>)]+/;
  const special = new RegExp(`${kept.source}|<(?=[a-z/!?])|(?<!\\w)@[\\w-]+(?:/[\\w.-]+)?`, 'gi');
  return notes.replace(/^(\* )(.*)(?= by @\S+ in https:\/\/)/gm, (_, bullet, title) =>
    bullet + title.replace(special, match => match === '<' ? '\\<' : match.startsWith('@') ? `\`${match}\`` : match));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const tag = process.argv[2];
  if (tag === '--escape-titles') {
    process.stdout.write(escapeTitles(readFileSync(0, 'utf8')));
  } else {
    const { notes, previous } = release(root, tag);
    if (process.argv[3] === '--check-releases') {
      const pages = JSON.parse(readFileSync(0, 'utf8'));
      const { published, latest } = publication(tag, pages.flat());
      appendFileSync(process.env.GITHUB_OUTPUT, `previous=${previous}\npublished=${published}\nlatest=${latest}\n`);
    }
    console.log(notes);
  }
}
