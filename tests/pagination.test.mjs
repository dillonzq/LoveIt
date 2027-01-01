import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { node, page as pageNode } from './json-ld.mjs';
import { getHugo, root, toolEnv } from '../scripts/tools.mjs';

const { binary } = await getHugo();
const temporary = mkdtempSync(path.join(os.tmpdir(), 'loveit-pagination-'));
test.after(() => rmSync(temporary, { recursive: true, force: true }));

function build(config = {}, files = {}) {
  const site = mkdtempSync(path.join(temporary, 'site-'));
  writeFileSync(path.join(site, 'hugo.json'), JSON.stringify({
    baseURL: 'https://example.org/blog/',
    theme: path.basename(root),
    themesDir: path.dirname(root),
    languages: { en: { weight: 1 }, 'zh-cn': { weight: 2 } },
    pagination: { path: 'p', pagerSize: 10 },
    params: { home: { posts: { paginate: 2 } }, section: { paginate: 3 }, list: { paginate: 2 } },
    ...config,
  }));
  for (const [file, text] of Object.entries(files)) {
    const target = path.join(site, file);
    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(target, text);
  }
  const result = spawnSync(binary, ['--environment', 'production', '--panicOnWarning', '--noBuildLock'],
    { cwd: site, env: toolEnv, encoding: 'utf8' });
  assert.equal(result.status, 0, result.stdout + result.stderr);
  return file => {
    const target = path.join(site, 'public', file);
    return existsSync(target) ? readFileSync(target, 'utf8') : undefined;
  };
}

const posts = {};
for (const lang of ['en', 'zh-cn']) {
  for (let i = 1; i <= (lang === 'en' ? 6 : 3); i++) {
    const extra = i === 1 ? 'weight: 1\n' : i === 6 ? 'hiddenFromHomePage: true\n' : '';
    posts[`content/posts/post${i}.${lang}.md`] =
      `---\ntitle: Post ${i}\ndate: 202${i - 1}-01-01\ntags: [hugo]\ncategories: [news]\n${extra}---\n`;
  }
}

