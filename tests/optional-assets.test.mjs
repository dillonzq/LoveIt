import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { getHugo, root, toolEnv } from '../scripts/tools.mjs';

const image = path.join(root, 'exampleSite/assets/images/lighthouse-small.jpg');

// Each post: its content. Only an image with a title (Markdown) or a caption (shortcode)
// links to the gallery.
const posts = {
  captioned: '![Lighthouse](lighthouse.jpg "The lighthouse")',
  shortcode: '{{< image src="lighthouse.jpg" caption="The lighthouse" >}}',
  plain: '![Lighthouse](lighthouse.jpg)',
  unlinked: '{{< image src="lighthouse.jpg" caption="The lighthouse" linked=false >}}',
  text: 'Text only.',
};

function build(binary, site, config = []) {
  for (const [name, content] of Object.entries(posts)) {
    const directory = path.join(site, 'content/posts', name);
    mkdirSync(directory, { recursive: true });
    copyFileSync(image, path.join(directory, 'lighthouse.jpg'));
    writeFileSync(path.join(directory, 'index.md'), `---\ntitle: ${name}\ndate: 2025-01-01\n---\n\n${content}\n`);
  }
  writeFileSync(path.join(site, 'hugo.toml'), [
    'baseURL = "https://example.org/blog/"',
    `theme = ${JSON.stringify(path.basename(root))}`,
    `themesDir = ${JSON.stringify(path.dirname(root))}`,
    '[params]',
    ...config,
    '[params.page]',
    'lightgallery = true',
    '[params.page.share]',
    'enable = true',
    'X = true',
  ].join('\n'));
  return spawnSync(binary, ['--source', site, '--environment', 'production', '--noBuildLock'], { cwd: site, env: toolEnv, encoding: 'utf8' });
}

const read = (site, page) => readFileSync(path.join(site, 'public', page, 'index.html'), 'utf8');
const themeScript = html => html.match(/<script src="([^"]*\/js\/theme\.[^"]*)"[^>]*>/);

test('lightGallery and Sharer.js load only on the pages that use them', async t => {
  const { binary } = await getHugo();
  const site = mkdtempSync(path.join(os.tmpdir(), 'loveit-optional-'));
  t.after(() => rmSync(site, { recursive: true, force: true }));
  const result = build(binary, site);
  assert.equal(result.status, 0, result.stderr);

  for (const name of Object.keys(posts)) {
    const html = read(site, `posts/${name}`);
    const gallery = ['captioned', 'shortcode'].includes(name);
    assert.equal(html.includes('class="lightgallery"'), gallery, `${name}: gallery link`);
    assert.equal(html.includes('lightgallery.min.js'), gallery, `${name}: lightGallery script`);
    assert.equal(html.includes('lightgallery-bundle.min.css'), gallery, `${name}: lightGallery style`);
    assert.equal(/"lightgallery":true/.test(html), gallery, `${name}: lightGallery config`);
    // The module of the gallery feature downloads beside the theme script on these pages only.
    assert.equal(/<link rel="modulepreload" href="[^"]*\/js\/features\/gallery\.js">/.test(html), gallery, `${name}: gallery module preload`);
    // Every post has share buttons.
    assert.match(html, /data-sharer="x"/, `${name}: share buttons`);
    assert.match(html, /sharer\.min\.js/, `${name}: Sharer.js`);
  }
  // The home page shows the summaries with their gallery links, but the gallery binds to the
  // content of a page only (#content): neither lightGallery nor its module, and no share buttons.
  const home = read(site, '');
  assert.match(home, /class="lightgallery"/);
  assert.doesNotMatch(home, /lightgallery\.min\.js|lightgallery-bundle|"lightgallery":true|features\/gallery|sharer\.min\.js/);
  // The list of the section shows no content: neither, although the site enables both.
  assert.doesNotMatch(read(site, 'posts'), /lightgallery|sharer\.min\.js|modulepreload/);
});

