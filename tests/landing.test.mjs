import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { getHugo, root, toolEnv } from '../scripts/tools.mjs';
import { graph } from './json-ld.mjs';

const { binary } = await getHugo();
const temporary = mkdtempSync(path.join(os.tmpdir(), 'loveit-landing-'));
test.after(() => rmSync(temporary, { recursive: true, force: true }));

function build(files, params = {}) {
  const site = mkdtempSync(path.join(temporary, 'site-'));
  writeFileSync(path.join(site, 'hugo.json'), JSON.stringify({
    baseURL: 'https://example.org/blog/', title: 'Site', theme: path.basename(root), themesDir: path.dirname(root),
    outputs: { home: ['html', 'rss', 'json'], page: ['html', 'markdown'] },
    params: { author: { name: 'Me' }, search: { enable: true, type: 'fuse' }, ...params },
  }));
  for (const [file, text] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(site, file)), { recursive: true });
    writeFileSync(path.join(site, file), text);
  }
  const { status, stdout, stderr } = spawnSync(binary, ['--environment', 'production', '--noBuildLock'], { cwd: site, env: toolEnv, encoding: 'utf8' });
  const exists = file => existsSync(path.join(site, 'public', file));
  const read = file => readFileSync(path.join(site, 'public', file), 'utf8');
  return { status, output: `${stdout}\n${stderr}`, exists, read };
}

const landing = (title, rest = '', body = '') => `---\ntitle: ${title}\nlayout: landing\n${rest}\n---\n${body}`;
const hero = [
  'description: About <it>', 'hero:', '  title: Write *it*', '  description: Read **it**', '  image: https://example.org/hero.png', '  buttons:',
  '    - { text: "Read [1]", href: /docs/, icon: fas fa-rocket }', '    - { href: "https://example.com/", type: secondary }',
].join('\n');
const posts = { 'content/posts/one.md': '---\ntitle: One\n---\n', 'content/posts/two.md': '---\ntitle: Two\n---\n' };
const text = (html, name) => html.match(new RegExp(`<\\w+ class="${name}"[^>]*>(.*?)</(?:h1|p)>`, 's'))?.[1];

