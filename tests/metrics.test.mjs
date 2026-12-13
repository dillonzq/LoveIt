import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chmodSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { get } from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { brotliDecompressSync, gunzipSync } from 'node:zlib';
import { parseHugoTotal, renderMarkdown, renderPagesIndex, selectRepresentativeRun, summarizeAxe, summarizeLighthouse } from '../scripts/metrics-report.mjs';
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
  assert.deepEqual(summary.metrics, { fcp: 750.4, lcp: 4780, tbt: null, cls: 0.11 });
  assert.deepEqual(summary.transfer, { script: 30000, stylesheet: 20000, font: 100000, image: 0, document: 5000, other: 700, total: 155700 });
  assert.equal(summary.requests, 5);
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
    lighthouse: [{ name: 'home', requests: 2, scores: { performance: 80, accessibility: 92, 'best-practices': 100, seo: null }, metrics: { fcp: 750, lcp: 4780, tbt: null, cls: 0.11 }, transfer: { script: 2048, stylesheet: 1024, font: 0, total: 3072 } }],
    lighthouseDesktop: [{ name: 'home', requests: 2, scores: { performance: 45, accessibility: 92, 'best-practices': 100, seo: null }, metrics: { fcp: 200, lcp: 300, tbt: 0, cls: 0 }, transfer: { script: 2048, stylesheet: 1024, font: 0, total: 3072 } }],
    axe: [{ name: '404', counts: summarizeAxe({ violations: [] }).counts, rules: [] }],
    build: { hugo: 'v0.170.1', cold: 933, warm: 476 },
    repository: { assetsLib: { bytes: 3 * 1024 * 1024, files: 10 } },
  });
  assert.match(markdown, /\| `home` \| 🟠 80 \| 🟢 92 \| 🟢 100 \| – \| 750 ms \| 4780 ms \| – \| 0\.110 \|\n/);
  assert.match(markdown, /### Lighthouse \(desktop, representative of 3 runs\)\n\n.*\n.*\n\| `home` \| 🔴 45 \| 🟢 92 \| 🟢 100 \| – \| 200 ms \| 300 ms \| 0 ms \| 0\.000 \|\n/);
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
