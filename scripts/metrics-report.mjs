// Pure helpers that turn Lighthouse, axe-core and build output into the
// metrics summary. Kept separate from scripts/metrics.mjs so they can
// be unit tested without a browser.

const categories = ['performance', 'accessibility', 'best-practices', 'seo'];
const timings = {
  fcp: 'first-contentful-paint',
  lcp: 'largest-contentful-paint',
  tbt: 'total-blocking-time',
  cls: 'cumulative-layout-shift',
};
const impacts = ['critical', 'serious', 'moderate', 'minor'];

function median(values) {
  const sorted = values.filter(value => typeof value === 'number' && Number.isFinite(value)).sort((a, b) => a - b);
  if (!sorted.length) return null;
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

function stats(values) {
  const sorted = values.filter(value => typeof value === 'number' && Number.isFinite(value)).sort((a, b) => a - b);
  if (!sorted.length) return null;
  return { min: sorted[0], median: median(sorted), max: sorted[sorted.length - 1] };
}

// Selects one genuine Lighthouse run as the representative result for a page.
// Lighthouse CI's default `isRepresentativeRun` uses median (FCP, interactive),
// which can pick a TBT outlier (e.g. 93 when the other runs scored 100).
// Instead, we first match the sample median Performance score, then choose the
// run closest to the median (LCP, TBT, FCP) among those candidates. Also
// returns the min/median/max spread across all runs for transparency.
export function selectRepresentativeRun(runs) {
  if (!Array.isArray(runs) || !runs.length) throw new Error('No Lighthouse runs to summarize');
  const spread = {
    performance: stats(runs.map(run => run.scores?.performance)),
    fcp: stats(runs.map(run => run.metrics?.fcp)),
    lcp: stats(runs.map(run => run.metrics?.lcp)),
    tbt: stats(runs.map(run => run.metrics?.tbt)),
    cls: stats(runs.map(run => run.metrics?.cls)),
  };
  let candidates = runs;
  const targetPerf = spread.performance?.median ?? null;
  if (targetPerf !== null) {
    const withPerf = runs.filter(run => typeof run.scores?.performance === 'number' && Number.isFinite(run.scores.performance));
    const minPerfDiff = Math.min(...withPerf.map(run => Math.abs(run.scores.performance - targetPerf)));
    candidates = withPerf.filter(run => Math.abs(run.scores.performance - targetPerf) <= minPerfDiff + 1e-9);
  }
  const keys = ['lcp', 'tbt', 'fcp'];
  // Minimum scale floors prevent tiny jitter (e.g. 0–4 ms TBT) from outweighing
  // large deviations on higher-magnitude metrics such as LCP.
  const minScale = { lcp: 100, tbt: 50, fcp: 100 };
  const ref = Object.fromEntries(keys.map(key => {
    const values = candidates.map(run => run.metrics?.[key]).filter(value => typeof value === 'number' && Number.isFinite(value));
    const med = median(values);
    const range = values.length ? Math.max(...values) - Math.min(...values) : 0;
    return [key, { med, scale: Math.max(range, minScale[key]) }];
  }));
  const distance = run => keys.reduce((sum, key) => {
    const value = run.metrics?.[key];
    const { med, scale } = ref[key];
    if (med === null) return sum;
    if (typeof value !== 'number' || !Number.isFinite(value)) return sum + 1e6;
    const normalized = (value - med) / scale;
    return sum + normalized * normalized;
  }, 0);
  const diff = (run, key) => {
    const value = run.metrics?.[key];
    const { med } = ref[key];
    if (med === null) return 0;
    return typeof value === 'number' && Number.isFinite(value) ? Math.abs(value - med) : Infinity;
  };
  const rank = run => [distance(run), ...keys.map(key => diff(run, key))];
  const isBetter = (a, b) => {
    for (let i = 0; i < a.length; i += 1) {
      const eps = i === 0 ? 1e-12 : 1e-9;
      if (a[i] < b[i] - eps) return true;
      if (b[i] < a[i] - eps) return false;
    }
    return false;
  };
  let selected = candidates[0];
  let best = rank(selected);
  for (const run of candidates.slice(1)) {
    const candidate = rank(run);
    if (isBetter(candidate, best)) {
      selected = run;
      best = candidate;
    }
  }
  return { selected, spread };
}

// Hugo ends a build with "Total in 984 ms" (or "Total in 1.2 s" on some versions).
export function parseHugoTotal(output) {
  const match = /Total in ([\d.]+)\s*(ms|s)\b/.exec(output);
  if (!match) return null;
  return Math.round(Number(match[1]) * (match[2] === 's' ? 1000 : 1));
}

// Summarizes one Lighthouse result: category scores (0-100), lab timings and
// the bytes actually transferred during the page load, grouped by type.
export function summarizeLighthouse(lhr) {
  const scores = {};
  for (const id of categories) {
    const score = lhr.categories?.[id]?.score;
    scores[id] = typeof score === 'number' ? Math.round(score * 100) : null;
  }
  const metrics = {};
  for (const [key, id] of Object.entries(timings)) {
    const value = lhr.audits?.[id]?.numericValue;
    metrics[key] = typeof value === 'number' ? value : null;
  }
  const transfer = { script: 0, stylesheet: 0, font: 0, image: 0, document: 0, other: 0, total: 0 };
  const items = lhr.audits?.['network-requests']?.details?.items || [];
  for (const item of items) {
    if (item.url?.startsWith('data:')) continue;
    const type = String(item.resourceType || '').toLowerCase();
    const size = item.transferSize || 0;
    transfer[type in transfer && type !== 'total' ? type : 'other'] += size;
    transfer.total += size;
  }
  const requests = items.filter(item => !item.url?.startsWith('data:')).length;
  return { url: lhr.finalDisplayedUrl || lhr.finalUrl || lhr.requestedUrl, scores, metrics, transfer, requests };
}

// Counts axe-core violations by impact: rules violated and affected nodes.
export function summarizeAxe(results) {
  const counts = Object.fromEntries(impacts.map(impact => [impact, { rules: 0, nodes: 0 }]));
  for (const violation of results.violations || []) {
    const bucket = counts[violation.impact || 'unknown'] ??= { rules: 0, nodes: 0 };
    bucket.rules += 1;
    bucket.nodes += violation.nodes?.length || 0;
  }
  const rules = (results.violations || []).map(violation => `${violation.id} (${violation.impact || 'unknown'})`);
  return { url: results.url, counts, rules };
}

// Page names and axe rules are shown as code, so GitHub never turns one into a
// link (a reference such as GH-26, a commit hash or a custom autolink prefix).
export const code = text => `\`${text}\``;
const kib = bytes => `${(bytes / 1024).toFixed(1)} KiB`;
const isFiniteNumber = value => typeof value === 'number' && Number.isFinite(value);
const ms = value => !isFiniteNumber(value) ? '–' : `${Math.round(value)} ms`;
// A Lighthouse score with the marker Lighthouse colours it by: 90–100 good,
// 50–89 needs improvement, below 50 poor.
export const scoreMark = value => value >= 90 ? '🟢' : value >= 50 ? '🟠' : '🔴';
const score = value => !isFiniteNumber(value) ? '–' : `${scoreMark(value)} ${value}`;
const rangeText = (range, format, unit = '') => (
  isFiniteNumber(range?.min) && isFiniteNumber(range?.max)
    ? `${format(range.min)}–${format(range.max)}${unit}`
    : null
);
const spreadSummary = page => {
  const parts = [];
  const perf = rangeText(page.spread?.performance, value => String(Math.round(value)));
  const lcp = rangeText(page.spread?.lcp, value => String(Math.round(value)), ' ms');
  const tbt = rangeText(page.spread?.tbt, value => String(Math.round(value)), ' ms');
  if (perf) parts.push(`Perf ${perf}`);
  if (lcp) parts.push(`LCP ${lcp}`);
  if (tbt) parts.push(`TBT ${tbt}`);
  return parts.length ? `${code(page.name)} ${parts.join(', ')}` : null;
};

export function renderMarkdown(summary) {
  const lines = ['## Metrics', ''];
  const scoresTable = (formFactor, list) => {
    lines.push(
      `### Lighthouse (${formFactor}, representative of ${summary.lighthouseRuns} runs)`, '',
      '| Page | Perf | A11y | Best practices | SEO | FCP | LCP | TBT | CLS |',
      '|:--|--:|--:|--:|--:|--:|--:|--:|--:|',
    );
    for (const { name, scores, metrics } of list) {
      lines.push(`| ${code(name)} | ${score(scores.performance)} | ${score(scores.accessibility)} | ${score(scores['best-practices'])} | ${score(scores.seo)} | ${ms(metrics.fcp)} | ${ms(metrics.lcp)} | ${ms(metrics.tbt)} | ${isFiniteNumber(metrics.cls) ? metrics.cls.toFixed(3) : '–'} |`);
    }
    const ranges = list.map(spreadSummary).filter(Boolean);
    if (ranges.length) lines.push('', `Spread across ${summary.lighthouseRuns} runs: ${ranges.join(' · ')}.`);
    lines.push('');
  };
  if (summary.lighthouse?.length) scoresTable('mobile', summary.lighthouse);
  if (summary.lighthouseDesktop?.length) scoresTable('desktop', summary.lighthouseDesktop);
  if (summary.lighthouse?.length) {
    // A separate table keeps each one narrow enough for a pull request comment.
    lines.push('### Transfer sizes (Lighthouse, mobile)', '', '| Page | JS | CSS | Fonts | Total | Requests |', '|:--|--:|--:|--:|--:|--:|');
    for (const { name, transfer, requests } of summary.lighthouse) {
      lines.push(`| ${code(name)} | ${kib(transfer.script)} | ${kib(transfer.stylesheet)} | ${kib(transfer.font)} | ${kib(transfer.total)} | ${requests} |`);
    }
    lines.push('', 'Transferred (compressed) sizes, including third-party CDN requests.', '');
  }
  if (summary.axe?.length) {
    lines.push('### axe-core violations (rules / nodes)', '', '| Page | Critical | Serious | Moderate | Minor | Rules |', '|:--|--:|--:|--:|--:|:--|');
    for (const page of summary.axe) {
      const cell = impact => `${page.counts[impact]?.rules || 0} / ${page.counts[impact]?.nodes || 0}`;
      lines.push(`| ${code(page.name)} | ${impacts.map(cell).join(' | ')} | ${page.rules.map(code).join(', ') || '–'} |`);
    }
    lines.push('');
  }
  if (summary.build) {
    const { hugo, cold, warm } = summary.build;
    lines.push('### Build', '', `- Hugo: \`${hugo}\``, `- Cold build: ${ms(cold)}`, `- Warm build: ${ms(warm)}`);
  }
  if (summary.repository) {
    lines.push(`- \`assets/lib\`: ${(summary.repository.assetsLib.bytes / 1024 / 1024).toFixed(1)} MiB in ${summary.repository.assetsLib.files} files`);
  }
  lines.push('');
  return lines.join('\n');
}

const escapeHtml = text => String(text)
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&#39;');

// Lighthouse's own limits per form factor (`scoringOptions` of each audit, p10
// and median): up to `good` a timing scores 90 or more, up to `average` 50.
const pagesLimits = {
  mobile: { fcp: [1800, 3000], lcp: [2500, 4000], tbt: [200, 600], cls: [0.1, 0.25] },
  desktop: { fcp: [934, 1600], lcp: [1200, 2400], tbt: [150, 350], cls: [0.1, 0.25] },
};
const pagesMetrics = [
  ['fcp', 'FCP', 'First Contentful Paint'],
  ['lcp', 'LCP', 'Largest Contentful Paint'],
  ['tbt', 'TBT', 'Total Blocking Time'],
  ['cls', 'CLS', 'Cumulative Layout Shift'],
];
const pagesScores = [
  ['performance', 'Performance'],
  ['accessibility', 'Accessibility'],
  ['best-practices', 'Best practices'],
  ['seo', 'SEO'],
];
const ratingLabels = { good: 'good', avg: 'needs improvement', poor: 'poor' };
const scoreRating = value => value >= 90 ? 'good' : value >= 50 ? 'avg' : 'poor';

const pagesStyle = `
    :root { color-scheme: light dark; --bg: #fff; --fg: #161209; --muted: #62626c; --line: #e4e4e8; --track: #e9e9ed; --link: #1d6f94; --good: #16794a; --avg: #a85a00; --poor: #c5302b; }
    @media (prefers-color-scheme: dark) {
      :root { --bg: #131417; --fg: #dcdce3; --muted: #a0a0ab; --line: #2d2f36; --track: #2d2f36; --link: #55bde2; --good: #4fc488; --avg: #f0a548; --poor: #f47f78; }
    }
    * { box-sizing: border-box; }
    body { margin: 0; font: 1rem/1.55 system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; background: var(--bg); color: var(--fg); -webkit-text-size-adjust: 100%; }
    main { max-width: 70rem; margin: 0 auto; padding: clamp(1.75rem, 5vw, 3.5rem) clamp(1rem, 4vw, 2rem) 3rem; }
    h1, h2, h3, p, dl, dd { margin: 0; }
    a { color: var(--link); text-underline-offset: 0.2em; text-decoration-thickness: 1px; }
    a:not(:hover) { text-decoration-color: color-mix(in srgb, currentColor 35%, transparent); }
    a:focus-visible { outline: 2px solid var(--link); outline-offset: 3px; border-radius: 2px; }
    code { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 0.92em; }
    .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
    header { display: grid; gap: 0.6rem; }
    h1 { display: flex; align-items: center; gap: 0.75rem; font-size: clamp(1.5rem, 4.5vw, 2.1rem); line-height: 1.2; letter-spacing: -0.015em; text-wrap: balance; }
    h1 img { width: 1.35em; height: 1.35em; flex: none; }
    .lede { max-width: 44rem; color: var(--muted); text-wrap: pretty; }
    .meta { display: flex; flex-wrap: wrap; gap: 0.2rem 1.5rem; padding: 0; margin: 0; list-style: none; font-size: 0.9rem; color: var(--muted); }
    h2 { margin: clamp(2rem, 5vw, 3rem) 0 0.9rem; font-size: 1.3rem; line-height: 1.3; }
    .pages { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 26rem), 1fr)); gap: 1.25rem; }
    .page { padding: clamp(1rem, 3vw, 1.5rem); border: 1px solid var(--line); border-radius: 0.6rem; }
    .page-head { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 0.1rem 1rem; }
    h3 { font-size: 1.1rem; line-height: 1.4; }
    .page-head a { font-size: 0.92rem; }
    .path { flex-basis: 100%; font-size: 0.85rem; color: var(--muted); overflow-wrap: anywhere; }
    .scores { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 0.5rem; margin: 1.35rem 0 0.9rem; text-align: center; }
    .scores > div { display: flex; flex-direction: column-reverse; justify-content: flex-end; align-items: center; gap: 0.4rem; }
    .scores dt { font-size: 0.8rem; line-height: 1.25; color: var(--muted); }
    .scores dd { position: relative; display: grid; place-items: center; width: 4rem; height: 4rem; font-size: 1.2rem; font-weight: 650; font-variant-numeric: tabular-nums; }
    .scores svg { position: absolute; inset: 0; transform: rotate(-90deg); fill: none; stroke: currentColor; stroke-width: 4; }
    .scores circle:first-child { stroke: var(--track); }
    .good { color: var(--good); }
    .avg { color: var(--avg); }
    .poor { color: var(--poor); }
    .runs { font-size: 0.85rem; color: var(--muted); text-align: center; }
    table { width: 100%; margin-top: 1.1rem; border-collapse: collapse; font-size: 0.92rem; font-variant-numeric: tabular-nums; }
    th, td { padding: 0.5rem 0; border-top: 1px solid var(--line); text-align: left; font-weight: 400; white-space: nowrap; }
    thead th, thead td { border-top: 0; padding-top: 0; font-size: 0.8rem; color: var(--muted); }
    tr > :first-child { padding-right: 0.6rem; }
    th.num, td.num { text-align: right; }
    td.num { font-weight: 600; }
    td.range { font-weight: 400; color: var(--muted); }
    .plot { width: 45%; padding-inline: 1rem; }
    .track { position: relative; display: block; height: 0.8rem; }
    .track::before { content: ""; position: absolute; inset: calc(50% - 2px) 0; border-radius: 2px; background: var(--track); }
    .track::after { content: ""; position: absolute; inset: 0 auto 0 50%; width: 1px; background: var(--muted); }
    .band { position: absolute; top: calc(50% - 2px); height: 4px; border-radius: 2px; background: currentColor; opacity: 0.5; }
    .mark { position: absolute; z-index: 1; top: 50%; width: 10px; height: 10px; margin: -5px; background: currentColor; }
    .good .mark { border-radius: 50%; }
    .poor .mark { clip-path: polygon(50% 0, 100% 100%, 0 100%); }
    @media (min-width: 30rem) {
      table { table-layout: fixed; }
      th:first-child { width: 3.6rem; }
      th:nth-child(2) { width: 4.8rem; }
      th:last-child { width: 8rem; }
      .plot { width: auto; padding-inline: 1.5rem; }
    }
    @media (max-width: 30rem) {
      .scores { gap: 0.25rem; margin-inline: -0.5rem; }
      .scores dt { font-size: 0.75rem; }
    }
    @media (max-width: 23rem) {
      .scores { grid-template-columns: repeat(2, minmax(0, 1fr)); row-gap: 1rem; }
      .plot { padding-inline: 0.6rem; }
    }
    .notes { display: grid; gap: 0.5rem; max-width: 44rem; margin-top: clamp(2rem, 5vw, 3rem); font-size: 0.9rem; color: var(--muted); }
    .notes h2 { margin: 0; font-size: 1rem; color: var(--fg); }
    footer { display: flex; flex-wrap: wrap; gap: 0.3rem 1.5rem; margin-top: 2rem; padding-top: 1.1rem; border-top: 1px solid var(--line); font-size: 0.9rem; }
`;

// Renders a self-contained index.html for the GitHub Pages site that publishes
// a CI run's Lighthouse reports. Uses relative links to ./lighthouse/*.html
// so it works under any GitHub Pages base path or custom domain. `logo` is the
// SVG source of the tab icon and header logo, inlined because the publish
// workflow only accepts a fixed list of files.
export function renderPagesIndex(summary, { repository = 'dillonzq/LoveIt', sha = '', runId = '', generatedAt = '', logo = '' } = {}) {
  const safeRepo = /^[\w.-]+\/[\w.-]+$/.test(repository) ? repository : 'dillonzq/LoveIt';
  const safeSha = /^[0-9a-f]{7,40}$/i.test(sha) ? sha : '';
  const safeRunId = /^\d+$/.test(String(runId)) ? String(runId) : '';
  const runs = escapeHtml(summary.lighthouseRuns);
  const logoUri = logo ? `data:image/svg+xml;base64,${Buffer.from(logo).toString('base64')}` : '';
  const meta = [];
  if (safeSha) {
    meta.push(`Commit <a href="https://github.com/${safeRepo}/commit/${safeSha}"><code>${safeSha.slice(0, 7)}</code></a>`);
  }
  if (safeRunId) {
    meta.push(`<a href="https://github.com/${safeRepo}/actions/runs/${safeRunId}">CI run #${safeRunId}</a>`);
  }
  if (summary.build?.hugo) meta.push(`Hugo <code>${escapeHtml(summary.build.hugo)}</code>`);
  if (generatedAt) meta.push(`Updated ${escapeHtml(generatedAt)}`);

  const renderScore = ([key, label], scores) => {
    const value = scores?.[key];
    if (!isFiniteNumber(value)) return `          <div><dt>${label}</dt><dd>–</dd></div>`;
    const rounded = Math.round(value);
    return `          <div><dt>${label}</dt><dd class="${scoreRating(rounded)}"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29"/><circle cx="32" cy="32" r="29" pathLength="100" stroke-dasharray="${rounded} 100"/></svg>${rounded}</dd></div>`;
  };

  const renderMetric = ([key, label, title], page, formFactor) => {
    const heading = `<th scope="row"><abbr title="${title}">${label}</abbr></th>`;
    const value = page.metrics?.[key];
    if (!isFiniteNumber(value)) {
      return `            <tr>${heading}<td class="num">–</td><td class="plot"></td><td class="num range">–</td></tr>`;
    }
    const [good, average] = pagesLimits[formFactor][key];
    const digits = number => key === 'cls' ? number.toFixed(3) : String(Math.round(number));
    // Rate the value as displayed, so 2500.4 ms does not read "2500 ms" and
    // still miss a limit of 2500 ms.
    const shown = Number(digits(value));
    const rating = shown <= good ? 'good' : shown <= average ? 'avg' : 'poor';
    const unit = key === 'cls' ? '' : ' ms';
    // The track runs from zero to twice the good limit, so the limit is always
    // in the middle; anything beyond sits at the right end.
    const position = number => Math.min(100, Math.max(0, number / good * 50));
    const percent = number => `${Number(number.toFixed(1))}%`;
    const spread = page.spread?.[key];
    const range = rangeText(spread, digits, unit);
    const constant = range && digits(spread.min) === digits(spread.max);
    const [start, end] = range ? [position(spread.min), position(spread.max)] : [0, 0];
    const band = end > start
      ? `<span class="band" style="left:${percent(start)};width:${percent(end - start)}"></span>`
      : '';
    return [
      `            <tr>${heading}`,
      `<td class="num ${rating}">${digits(value)}${unit}<span class="sr"> (${ratingLabels[rating]})</span></td>`,
      `<td class="plot ${rating}"><span class="track" aria-hidden="true">${band}<span class="mark" style="left:${percent(position(value))}"></span></span></td>`,
      `<td class="num range">${constant ? `${digits(spread.min)}${unit}` : range ?? '–'}</td></tr>`,
    ].join('');
  };

  const renderPage = (page, formFactor) => {
    const name = escapeHtml(page.name);
    const href = `lighthouse/${encodeURIComponent(page.name)}-${formFactor}.html`;
    const pathname = URL.canParse(page.url) ? new URL(page.url).pathname : '';
    const perf = page.spread?.performance;
    const perfRange = rangeText(perf, value => String(Math.round(value)));
    let runsNote = '';
    if (perfRange) {
      runsNote = Math.round(perf.min) === Math.round(perf.max)
        ? `Performance scored ${Math.round(perf.min)} in all ${runs} runs`
        : `Performance scored ${perfRange} across ${runs} runs`;
    }
    return [
      '      <article class="page">',
      '        <div class="page-head">',
      `          <h3>${name}</h3>`,
      `          <a href="${href}">Full report<span class="sr"> for ${name}, ${formFactor}</span></a>`,
      ...(pathname ? [`          <p class="path"><code>${escapeHtml(pathname)}</code></p>`] : []),
      '        </div>',
      '        <dl class="scores">',
      ...pagesScores.map(item => renderScore(item, page.scores)),
      '        </dl>',
      ...(runsNote ? [`        <p class="runs">${runsNote}</p>`] : []),
      '        <table>',
      '          <thead>',
      '            <tr><th scope="col">Metric</th><th scope="col" class="num">Result</th><td class="plot"></td><th scope="col" class="num">All runs</th></tr>',
      '          </thead>',
      '          <tbody>',
      ...pagesMetrics.map(item => renderMetric(item, page, formFactor)),
      '          </tbody>',
      '        </table>',
      '      </article>',
    ].join('\n');
  };

  const renderSection = (title, formFactor, list) => {
    if (!list?.length) return [];
    return [
      `    <h2>${title}</h2>`,
      '    <div class="pages">',
      ...list.map(page => renderPage(page, formFactor)),
      '    </div>',
    ];
  };

  return [
    '<!DOCTYPE html>',
    '<html lang="en">',
    '<head>',
    '  <meta charset="utf-8">',
    '  <meta name="viewport" content="width=device-width, initial-scale=1">',
    '  <title>LoveIt Lighthouse reports</title>',
    '  <meta name="description" content="Lighthouse results for the LoveIt Hugo theme, measured on its example site.">',
    ...(logoUri ? [`  <link rel="icon" type="image/svg+xml" href="${logoUri}">`] : []),
    `  <style>${pagesStyle}  </style>`,
    '</head>',
    '<body>',
    '  <main>',
    '    <header>',
    `      <h1>${logoUri ? `<img src="${logoUri}" alt="" width="46" height="46">` : ''}LoveIt Lighthouse reports</h1>`,
    `      <p class="lede">Each page of the example site is measured ${runs} times. The results below come from one actual run, the one closest to the median Performance score.</p>`,
    ...(meta.length ? ['      <ul class="meta">', ...meta.map(item => `        <li>${item}</li>`), '      </ul>'] : []),
    '    </header>',
    ...renderSection('Mobile', 'mobile', summary.lighthouse),
    ...renderSection('Desktop', 'desktop', summary.lighthouseDesktop),
    '    <section class="notes">',
    '      <h2>Reading the bars</h2>',
    '      <p>Further left is better. The line in the middle of each bar is the highest value Lighthouse still rates as good on that device, and anything past twice that value sits at the right end. The marker is the result shown: a circle is good, a square needs improvement and a triangle is poor. The band behind it spans the lowest to the highest run.</p>',
    `      <p>${pagesMetrics.map(([, label, title]) => `${label} is ${title}`).join(', ')}.</p>`,
    '    </section>',
    '    <footer>',
    '      <a href="lighthouse/summary.json">Raw summary JSON</a>',
    `      <a href="https://github.com/${safeRepo}">LoveIt on GitHub</a>`,
    '      <a href="https://hugoloveit.com/">Live demo</a>',
    '    </footer>',
    '  </main>',
    '</body>',
    '</html>',
    '',
  ].join('\n');
}