function checkHead(html, url, alternates = []) {
  const head = html.split('</head>')[0];
  assert.deepEqual([...head.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map(m => m[1]), [url]);
  assert.deepEqual([...head.matchAll(/<meta property="og:url" content="([^"]+)"/g)].map(m => m[1]), [url]);
  assert.deepEqual([...head.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)]
    .map(([, lang, href]) => [lang.toLowerCase(), href]).sort(), alternates, url);
}

test('each list page has its own URL and only the first pages link translations', () => {
  const read = build({}, posts);
  const base = 'https://example.org/blog/';
  for (const [list, en, zh] of [['', 3, 2], ['posts/', 2, 1], ['tags/hugo/', 3, 2], ['categories/news/', 3, 2]]) {
    const links = [['en', base + list], ['x-default', base + list], ['zh-cn', base + 'zh-cn/' + list]];
    for (const [prefix, count] of [['', en], ['zh-cn/', zh]]) {
      const first = prefix + list;
      checkHead(read(first + 'index.html'), base + first, links);
      for (let i = 2; i <= count; i++) {
        const page = first + `p/${i}/`;
        const html = read(page + 'index.html');
        checkHead(html, base + page);
        if (!list) {
          // The WebSite is the first page of the home page; this page of the list has its own URL.
          assert.equal(node(html, 'WebSite').url, base + first);
          assert.equal(pageNode(html).url, base + page);
        }
      }
      assert.equal(read(first + `p/${count + 1}/index.html`), undefined);
    }
  }
  // The oldest post is pinned and the newest is hidden only on the home page.
  const titles = file => [...read(file).matchAll(/<a [^>]*>Post (\d)<\/a>/g)].map(m => m[1]);
  assert.deepEqual(titles('index.html'), ['1', '5']);
  assert.deepEqual(titles('p/2/index.html'), ['4', '3']);
  assert.deepEqual(titles('p/3/index.html'), ['2']);
  assert.deepEqual(titles('posts/index.html'), ['6', '5', '4']);
  assert.deepEqual(titles('tags/hugo/p/2/index.html'), ['4', '3']);
  assert.match(read('posts/p/2/index.html'), /<h2 class="group-title">2022<\/h2>/);
  assert.doesNotMatch(read('en/sitemap.xml'), /\/p\/\d+\//);
});

test('paginated URLs use the host and base path of the current language', () => {
  const read = build({
    languages: { en: { baseURL: 'https://en.example.org/blog/' }, 'zh-cn': { baseURL: 'https://zh.example.org/site/' } },
  }, posts);
  checkHead(read('en/p/2/index.html'), 'https://en.example.org/blog/p/2/');
  checkHead(read('zh-cn/tags/hugo/p/2/index.html'), 'https://zh.example.org/site/tags/hugo/p/2/');
});

test('canonifyURLs keeps the base path on later pages', () => {
  const read = build({ canonifyURLs: true }, posts);
  checkHead(read('p/2/index.html'), 'https://example.org/blog/p/2/');
  checkHead(read('zh-cn/tags/hugo/p/2/index.html'), 'https://example.org/blog/zh-cn/tags/hugo/p/2/');
});

test('the pager URL includes the escaped base path exactly once', () => {
  const base = 'https://example.org/博客/Blog (v2)/';
  const escaped = 'https://example.org/%E5%8D%9A%E5%AE%A2/Blog%20%28v2%29/';
  for (const baseURL of [base, escaped]) {
    const read = build({ baseURL }, posts);
    checkHead(read('p/2/index.html'), escaped + 'p/2/');
    checkHead(read('zh-cn/tags/hugo/p/2/index.html'), escaped + 'zh-cn/tags/hugo/p/2/');
  }
});

test('empty lists and a disabled home list do not start pagination', () => {
  const read = build({ languages: { en: {} }, params: { home: { posts: { enable: false, paginate: 1 } } } }, {
    ...posts, 'content/empty/_index.md': '---\ntitle: Empty\n---\n',
  });
  for (const prefix of ['', 'empty/']) {
    checkHead(read(prefix + 'index.html'), 'https://example.org/blog/' + prefix);
    assert.equal(read(prefix + 'p/1/index.html'), undefined);
    assert.equal(read(prefix + 'p/2/index.html'), undefined);
  }
});

test('an enabled home list keeps its page-one redirect when all posts are hidden', () => {
  const read = build({ params: { page: { hiddenFromHomePage: true } } }, posts);
  assert.doesNotMatch(read('index.html'), /class="single summary"/);
  assert.match(read('p/1/index.html'), /rel="canonical" href="https:\/\/example\.org\/blog\/"/);
  assert.equal(read('p/2/index.html'), undefined);
});

test('a home page that asks for its pager keeps the posts of the home list', () => {
  const read = build({ params: { home: { posts: { paginate: 1 } }, page: { hiddenFromHomePage: true } } }, {
    ...posts,
    'content/posts/shown.md': '---\ntitle: Shown\nhiddenFromHomePage: false\n---\n',
    'content/_index.md': '---\n---\n{{< total >}}\n',
    'layouts/_shortcodes/total.html': 'Total {{ .Page.Paginator.TotalNumberOfElements }}',
  });
  assert.match(read('index.html'), /Total 1\b/);
});

test('a site layout can paginate a different collection in its content block', () => {
  const read = build({}, {
    ...posts,
    'layouts/home.html': '{{ define "content" }}{{ range (.Paginate .Site.RegularPages 1).Pages }}<b>{{ .Title }}</b>{{ end }}{{ end }}',
  });
  assert.match(read('p/6/index.html'), /<b>Post 2<\/b>/);
  const base = 'https://example.org/blog/';
  checkHead(read('index.html'), base, [['en', base], ['x-default', base], ['zh-cn', base + 'zh-cn/']]);
});

test('a rebuild ignores pager state left by an interrupted render', () => {
  const init = readFileSync(path.join(root, 'layouts/_partials/init.html'), 'utf8');
  const read = build({}, {
    ...posts,
    // Simulate a render that failed before the base template could clean up.
    'layouts/_partials/init.html': init + `{{ .Scratch.Set "loveit.pager" (dict "PageNumber" 2 "URL" "/blog/p/2/") }}
      {{ .Scratch.Set "loveit.pagerURL" "https://example.org/blog/p/2/" }}`,
  });
  const base = 'https://example.org/blog/';
  for (const list of ['', 'tags/']) {
    checkHead(read(list + 'index.html'), base + list,
      [['en', base + list], ['x-default', base + list], ['zh-cn', base + 'zh-cn/' + list]]);
  }
});

test('a layout for a second HTML output does not inherit the last pager of the first output', () => {
  const read = build({ outputs: { home: ['html', 'amp'], section: ['html', 'amp'] } }, {
    ...posts,
    'layouts/home.amp.html': '{{ define "content" }}AMP home{{ end }}',
    'layouts/section.amp.html': '{{ define "content" }}AMP section{{ end }}',
  });
  const base = 'https://example.org/blog/';
  for (const list of ['', 'posts/']) {
    checkHead(read(list + 'p/2/index.html'), base + list + 'p/2/');
    const amp = 'amp/' + list;
    checkHead(read(amp + 'index.html'), base + amp,
      [['en', base + amp], ['x-default', base + amp], ['zh-cn', base + 'zh-cn/' + amp]]);
  }
});

test('a separate base template for AMP can start its own pagination', () => {
  const read = build({ outputs: { home: ['html', 'amp'] } }, {
    ...posts,
    'layouts/baseof.amp.html': '{{ partial "init.html" . }}<head>{{ partial "head/meta.html" . }}{{ partial "head/link.html" . }}</head>{{ block "content" . }}{{ end }}',
  });
  const base = 'https://example.org/blog/amp/';
  checkHead(read('amp/index.html'), base,
    [['en', base], ['x-default', base], ['zh-cn', 'https://example.org/blog/zh-cn/amp/']]);
  assert.match(read('amp/index.html'), />Post 1<\/a>/);
  assert.match(read('amp/p/3/index.html'), />Post 2<\/a>/);
});

test('a site base template without a paginate block still renders the theme lists', () => {
  const read = build({}, {
    ...posts,
    'layouts/baseof.html': '{{ partial "init.html" . }}<main>{{ block "content" . }}{{ end }}</main>',
  });
  assert.match(read('p/3/index.html'), />Post 2<\/a>/);
  assert.match(read('posts/p/2/index.html'), /<h2 class="group-title">2022<\/h2>/);
  assert.match(read('tags/hugo/p/3/index.html'), />Post 1<\/a>/);
});

test('a layout for one section or taxonomy does not change the lists of the others', () => {
  const layout = (file, option) => readFileSync(path.join(root, 'layouts', file), 'utf8').replace(option, '1');
  const read = build({}, {
    ...posts,
    'content/news/a.en.md': '---\ntitle: A\n---\n',
    'content/news/b.en.md': '---\ntitle: B\n---\n',
    'layouts/posts/section.html': layout('section.html', '.Site.Params.section.paginate'),
    'layouts/tags/term.html': layout('term.html', '$.Site.Params.list.paginate'),
  });
  assert.ok(read('posts/p/6/index.html'));
  assert.equal(read('news/p/2/index.html'), undefined);
  assert.ok(read('tags/hugo/p/6/index.html'));
  assert.equal(read('categories/news/p/4/index.html'), undefined);
});

test('a home layout of the site can use the pager of the home list', () => {
  const read = build({}, {
    ...posts,
    'layouts/home.html': `{{ define "paginate" }}{{ .Scratch.Set "loveit.pager" (partial "function/home-pager.html" .) }}{{ end }}
      {{ define "content" }}{{ with .Scratch.Get "loveit.pager" }}{{ range .Pages }}<b>{{ .Title }}</b>{{ end }}{{ end }}{{ end }}`,
  });
  checkHead(read('p/2/index.html'), 'https://example.org/blog/p/2/');
  assert.match(read('p/2/index.html'), /<b>Post 3<\/b>/);
  assert.equal(read('p/4/index.html'), undefined);
});
