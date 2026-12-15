import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chmodSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { get } from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { brotliDecompressSync, gunzipSync } from 'node:zlib';
import { parseHugoTotal, renderMarkdown, renderPagesIndex, renderPagesIndexes, selectRepresentativeRun, summarizeAxe, summarizeLighthouse } from '../scripts/metrics-report.mjs';
import { serve } from '../scripts/serve.mjs';

test('reads the build time Hugo reports', () => {
  assert.equal(parseHugoTotal('Pages │ 57\n\nTotal in 984 ms\n'), 984);
  assert.equal(parseHugoTotal('Total in 1.25 s'), 1250);
  assert.equal(parseHugoTotal('Error: build failed'), null);
});

test('summarizes Lighthouse scores, timings and transferred bytes', () => {
  const lhr = {
    finalDisplayedUrl: 'http://127.0.0.1/',
    categories: { performance: { score: 0.8 }, accessibility: { score: 0.92 }, 'best-practices': { score: 1 }, seo: { score: null } },
    audits: {
      'speed-index': { numericValue: 1234.5 },
      'first-contentful-paint': { numericValue: 750.4 },
      'largest-contentful-paint': { numericValue: 4780 },
      'cumulative-layout-shift': { numericValue: 0.11 },
      'network-requests': {
        details: {
          items: [
            { url: 'http://127.0.0.1/', resourceType: 'Document', transferSize: 5000 },
            { url: 'http://127.0.0.1/js/theme.min.js', resourceType: 'Script', transferSize: 30000 },
            { url: 'https://cdn.example/all.min.css', resourceType: 'Stylesheet', transferSize: 20000 },
            { url: 'https://cdn.example/fa.woff2', resourceType: 'Font', transferSize: 100000 },
            { url: 'http://127.0.0.1/index.json', resourceType: 'Fetch', transferSize: 700 },
            { url: 'data:image/svg+xml,...', resourceType: 'Image', transferSize: 0 },
          ],
        },
      },
    },
  };
  const summary = summarizeLighthouse(lhr);
  assert.deepEqual(summary.scores, { performance: 80, accessibility: 92, 'best-practices': 100, seo: null });
  assert.deepEqual(summary.metrics, { fcp: 750.4, lcp: 4780, tbt: null, cls: 0.11, si: 1234.5 });
  assert.equal(summary.agentic, null);
  assert.deepEqual(summary.transfer, { script: 30000, stylesheet: 20000, font: 100000, image: 0, document: 5000, other: 700, total: 155700 });
  assert.equal(summary.requests, 5);
});

test('counts the Agentic Browsing checks that apply, like the Lighthouse report', () => {
  const agentic = (audits, auditRefs = Object.keys(audits).map(id => ({ id, weight: 1 }))) => (
    summarizeLighthouse({ categories: { 'agentic-browsing': { score: 1, auditRefs } }, audits }).agentic
  );
  assert.deepEqual(agentic({
    'agent-accessibility-tree': { scoreDisplayMode: 'binary', score: 1 },
    'cumulative-layout-shift': { scoreDisplayMode: 'numeric', score: 0.89 },
    'llms-txt': { scoreDisplayMode: 'error', score: null },
    'webmcp-form-coverage': { scoreDisplayMode: 'notApplicable', score: null },
    'webmcp-registered-tools': { scoreDisplayMode: 'informative', score: null },
  }), { passed: 1, total: 3 });
  // Nothing applies, or an audit the category lists is missing: not "0/0".
  assert.equal(agentic({ 'ard-schema': { scoreDisplayMode: 'notApplicable', score: null } }), null);
  assert.equal(agentic({}, [{ id: 'llms-txt', weight: 1 }]), null);
});

test('counts axe violations by impact', () => {
  const summary = summarizeAxe({
    url: 'http://127.0.0.1/',
    violations: [
      { id: 'color-contrast', impact: 'serious', nodes: [{}, {}, {}] },
      { id: 'link-name', impact: 'serious', nodes: [{}] },
      { id: 'aria-required-attr', impact: 'critical', nodes: [{}] },
    ],
  });
  assert.deepEqual(summary.counts.serious, { rules: 2, nodes: 4 });
  assert.deepEqual(summary.counts.critical, { rules: 1, nodes: 1 });
  assert.deepEqual(summary.counts.minor, { rules: 0, nodes: 0 });
  assert.deepEqual(summary.rules, ['color-contrast (serious)', 'link-name (serious)', 'aria-required-attr (critical)']);
});