test('the theme script imports the module of an optional feature only by its URL', async t => {
  const { binary } = await getHugo();
  for (const [label, config, name] of [
    ['without fingerprint', [], /^gallery\.js$/],
    ['with fingerprint', ['fingerprint = "sha384"'], /^gallery\.[0-9a-f]{32}\.js$/],
  ]) {
    const site = mkdtempSync(path.join(os.tmpdir(), 'loveit-modules-'));
    t.after(() => rmSync(site, { recursive: true, force: true }));
    const result = build(binary, site, config);
    assert.equal(result.status, 0, result.stderr);
    const html = read(site, 'posts/captioned');
    const [, src] = themeScript(html) ?? [];
    assert.ok(src, `${label}: theme script`);
    const theme = readFileSync(path.join(site, 'public', new URL(src, 'https://example.org/').pathname.replace(/^\/blog\//, '')), 'utf8');
    // The core holds no code of the optional features, only the URLs of their modules.
    assert.doesNotMatch(theme, /lightGallery\(|cookieconsent\.initialise|renderMathInElement/, label);
    const modules = path.join(site, 'public/js/features');
    const gallery = readdirSync(modules).find(file => file.startsWith('gallery.'));
    assert.match(gallery ?? '', name, label);
    assert.ok(theme.includes(`"/blog/js/features/${gallery}"`), `${label}: URL of the gallery module`);
    assert.match(readFileSync(path.join(modules, gallery), 'utf8'), /lightGallery\(/, label);
    assert.ok(existsSync(path.join(modules, 'comment')), `${label}: comment modules`);
    // The core features are part of the theme script, not modules of their own.
    for (const core of ['search', 'code', 'toc']) {
      assert.ok(!readdirSync(modules).some(file => file.startsWith(`${core}.`)), `${label}: ${core}`);
    }
    // The preload names the same file as the URL in the theme script.
    assert.ok(html.includes(`<link rel="modulepreload" href="/blog/js/features/${gallery}">`), `${label}: gallery module preload`);
    if (config.length) assert.match(html, /<script src="[^"]*\/js\/theme\.[0-9a-f]{96}\.js" type="module" integrity="sha384-/, label);
  }
});

test('a theme script built by an older assets.html names the missing module URLs', async t => {
  const { binary } = await getHugo();
  const site = mkdtempSync(path.join(os.tmpdir(), 'loveit-old-assets-'));
  t.after(() => rmSync(site, { recursive: true, force: true }));
  // A site's own copy of assets.html from before the optional modules passes no LOVEIT_MODULES.
  const assets = readFileSync(path.join(root, 'layouts/_partials/assets.html'), 'utf8');
  assert.match(assets, / "Defines" \$defines/);
  mkdirSync(path.join(site, 'layouts/_partials'), { recursive: true });
  writeFileSync(path.join(site, 'layouts/_partials/assets.html'), assets.replace(/ "Defines" \$defines/, ''));
  const result = build(binary, site);
  assert.equal(result.status, 0, result.stderr);
  const [, src] = themeScript(read(site, 'posts/captioned')) ?? [];
  assert.ok(src, 'theme script');
  const theme = readFileSync(path.join(site, 'public', new URL(src, 'https://example.org/').pathname.replace(/^\/blog\//, '')), 'utf8');
  // Every optional feature loads through the one import() that checks the define.
  const source = readFileSync(path.join(root, 'assets/js/theme.js'), 'utf8');
  assert.equal(source.match(/\bimport\(/g)?.length, 1, 'one import() in assets/js/theme.js');
  assert.equal(source.match(/LOVEIT_MODULES\[/g)?.length, 1, 'one LOVEIT_MODULES lookup in assets/js/theme.js');
  // An optional feature then fails with an error that says what to update, instead of a ReferenceError.
  assert.match(theme, /typeof LOVEIT_MODULES/);
  assert.match(theme, /update the site's own layouts\/_partials\/assets\.html from the theme/);
});