test('landing pages of every kind show the hero and the content, without lists', () => {
  const { status, output, exists, read } = build({
    ...posts,
    'content/_index.md': landing('Home', hero, 'Home text.\n'),
    'content/docs/_index.md': landing('Docs', hero, 'Docs text.\n'),
    'content/docs/page.md': '---\ntitle: Page\n---\n',
    'content/bare/_index.md': landing('Bare', 'hero: { title: Only a hero }'),
    'content/title.md': landing('Only a title', '', '![](https://example.org/a.png)\n'),
    'content/own.md': '---\ntitle: Own\nhero: /images/own.png\n---\n',
    'content/about.md': landing('About', hero, '## Part\n\nAbout text.\n'),
    'content/posts/launch.md': landing('Launch', hero, 'Launch text.\n'),
  }, { home: { posts: { paginate: 1 }, profile: { enable: true, title: 'Profile' } } });
  assert.equal(status, 0, output);
  for (const [file, body] of [['index.html', 'Home'], ['docs/index.html', 'Docs'], ['about/index.html', 'About'], ['posts/launch/index.html', 'Launch']]) {
    const html = read(file);
    const main = html.match(/<main.*<\/main>/s)[0];
    assert.equal(main.match(/<h1/g).length, 1, file);
    assert.equal(text(main, 'hero-title'), 'Write <em>it</em>', file);
    assert.equal(text(main, 'hero-description'), 'Read <strong>it</strong>', file);
    assert.match(main, /<img class="hero-image" src="https:\/\/example\.org\/hero\.png"[^>]* alt=""[^>]*fetchpriority="high"/, file);
    assert.match(main, /<a href="\/blog\/docs\/"[^>]*class="link-button link-button-primary"><svg.*?<span>Read &#91;1\]<\/span>/s, file);
    assert.match(main, /<a href="https:\/\/example\.com\/"[^>]*class="link-button link-button-secondary"><span>https:\/\/example\.com\/<\/span>/, file);
    assert.match(main, new RegExp(`<div class="content">.*${body} text\\.`, 's'), file);
    assert.doesNotMatch(main, /home-profile|class="post-meta"|\/posts\/one\/|\/docs\/page\//, file);
    const types = graph(html).map(node => node['@type']);
    assert.ok(types.includes('WebPage') && !types.includes('CollectionPage') && !types.includes('BlogPosting'), `${file}: ${types}`);
  }
  assert.equal(exists('page'), false);
  assert.match(read('index.xml'), /\/posts\/one\//);

  assert.match(read('about/index.md'), /^# About\n\n> About <it>\n\nURL: .*\n\nWrite \*it\*\n\nRead \*\*it\*\*\n\n\[Read \\\[1\\\]\]\(https:\/\/example\.org\/blog\/docs\/\) \[https:\/\/example\.com\/\]\(https:\/\/example\.com\/\)\n\n## Part/m);
  const intro = uri => JSON.parse(read('index.json')).find(record => record.uri === uri)?.content;
  assert.equal(intro('/blog/about/'), 'About <it> Write it Read it');
  assert.equal(intro('/blog/bare/'), 'Only a hero');
  assert.equal(intro('/blog/title/'), 'Only a title');
  // Other pages can have a "hero" for the templates of the site.
  assert.doesNotMatch(output, /"hero" in the front matter/);
});

test('params.home.template chooses the template of the home page', () => {
  const files = { ...posts, 'content/_index.md': '---\nhero:\n  title: Write *it*\n---\nHome text.\n' };
  const home = template => ({ home: { template, posts: { paginate: 1 }, profile: { enable: true, title: 'Profile' } } });
  const types = html => graph(html).map(node => node['@type']);

  const landingPage = build(files, home('landing'));
  assert.equal(landingPage.status, 0, landingPage.output);
  assert.equal(text(landingPage.read('index.html'), 'hero-title'), 'Write <em>it</em>');
  assert.doesNotMatch(landingPage.read('index.html'), /home-profile|\/posts\/one\//);
  assert.ok(!types(landingPage.read('index.html')).includes('CollectionPage'));
  assert.equal(landingPage.exists('page'), false);
  // The same page as with the layout
  const layout = build({ ...files, 'content/_index.md': files['content/_index.md'].replace('hero:', 'layout: landing\nhero:') }, home('profile'));
  assert.equal(layout.read('index.html'), landingPage.read('index.html'));

  // The head knows the pager and the icons of a template of the site.
  const own = build({ ...files, 'layouts/_partials/home/templates/mine.html': '{{ partial "home/hero.html" . }}<i class="fas fa-spinner fa-spin"></i>{{ partial "home/posts.html" . }}' }, home('mine'));
  assert.equal(own.status, 0, own.output);
  const second = own.read('page/2/index.html');
  assert.equal(text(second, 'hero-title'), 'Write <em>it</em>');
  assert.equal(new Set(second.match(/\/posts\/(?:one|two)\//g)).size, 1);
  assert.match(second, /<link rel="canonical" href="https:\/\/example\.org\/blog\/page\/2\/"/);
  assert.match(second, /<link[^>]*(?:fontawesome|all\.min\.css)/i);
  assert.ok(types(second).includes('CollectionPage'));

  const unknown = build(files, home('typo'));
  assert.notEqual(unknown.status, 0);
  assert.match(unknown.output, /Unknown params\.home\.template "typo"/);
});

test('a hero falls back to the texts of the page', () => {
  const { status, output, read } = build({
    'content/_index.md': '---\nlayout: landing\n---\n',
    'content/plain.md': landing('What *is* <new>', 'description: Not *Markdown*'),
    'content/bare.md': landing('Bare', 'description: Page description\nhero:\n  description: ""'),
  });
  assert.equal(status, 0, output);
  assert.equal(text(read('index.html'), 'hero-title'), 'Site');
  assert.equal(text(read('plain/index.html'), 'hero-title'), 'What *is* &lt;new&gt;');
  assert.equal(text(read('plain/index.html'), 'hero-description'), 'Not *Markdown*');
  assert.equal(text(read('bare/index.html'), 'hero-description'), undefined);
  assert.doesNotMatch(read('plain/index.html'), /hero-buttons|hero-image|class="content"/);
});

test('landing pages load Font Awesome only for what they show', () => {
  const { status, output, read } = build({
    'content/_index.md': landing('Home', 'hero:\n  title: Plain'),
    'content/spin.md': landing('Spin', 'hero:\n  buttons: [{ text: Go, href: /, icon: fas fa-spinner fa-spin }]'),
  }, { home: { profile: { enable: true, title: '<i class="fas fa-spinner fa-spin"></i>' } } });
  assert.equal(status, 0, output);
  const loads = file => /<link[^>]*(?:fontawesome|all\.min\.css)/i.test(read(file));
  assert.equal(loads('index.html'), false);
  assert.equal(loads('spin/index.html'), true);
});

test('mistakes in the hero name the file', () => {
  const button = build({ 'content/a.md': landing('A', 'hero:\n  buttons: [{ text: Go, link: /docs/ }]') });
  assert.notEqual(button.status, 0);
  assert.match(button.output, /The hero button needs a link: a\.md/);
  const value = build({ 'content/a.md': landing('A', 'hero: Title') });
  assert.equal(value.status, 0, value.output);
  assert.match(value.output, /"hero" in the front matter has fields.*a\.md/);
});
