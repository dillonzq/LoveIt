import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { release } from '../scripts/release.mjs';
import { partial, render } from '../scripts/version.mjs';

const version = '0.4.10';
const tag = `v${version}`;
const changelog = `# Changelog

## [Unreleased]

## [0.4.10] - 2026-12-15

Hugo requirements are unchanged.

### Before You Upgrade

Update your settings.

### Highlights

A faster build.

### Fixed

- A detailed entry.

## [0.4.9] - 2026-12-10

Earlier changes.

[Unreleased]: https://github.com/dillonzq/LoveIt/compare/v0.4.10...HEAD
[0.4.10]: https://github.com/dillonzq/LoveIt/compare/v0.4.9...v0.4.10
`;

function fixture(t, overrides = {}) {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'loveit-release-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  for (const [file, content] of Object.entries({
    'package.json': JSON.stringify({ version }),
    'package-lock.json': JSON.stringify({ version, packages: { '': { version } } }),
    [partial]: render(version),
    '.github/ISSUE_TEMPLATE/bug-report.md': `- Theme version/commit [e.g. ${version}, 2ccba79]`,
    'CHANGELOG.md': changelog,
    ...overrides,
  })) {
    mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    writeFileSync(path.join(dir, file), content.replaceAll('\n', '\r\n'));
  }
  return dir;
}

test('only the tagged overview, upgrade notes and highlights precede the changelog link', t => {
  const { previous, notes } = release(fixture(t), tag);
  assert.equal(previous, 'v0.4.9');
  assert.equal(notes, `Hugo requirements are unchanged.

### Before You Upgrade

Update your settings.

### Highlights

A faster build.

[Full changelog](https://github.com/dillonzq/LoveIt/blob/v0.4.10/CHANGELOG.md#0410---2026-12-15)`);
});

test('unwraps prose and list continuations while preserving Markdown blocks', t => {
  const example = `Hugo requirements
are unchanged.

> [!IMPORTANT]
> Export your
> comments.

### Before You Upgrade
- First
  item.
- Second item.

~~~sh
## Example
echo one
echo two
### Added
~~~

Keep this\\
line break.`;
  const dir = fixture(t, { 'CHANGELOG.md': changelog.replace(/Hugo[^]*?(?=### Fixed)/, example + '\n\n') });
  assert.equal(release(dir, tag).notes.split('\n\n[Full changelog]')[0], `Hugo requirements are unchanged.

> [!IMPORTANT]
> Export your comments.

### Before You Upgrade
- First item.
- Second item.

~~~sh
## Example
echo one
echo two
### Added
~~~

Keep this\\
line break.`);
});

test('development may have pending entries, a release tag may not', t => {
  const dir = fixture(t, { 'CHANGELOG.md': changelog.replace('[Unreleased]', '[Unreleased]\n\n### Fixed\n\n- Pending.') });
  assert.doesNotMatch(release(dir).notes, /Pending/);
  assert.throws(() => release(dir, tag), /Unreleased must be empty/);
});

test('the tag must be the exact stable package version', t => {
  const dir = fixture(t);
  for (const invalid of ['v0.4.9', version, 'v0.4.010', 'v0.4.10-rc.1', '']) {
    assert.throws(() => release(dir, invalid), /Expected tag/);
  }
  assert.throws(() => release(fixture(t, { 'package.json': '{"version":"0.4.10-rc.1"}' })), /stable/);
});

test('stale generated files and bug report examples block release', t => {
  for (const lock of [{ version: '0.4.9', packages: { '': { version } } }, { version, packages: { '': { version: '0.4.9' } } }]) {
    assert.throws(() => release(fixture(t, { 'package-lock.json': JSON.stringify(lock) }), tag), /package-lock/);
  }
  assert.throws(() => release(fixture(t, { [partial]: render('0.4.9') }), tag), /npm run version/);
  assert.throws(() => release(fixture(t, { '.github/ISSUE_TEMPLATE/bug-report.md': 'old' }), tag), /bug-report/);
});

test('the first dated entry and both comparison links must describe this version', t => {
  for (const invalid of [
    changelog.replace('## [0.4.10]', '## [0.4.11]'),
    changelog.replace('2026-12-15', 'TBD'),
    changelog.replace(/Hugo[^]*?(?=## \[0.4.9\])/, ''),
    changelog.replace('## [0.4.9]', '## [0.4.10]'),
    changelog.replace('v0.4.10...HEAD', 'v0.4.9...HEAD'),
    changelog.replace('v0.4.9...v0.4.10', 'v0.4.8...v0.4.10'),
  ]) {
    assert.throws(() => release(fixture(t, { 'CHANGELOG.md': invalid }), tag), /CHANGELOG.md/);
  }
});
