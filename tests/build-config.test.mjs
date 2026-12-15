import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { exampleSiteOverlays, pagefindSearches, takeOption } from '../scripts/tools.mjs';

test('the example site switches language and image settings at separate Hugo versions', () => {
  const overlays = version => exampleSiteOverlays(`hugo v${version}+extended`).map(file => path.basename(file));
  assert.deepEqual(overlays('0.157.0'), ['config-legacy.toml', 'config-imaging-legacy.toml']);
  assert.deepEqual(overlays('0.158.0'), ['config-imaging-legacy.toml']);
  assert.deepEqual(overlays('0.162.1'), ['config-imaging-legacy.toml']);
  assert.deepEqual(overlays('0.163.0'), []);
  assert.deepEqual(overlays('1.0.0'), []);
});

test('Netlify builds master like production, hidden from search engines, and other previews in staging', () => {
  const netlify = readFileSync(new URL('../netlify.toml', import.meta.url), 'utf8');
  const { scripts } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  const commands = Object.fromEntries([...netlify.matchAll(/\[context\.([\w-]+)\]\s+command\s*=\s*"([^"]+)"/g)]
    .map(([, context, command]) => [context, command]));

  assert.equal(commands.production, 'npm run build -- --baseURL ${URL}');
  assert.equal(commands['deploy-preview'], 'npm run build:preview -- --baseURL ${DEPLOY_PRIME_URL} --buildDrafts');
  assert.equal(commands.master, 'npm run build -- --baseURL ${DEPLOY_PRIME_URL}');
  assert.match(netlify, /\[context\.master\.environment\]\s+HUGO_PARAMS_PAGE_HIDDENFROMSEARCHENGINES = "true"/);
  assert.equal(commands['branch-deploy'], 'npm run build:preview -- --baseURL ${DEPLOY_PRIME_URL}');
  assert.match(scripts.build, /--environment production\b/);
  assert.match(scripts.build, /--panicOnWarning\b/);
  assert.match(scripts['build:preview'], /--environment staging\b/);
  // The theme warns about disabled production features outside production.
  assert.doesNotMatch(scripts['build:preview'], /--panicOnWarning|--buildDrafts/);
});

test('a language may select Pagefind while inheriting enabled and bundle path', () => {
  const searches = pagefindSearches({
    params: { search: { enable: true, type: 'fuse', pagefind: { basepath: '/search-index/' } } },
    languages: { en: {}, 'zh-cn': { params: { search: { type: 'pagefind' } } } },
  });
  assert.equal(searches.length, 1);
  assert.equal(searches[0].pagefind.basepath, '/search-index/');
});

test('language overrides can disable a global Pagefind engine', () => {
  assert.deepEqual(pagefindSearches({
    params: { search: { enable: true, type: 'pagefind' } },
    languages: { en: { params: { search: { type: 'fuse' } } }, fr: { params: { search: { enable: false } } } },
  }), []);
});

test('single-language builds use the root search configuration', () => {
  assert.equal(pagefindSearches({ params: { search: { enable: true, type: 'pagefind' } } }).length, 1);
});

test('wrapper options accept Hugo long and short spellings', () => {
  const args = ['-d', 'out', '--environment=production', '-b=http://x/?a=b', '--minify'];
  assert.equal(takeOption(args, '--destination', '-d'), 'out');
  assert.equal(takeOption(args, '--environment', '-e'), 'production');
  assert.equal(takeOption(args, '--baseURL', '-b'), 'http://x/?a=b');
  assert.equal(takeOption(args, '--source', '-s'), undefined);
  assert.deepEqual(args, ['--minify']);
});
