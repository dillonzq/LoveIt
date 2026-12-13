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

const scoreClass = value => !isFiniteNumber(value) ? '' : value >= 90 ? 'good' : value >= 50 ? 'avg' : 'poor';

// Renders a self-contained index.html for the GitHub Pages site that publishes
// a CI run's Lighthouse reports. Uses relative links to ./lighthouse/*.html
// so it works under any GitHub Pages base path or custom domain.
export function renderPagesIndex(summary, { repository = 'dillonzq/LoveIt', sha = '', runId = '', generatedAt = '' } = {}) {
  const safeRepo = /^[\w.-]+\/[\w.-]+$/.test(repository) ? repository : 'dillonzq/LoveIt';
  const safeSha = /^[0-9a-f]{7,40}$/i.test(sha) ? sha : '';
  const safeRunId = /^\d+$/.test(String(runId)) ? String(runId) : '';
  const metaParts = [];
  if (safeSha) {
    metaParts.push(`Commit <a href="https://github.com/${safeRepo}/commit/${safeSha}"><code>${safeSha.slice(0, 7)}</code></a>`);
  }
  if (safeRunId) {
    metaParts.push(`<a href="https://github.com/${safeRepo}/actions/runs/${safeRunId}">CI run #${safeRunId}</a>`);
  }
  if (summary.build?.hugo) metaParts.push(`Hugo <code>${escapeHtml(summary.build.hugo)}</code>`);
  if (generatedAt) metaParts.push(`Updated ${escapeHtml(generatedAt)}`);

  const renderSection = (title, formFactor, list) => {
    if (!list?.length) return '';
    const rows = list.map(page => {
      const reportHref = `lighthouse/${encodeURIComponent(page.name)}-${formFactor}.html`;
      const perfRange = rangeText(page.spread?.performance, value => String(Math.round(value)));
      const lcpRange = rangeText(page.spread?.lcp, value => String(Math.round(value)), ' ms');
      const tbtRange = rangeText(page.spread?.tbt, value => String(Math.round(value)), ' ms');
      const rangeNote = [
        perfRange ? `Perf ${perfRange}` : null,
        lcpRange ? `LCP ${lcpRange}` : null,
        tbtRange ? `TBT ${tbtRange}` : null,
      ].filter(Boolean).join(' · ');
      const cell = value => {
        if (!isFiniteNumber(value)) return '<td class="num">–</td>';
        return `<td class="num"><span class="pill ${scoreClass(value)}">${Math.round(value)}</span></td>`;
      };
      return [
        '          <tr>',
        `            <td><code>${escapeHtml(page.name)}</code>${rangeNote ? `<div class="range">${escapeHtml(rangeNote)}</div>` : ''}</td>`,
        `            ${cell(page.scores?.performance)}`,
        `            ${cell(page.scores?.accessibility)}`,
        `            ${cell(page.scores?.['best-practices'])}`,
        `            ${cell(page.scores?.seo)}`,
        `            <td class="num">${escapeHtml(ms(page.metrics?.fcp ?? null))}</td>`,
        `            <td class="num">${escapeHtml(ms(page.metrics?.lcp ?? null))}</td>`,
        `            <td class="num">${escapeHtml(ms(page.metrics?.tbt ?? null))}</td>`,
        `            <td class="num">${isFiniteNumber(page.metrics?.cls) ? escapeHtml(page.metrics.cls.toFixed(3)) : '–'}</td>`,
        `            <td><a href="${reportHref}">HTML report</a></td>`,
        '          </tr>',
      ].join('\n');
    }).join('\n');
    return [
      `    <h2>${escapeHtml(title)}</h2>`,
      '    <div class="table-wrap">',
      '      <table>',
      '        <thead>',
      '          <tr><th>Page</th><th class="num">Perf</th><th class="num">A11y</th><th class="num">Best practices</th><th class="num">SEO</th><th class="num">FCP</th><th class="num">LCP</th><th class="num">TBT</th><th class="num">CLS</th><th>Report</th></tr>',
      '        </thead>',
      '        <tbody>',
      rows,
      '        </tbody>',
      '      </table>',
      '    </div>',
    ].join('\n');
  };

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>LoveIt — Lighthouse Reports</title>
  <style>
    :root { color-scheme: light dark; --bg: #ffffff; --fg: #161209; --muted: #5c5c66; --border: #e5e7eb; --card: #f8fafc; --link: #1d6f94; --good-bg: #dcfce7; --good-fg: #166534; --avg-bg: #ffedd5; --avg-fg: #9a3412; --poor-bg: #fee2e2; --poor-fg: #991b1b; }
    @media (prefers-color-scheme: dark) {
      :root { --bg: #131417; --fg: #dcdce3; --muted: #9ca3af; --border: #2c2f36; --card: #1b1d22; --link: #60a5fa; --good-bg: #14532d; --good-fg: #bbf7d0; --avg-bg: #7c2d12; --avg-fg: #fed7aa; --poor-bg: #7f1d1d; --poor-fg: #fecaca; }
    }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif; background: var(--bg); color: var(--fg); line-height: 1.6; }
    main { max-width: 980px; margin: 0 auto; padding: 2.5rem 1.25rem 3.5rem; }
    h1 { margin: 0 0 0.5rem; font-size: 1.75rem; }
    h2 { margin: 2rem 0 0.75rem; font-size: 1.15rem; }
    p { margin: 0 0 0.75rem; color: var(--muted); }
    a { color: var(--link); text-decoration: none; }
    a:hover { text-decoration: underline; }
    code { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 0.9em; }
    .meta { font-size: 0.92rem; }
    .table-wrap { overflow-x: auto; border: 1px solid var(--border); border-radius: 0.5rem; background: var(--card); }
    table { width: 100%; border-collapse: collapse; font-size: 0.92rem; }
    th, td { padding: 0.65rem 0.75rem; border-bottom: 1px solid var(--border); text-align: left; vertical-align: top; white-space: nowrap; }
    tbody tr:last-child td { border-bottom: 0; }
    th.num, td.num { text-align: right; }
    .range { font-size: 0.78rem; color: var(--muted); margin-top: 0.2rem; }
    .pill { display: inline-block; min-width: 2.2rem; padding: 0.05rem 0.45rem; border-radius: 999px; font-weight: 600; text-align: center; }
    .pill.good { background: var(--good-bg); color: var(--good-fg); }
    .pill.avg { background: var(--avg-bg); color: var(--avg-fg); }
    .pill.poor { background: var(--poor-bg); color: var(--poor-fg); }
    footer { margin-top: 2rem; font-size: 0.85rem; color: var(--muted); }
  </style>
</head>
<body>
  <main>
    <h1>LoveIt — Lighthouse Reports</h1>
    <p>Representative run selected by median Performance score across ${escapeHtml(summary.lighthouseRuns)} runs per page on the example site.</p>
    ${metaParts.length ? `<p class="meta">${metaParts.join(' · ')}</p>` : ''}
${renderSection('Mobile', 'mobile', summary.lighthouse)}
${renderSection('Desktop', 'desktop', summary.lighthouseDesktop)}
    <footer>
      <a href="lighthouse/summary.json">Raw summary JSON</a> · <a href="https://github.com/${safeRepo}">LoveIt on GitHub</a> · <a href="https://hugoloveit.com/">Live demo</a>
    </footer>
  </main>
</body>
</html>
`;
}