test('renders every section of the summary', () => {
  const markdown = renderMarkdown({
    lighthouseRuns: 3,
    lighthouse: [{ name: 'home', requests: 2, scores: { performance: 80, accessibility: 92, 'best-practices': 100, seo: null }, agentic: { passed: 2, total: 3 }, metrics: { fcp: 750, lcp: 4780, tbt: null, cls: 0.11, si: 1234.5 }, transfer: { script: 2048, stylesheet: 1024, font: 0, total: 3072 } }],
    lighthouseDesktop: [{ name: 'home', requests: 2, scores: { performance: 45, accessibility: 92, 'best-practices': 100, seo: null }, metrics: { fcp: 200, lcp: 300, tbt: 0, cls: 0 }, transfer: { script: 2048, stylesheet: 1024, font: 0, total: 3072 } }],
    axe: [{ name: '404', counts: summarizeAxe({ violations: [] }).counts, rules: [] }],
    build: { hugo: 'v0.170.1', cold: 933, warm: 476 },
    repository: { assetsLib: { bytes: 3 * 1024 * 1024, files: 10 } },
  });
  assert.match(markdown, /\| `home` \| 🟠 80 \| 🟢 92 \| 🟢 100 \| – \| 🟠 2\/3 \| 750 ms \| 4780 ms \| – \| 0\.110 \| 1235 ms \|\n/);
  assert.match(markdown, /### Lighthouse \(desktop, representative of 3 runs\)\n\n.*\n.*\n\| `home` \| 🔴 45 \| 🟢 92 \| 🟢 100 \| – \| – \| 200 ms \| 300 ms \| 0 ms \| 0\.000 \| – \|\n/);
  assert.match(markdown, /### Transfer sizes \(Lighthouse, mobile\)\n\n.*\n.*\n\| `home` \| 2\.0 KiB \| 1\.0 KiB \| 0\.0 KiB \| 3\.0 KiB \| 2 \|/);
  assert.match(markdown, /\| `404` \| 0 \/ 0 \| 0 \/ 0 \| 0 \/ 0 \| 0 \/ 0 \| – \|/);
  assert.match(markdown, /Cold build: 933 ms/);
  assert.match(markdown, /`assets\/lib`: 3\.0 MiB in 10 files/);
});

test('selectRepresentativeRun picks the median performance score run and reports full spread', () => {
  // Reproduces the CI outlier case where 1 of 3 runs had a TBT spike (93)
  // while the other 2 scored 100; the outlier must never be chosen.
  const runs = [
    { id: 'a', scores: { performance: 100 }, metrics: { fcp: 740, lcp: 1050, tbt: 0, cls: 0.01 } },
    { id: 'outlier', scores: { performance: 93 }, metrics: { fcp: 755, lcp: 1060, tbt: 305, cls: 0.01 } },
    { id: 'b', scores: { performance: 100 }, metrics: { fcp: 770, lcp: 1080, tbt: 0, cls: 0.02 } },
  ];
  const { selected, spread } = selectRepresentativeRun(runs);
  assert.notEqual(selected.id, 'outlier');
  assert.equal(selected.scores.performance, 100);
  assert.deepEqual(spread.performance, { min: 93, median: 100, max: 100 });
  assert.deepEqual(spread.tbt, { min: 0, median: 0, max: 305 });

  // Among 7 runs, picks the median performance run closest to median timings.
  const seven = [
    { id: 1, scores: { performance: 96 }, metrics: { fcp: 920, lcp: 2700, tbt: 45, cls: 0 } },
    { id: 2, scores: { performance: 97 }, metrics: { fcp: 890, lcp: 2600, tbt: 20, cls: 0 } },
    { id: 3, scores: { performance: 97 }, metrics: { fcp: 900, lcp: 2630, tbt: 27, cls: 0 } },
    { id: 4, scores: { performance: 97 }, metrics: { fcp: 902, lcp: 2632, tbt: 28, cls: 0 } },
    { id: 5, scores: { performance: 97 }, metrics: { fcp: 910, lcp: 2660, tbt: 34, cls: 0 } },
    { id: 6, scores: { performance: 97 }, metrics: { fcp: 915, lcp: 2670, tbt: 36, cls: 0 } },
    { id: 7, scores: { performance: 98 }, metrics: { fcp: 880, lcp: 2450, tbt: 15, cls: 0 } },
  ];
  const picked = selectRepresentativeRun(seven);
  assert.equal(picked.selected.id, 4);
  assert.deepEqual(picked.spread.performance, { min: 96, median: 97, max: 98 });
  assert.deepEqual(picked.spread.lcp, { min: 2450, median: 2632, max: 2700 });
  assert.equal(picked.spread.fcp.min, 880);

  // Tiny TBT jitter (0–4 ms) must not outweigh a large LCP outlier (+440 ms).
  const lcpOutlier = [
    { id: 'lcp-outlier', scores: { performance: 100 }, metrics: { fcp: 750, lcp: 1500, tbt: 2, cls: 0 } },
    { id: 'median-lcp', scores: { performance: 100 }, metrics: { fcp: 750, lcp: 1060, tbt: 0, cls: 0 } },
    { id: 'near-median', scores: { performance: 100 }, metrics: { fcp: 750, lcp: 1050, tbt: 4, cls: 0 } },
  ];
  assert.equal(selectRepresentativeRun(lcpOutlier).selected.id, 'median-lcp');
  assert.throws(() => selectRepresentativeRun([]), /No Lighthouse runs/);
});

test('renders spread lines safely and generates the static Pages index', () => {
  const summary = {
    lighthouseRuns: 7,
    build: { hugo: 'v0.171.0 extended', cold: 900, warm: 450 },
    lighthouse: [{
      name: 'home',
      requests: 20,
      scores: { performance: 100, accessibility: 100, 'best-practices': 100, seo: 100 },
      metrics: { fcp: 750, lcp: 1060, tbt: 0, cls: 0.02 },
      transfer: { script: 1024, stylesheet: 1024, font: 0, image: 0, document: 1024, other: 0, total: 3072 },
      spread: {
        performance: { min: 100, median: 100, max: 100 },
        lcp: { min: 1040, median: 1060, max: 1090 },
        tbt: { min: 0, median: 0, max: 0 },
      },
    }],
    lighthouseDesktop: [{
      name: 'home',
      requests: 20,
      scores: { performance: 100, accessibility: 100, 'best-practices': 100, seo: 100 },
      metrics: { fcp: 210, lcp: 390, tbt: 0, cls: Number.NaN },
      transfer: { script: 1024, stylesheet: 1024, font: 0, image: 0, document: 1024, other: 0, total: 3072 },
      spread: {
        performance: { min: 'bad', max: 'bad' },
      },
    }],
    axe: [],
  };
  const markdown = renderMarkdown(summary);
  assert.match(markdown, /Spread across 7 runs: `home` Perf 100–100, LCP 1040–1090 ms, TBT 0–0 ms\./);
  assert.doesNotMatch(markdown, /bad/);
  assert.doesNotMatch(markdown, /NaN/);

  const html = renderPagesIndex(summary, {
    repository: 'dillonzq/LoveIt',
    sha: '03bbffaa1234567890abcdef1234567890abcdef',
    runId: '48931722007',
    generatedAt: '2026-12-13 19:25 UTC',
    logo: '<svg xmlns="http://www.w3.org/2000/svg"/>',
  });
  assert.match(html, /href="lighthouse\/home-mobile\.html"/);
  assert.match(html, /href="lighthouse\/home-desktop\.html"/);
  assert.match(html, /href="lighthouse\/summary\.json"/);
  assert.match(html, /Performance scored 100 in all 7 runs/);
  assert.match(html, /1060 ms.*1040–1090 ms/);
  assert.match(html, /<link rel="icon" type="image\/svg\+xml" href="data:image\/svg\+xml;base64,[\w+/=]+">/);
  assert.doesNotMatch(html, /bad/);
  assert.match(html, /commit\/03bbffaa1234567890abcdef1234567890abcdef/);
  assert.match(html, /actions\/runs\/48931722007/);
  assert.match(html, /Updated 2026-12-13 19:25 UTC/);
  assert.doesNotMatch(html, /latest <code>master<\/code>/);
  assert.doesNotMatch(html, /NaN/);
});

test('the Pages index shows the Agentic Browsing checks and the Lighthouse version', () => {
  const html = renderPagesIndex({
    lighthouseRuns: 7,
    lighthouseVersion: '13.8.0',
    lighthouse: [{ name: 'home', agentic: { passed: 2, total: 3 }, metrics: { si: 3400 } }, { name: 'post', agentic: null }],
  });
  assert.match(html, /Lighthouse <code>13\.8\.0<\/code>/);
  assert.match(html, /<dt>Agentic browsing<\/dt><dd class="avg"><svg.*stroke-dasharray="67 100".*<\/svg>2\/3<\/dd>/);
  assert.match(html, /<dt>Agentic browsing<\/dt><dd>–<\/dd>/);
  assert.match(html, /Speed Index.*class="num avg">3400 ms/);
  assert.doesNotMatch(html, /id="history"|history\.json|undefined|NaN/);
});

test('the Pages index draws the history of earlier commits', () => {
  const entry = (index, { lcp = 1000, version = null, pages = ['home', 'post'] } = {}) => ({
    runId: index,
    commit: String(index).padStart(40, '0'),
    date: `2026-12-${String(index % 28 + 1).padStart(2, '0')}T10:00:00Z`,
    lighthouseVersion: version,
    lighthouse: pages.map(name => ({ name, scores: { performance: 97 }, metrics: { lcp, tbt: 0 }, transfer: { total: 102400 } })),
    lighthouseDesktop: [],
  });
  const render = history => renderPagesIndex({ lighthouseRuns: 7, lighthouse: [] }, { history });

  const html = render([entry(1), entry(2, { lcp: null }), entry(3, { version: '13.8.0' }), entry(4, { lcp: 2600, version: '13.8.0', pages: ['home', '<b>'] })]);
  assert.match(html, /<h2 id="history">History<\/h2>/);
  assert.match(html, /last 4 measured commits/);
  assert.match(html, /href="lighthouse\/history\.json"/);
  // The line breaks where a value is missing, and 2600 ms is drawn on a 0–3000 ms axis.
  assert.match(html, /<path class="s0" d="M12\.5 66\.67M62\.5 66\.67L87\.5 13\.33"\/>/);
  assert.match(html, /good up to 2500 ms/);
  // One marker per chart, between the last commit without a version and the first with one.
  assert.equal(html.match(/class="upgrade" d="M50 0V100"/g).length, 4);
  assert.match(html, /Vertical lines mark Lighthouse upgrades/);
  assert.match(html, new RegExp(`href="https://github\\.com/dillonzq/LoveIt/commit/${'4'.padStart(40, '0')}" tabindex="-1" data-tip="2026-12-05  0000000&#10;home 2600 ms`));
  assert.match(html, /<th scope="row"><a href="[^"]+"><code>0000000<\/code><\/a><\/th><td>13\.8\.0<\/td><td class="num">97<\/td><td class="num">2600 ms<\/td><td class="num">0 ms<\/td><td class="num">100 KiB<\/td>/);
  assert.doesNotMatch(html, /<b>(?!\d)|NaN|undefined/);

  // Only the latest 60 commits are drawn, and a single one is no history.
  const long = render(Array.from({ length: 75 }, (_, index) => entry(index + 1)));
  assert.match(long, /last 60 measured commits/);
  assert.doesNotMatch(long, new RegExp(`commit/${'15'.padStart(40, '0')}"`));
  assert.match(long, new RegExp(`commit/${'16'.padStart(40, '0')}"`));
  assert.doesNotMatch(long, /Lighthouse upgrade/);
  assert.doesNotMatch(render([entry(1)]), /id="history"/);
});

test('the Pages index has a Simplified Chinese version under zh-cn/, like the example site', () => {
  const summary = {
    lighthouseRuns: 7,
    lighthouseVersion: '13.8.0',
    build: { hugo: 'v0.171.0 extended' },
    lighthouse: [{
      name: 'home',
      url: 'http://127.0.0.1:48138/',
      scores: { performance: 100, accessibility: 100, 'best-practices': 100, seo: 100 },
      agentic: { passed: 3, total: 3 },
      metrics: { fcp: 750, lcp: 1060, tbt: 0, cls: 0.02, si: 800 },
      spread: { performance: { min: 98, max: 100 }, lcp: { min: 1040, max: 1090 } },
    }],
    lighthouseDesktop: [{ name: 'home', scores: {}, agentic: null, metrics: { fcp: 2000 } }],
  };
  const entry = (index, version) => ({
    runId: index,
    commit: String(index).padStart(40, '0'),
    date: `2026-12-0${index}T10:00:00Z`,
    lighthouseVersion: version,
    lighthouse: [{ name: 'home', scores: { performance: 99 }, metrics: { lcp: index * 1300, tbt: 0 }, transfer: { total: 102400 } }],
    lighthouseDesktop: [],
  });
  const options = {
    sha: '03bbffaa1234567890abcdef1234567890abcdef',
    runId: '48931722007',
    generatedAt: '2026-12-13 19:25 UTC',
    logo: '<svg xmlns="http://www.w3.org/2000/svg"/>',
    history: [entry(1, '13.6.0'), entry(2, '13.8.0')],
  };
  const indexes = renderPagesIndexes(summary, options);
  assert.deepEqual(Object.keys(indexes), ['index.html', 'zh-cn/index.html']);
  assert.equal(indexes['index.html'], renderPagesIndex(summary, options));
  const { 'index.html': english, 'zh-cn/index.html': chinese } = indexes;

  // Each page lists both languages, each by its own name, with its own selected.
  assert.match(english, /<html lang="en">/);
  assert.match(english, /<form class="language"><svg [^>]+><path [^>]+><\/svg><select title="Select Language" autocomplete="off" onchange="location = this\.value; this\.form\.reset\(\)"><option value="index\.html" lang="en" selected>English<\/option><option value="zh-cn\/index\.html" lang="zh-CN">简体中文<\/option><\/select><\/form>/);
  assert.match(chinese, /<html lang="zh-CN">/);
  assert.match(chinese, /<form class="language"><svg [^>]+><path [^>]+><\/svg><select title="选择语言" autocomplete="off" onchange="location = this\.value; this\.form\.reset\(\)"><option value="\.\.\/index\.html" lang="en">English<\/option><option value="\.\.\/zh-cn\/index\.html" lang="zh-CN" selected>简体中文<\/option><\/select><\/form>/);
  // The Chinese page opens its own copy of the reports, and the JSON files
  // that both languages share at the root.
  assert.match(chinese, /<a href="lighthouse\/home-mobile\.html">完整报告<span class="sr">：home，移动设备<\/span><\/a>/);
  assert.match(chinese, /<a href="\.\.\/lighthouse\/summary\.json">原始汇总数据（JSON）<\/a>/);
  assert.match(chinese, /<a href="\.\.\/lighthouse\/history\.json">历史数据（JSON）<\/a>/);
  assert.match(chinese, /<a href="https:\/\/hugoloveit\.com\/zh-cn\/">在线演示<\/a>/);

  assert.match(chinese, /<title>LoveIt Lighthouse 报告<\/title>/);
  assert.match(chinese, /提交 <a href="[^"]+"><code>03bbffa<\/code><\/a>/);
  assert.match(chinese, />CI 运行 #48931722007</);
  assert.match(chinese, /更新于 2026-12-13 19:25 UTC/);
  assert.match(chinese, /<h2>移动设备<\/h2>[\s\S]*<h2>桌面设备<\/h2>/);
  assert.match(chinese, /<dt>智能体浏览<\/dt><dd class="good"><svg.*<\/svg>3\/3<\/dd>/);
  assert.match(chinese, /<dt>智能体浏览<\/dt><dd>–<\/dd>/);
  assert.match(chinese, /<dt>最佳做法<\/dt>/);
  assert.match(chinese, /7 次运行的性能得分为 98–100/);
  assert.match(chinese, /<abbr title="首次内容绘制">FCP<\/abbr><\/th><td class="num good">750 ms<span class="sr">（良好）<\/span>/);
  assert.match(chinese, /<abbr title="首次内容绘制">FCP<\/abbr><\/th><td class="num poor">2000 ms<span class="sr">（较差）<\/span>/);
  assert.match(chinese, /<h2 id="history">历史趋势<\/h2>/);
  assert.match(chinese, /最近 2 个已测量提交.*竖线表示 Lighthouse 升级/);
  assert.match(chinese, /<h3>最大内容绘制（LCP）<\/h3>/);
  assert.match(chinese, />2500 ms 以内为良好</);
  assert.match(chinese, /<th scope="col">日期<\/th><th scope="col">提交<\/th><th scope="col">Lighthouse<\/th><th scope="col" class="num">性能<\/th>/);
  assert.match(chinese, /FCP：首次内容绘制（First Contentful Paint）/);

  // Nothing a reader sees is left in English, apart from names and units.
  const allowed = new Set([
    'LoveIt', 'Lighthouse', 'Hugo', 'GitHub', 'JSON', 'SEO', 'CI', 'AI', 'UTC', 'ms', 'KiB', 'master', 'home', 'English',
    'FCP', 'LCP', 'TBT', 'CLS', 'SI',
    ...'First Contentful Paint Largest Total Blocking Time Cumulative Layout Shift Speed Index'.split(' '),
  ]);
  const shown = [
    chinese.replace(/<style>[\s\S]*?<\/style>/, '').replace(/<code>.*?<\/code>/g, '').replace(/<[^>]+>/g, ' '),
    ...[...chinese.matchAll(/\b(?:aria-label|title|alt)="([^"]*)"/g)].map(match => match[1]),
    /<meta name="description" content="([^"]*)">/.exec(chinese)[1],
  ].join(' ');
  assert.deepEqual([...new Set(shown.match(/[A-Za-z]{2,}/g))].filter(word => !allowed.has(word)), []);

  assert.throws(() => renderPagesIndex(summary, { language: 'fr' }), /Unknown Pages language: fr/);
});

test('the Pages index rates timings by the limits of each form factor', () => {
  const page = {
    name: '<b>post</b>',
    url: 'http://127.0.0.1:48138/basic-markdown-syntax/',
    scores: { performance: 96, accessibility: 89, 'best-practices': 49, seo: null },
    metrics: { fcp: 900, lcp: 2500, tbt: 601, cls: 0.2 },
    spread: { performance: { min: 94, max: 98 }, lcp: { min: 1250, max: 9000 } },
  };
  const html = renderPagesIndex({ lighthouseRuns: 7, lighthouse: [page], lighthouseDesktop: [page] });
  const [mobile, desktop] = html.split('<h2>Desktop</h2>');
  assert.match(mobile, /class="num good">2500 ms/);
  assert.match(desktop, /class="num poor">2500 ms/);
  assert.match(mobile, /class="num poor">601 ms/);
  assert.match(mobile, /class="num avg">0\.200/);
  // The band starts at half the good limit and stays inside the track.
  assert.match(mobile, /class="band" style="left:25%;width:75%"/);
  assert.match(mobile, /class="good"><svg.*stroke-dasharray="96 100"/);
  assert.match(mobile, /class="avg"><svg.*>89</);
  assert.match(mobile, /class="poor"><svg.*>49</);
  assert.match(mobile, /<dt>SEO<\/dt><dd>–<\/dd>/);
  assert.match(mobile, /Performance scored 94–98 across 7 runs/);
  assert.match(mobile, /<code>\/basic-markdown-syntax\/<\/code>/);
  assert.doesNotMatch(html, /<b>post|rel="icon"|NaN|undefined/);

  // Values are rated as displayed, and a spread past the end has no band.
  const edge = renderPagesIndex({
    lighthouseRuns: 7,
    lighthouse: [{
      name: 'post',
      metrics: { fcp: 1800.3, lcp: 2500.6, tbt: 600.4, cls: 0.2604 },
      spread: { cls: { min: 0.26, max: 0.261 } },
    }],
  });
  assert.match(edge, /class="num good">1800 ms/);
  assert.match(edge, /class="num avg">2501 ms/);
  assert.match(edge, /class="num avg">600 ms/);
  assert.match(edge, /class="num poor">0\.260.*0\.260–0\.261/);
  assert.doesNotMatch(edge, /class="band"/);
});

test('static server compresses text with brotli or gzip, falls back to 404.html and stays inside the site', async t => {
  const site = mkdtempSync(path.join(tmpdir(), 'loveit-serve-'));
  t.after(() => rmSync(site, { recursive: true, force: true }));
  mkdirSync(path.join(site, 'post'));
  writeFileSync(path.join(site, 'post/index.html'), '<p>post</p>');
  writeFileSync(path.join(site, '404.html'), '<p>missing</p>');
  writeFileSync(path.join(site, 'font.woff2'), 'binary');
  const server = await serve(site, 0);
  t.after(() => server.close());
  const origin = `http://127.0.0.1:${server.address().port}`;
  // node:http leaves the body as sent; fetch() would decompress it.
  const raw = (pathname, headers = {}) => new Promise((resolve, reject) => {
    get(`${origin}${pathname}`, { headers }, message => {
      const chunks = [];
      message.on('data', chunk => chunks.push(chunk));
      message.on('end', () => resolve({
        response: { status: message.statusCode, headers: new Headers(Object.entries(message.headers).map(([name, value]) => [name, String(value)])) },
        body: Buffer.concat(chunks),
      }));
    }).once('error', reject);
  });

  let { response, body } = await raw('/post/', { 'Accept-Encoding': 'identity' });
  assert.equal(response.status, 200);
  assert.equal(body.toString(), '<p>post</p>');
  assert.equal(response.headers.get('content-encoding'), null);

  // Brotli is preferred whatever the order; gzip is the fallback.
  ({ response, body } = await raw('/post/', { 'Accept-Encoding': 'gzip, deflate, br, zstd' }));
  assert.equal(response.headers.get('content-encoding'), 'br');
  assert.equal(response.headers.get('vary'), 'Accept-Encoding');
  assert.equal(brotliDecompressSync(body).toString(), '<p>post</p>');
  assert.equal(Number(response.headers.get('content-length')), body.length);

  // A cached body is replaced when the file changes.
  writeFileSync(path.join(site, 'post/index.html'), '<p>post, edited</p>');
  ({ response, body } = await raw('/post/', { 'Accept-Encoding': 'br' }));
  assert.equal(brotliDecompressSync(body).toString(), '<p>post, edited</p>');

  for (const header of ['gzip', 'br;q=0, gzip', 'br ;q=0, gzip', 'br;q=0.1, gzip', 'gzip;q=0.5, *;q=0']) {
    ({ response, body } = await raw('/post/', { 'Accept-Encoding': header }));
    assert.equal(response.headers.get('content-encoding'), 'gzip', header);
    assert.equal(gunzipSync(body).toString(), '<p>post, edited</p>', header);
  }

  for (const header of [undefined, '', 'br;q=0, gzip;q=0', 'deflate', 'br;q=0.5, *;q=0.1']) {
    ({ response, body } = await raw('/post/', header === undefined ? {} : { 'Accept-Encoding': header }));
    assert.equal(response.headers.get('content-encoding'), null, header);
    assert.equal(body.toString(), '<p>post, edited</p>', header);
  }

  // A client that excludes every coding, identity included, gets 406, also for
  // a file the server never compresses.
  ({ response } = await raw('/post/', { 'Accept-Encoding': 'gzip;q=0, *;q=0' }));
  assert.equal(response.status, 406);
  ({ response } = await raw('/font.woff2', { 'Accept-Encoding': 'br, identity;q=0' }));
  assert.equal(response.status, 406);

  ({ response, body } = await raw('/font.woff2', { 'Accept-Encoding': 'gzip, br' }));
  assert.equal(response.headers.get('content-encoding'), null);
  assert.equal(response.headers.get('content-type'), 'font/woff2');

  ({ response, body } = await raw('/nowhere/', { 'Accept-Encoding': 'identity' }));
  assert.equal(response.status, 404);
  assert.equal(body.toString(), '<p>missing</p>');

  ({ response, body } = await raw('/x%2F..%2F..%2F..%2Fetc%2Fpasswd', { 'Accept-Encoding': 'identity' }));
  assert.equal(response.status, 404);
  assert.equal(body.toString(), '<p>missing</p>');
});

test('static server starts when a file or directory cannot be compressed in advance', {
  skip: process.platform === 'win32' || process.getuid?.() === 0 ? 'file modes do not stop this user from reading' : false,
}, async t => {
  const site = mkdtempSync(path.join(tmpdir(), 'loveit-serve-'));
  t.after(() => {
    chmodSync(path.join(site, 'locked'), 0o700);
    rmSync(site, { recursive: true, force: true });
  });
  writeFileSync(path.join(site, 'index.html'), '<p>home</p>');
  writeFileSync(path.join(site, 'locked.css'), 'p{}');
  chmodSync(path.join(site, 'locked.css'), 0);
  mkdirSync(path.join(site, 'locked'));
  writeFileSync(path.join(site, 'locked/index.html'), '<p>locked</p>');
  chmodSync(path.join(site, 'locked'), 0);
  const server = await serve(site, 0);
  t.after(() => server.close());
  const origin = `http://127.0.0.1:${server.address().port}`;
  assert.equal((await fetch(`${origin}/`)).status, 200);
  assert.equal((await fetch(`${origin}/locked.css`)).status, 500);
});
