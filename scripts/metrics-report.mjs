// Pure helpers that turn Lighthouse, axe-core and build output into the
// metrics summary. Kept separate from scripts/metrics.mjs so they can
// be unit tested without a browser.

const categories = ['performance', 'accessibility', 'best-practices', 'seo'];
const timings = {
  fcp: 'first-contentful-paint',
  lcp: 'largest-contentful-paint',
  tbt: 'total-blocking-time',
  cls: 'cumulative-layout-shift',
  si: 'speed-index',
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
    si: stats(runs.map(run => run.metrics?.si)),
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

// Counts the Agentic Browsing checks that pass, the way the Lighthouse report
// does: the category is shown as a fraction, not a score, and leaves out checks
// that do not apply to the page or are only informative. Returns null when the
// result has no such category or none of its checks apply.
function agenticChecks(lhr) {
  const counted = (lhr.categories?.['agentic-browsing']?.auditRefs || [])
    .filter(ref => ref.group !== 'hidden')
    .map(ref => lhr.audits?.[ref.id])
    .filter(audit => audit && !['manual', 'notApplicable', 'informative'].includes(audit.scoreDisplayMode));
  if (!counted.length) return null;
  const passed = counted.filter(audit => audit.scoreDisplayMode !== 'error' && audit.score >= 0.9).length;
  return { passed, total: counted.length };
}

// Summarizes one Lighthouse result: category scores (0-100), passed Agentic
// Browsing checks, lab timings and the bytes actually transferred during the
// page load, grouped by type.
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
  return { url: lhr.finalDisplayedUrl || lhr.finalUrl || lhr.requestedUrl, scores, agentic: agenticChecks(lhr), metrics, transfer, requests };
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
const agenticPercent = ({ passed, total }) => passed / total * 100;
// The passed Agentic Browsing checks, such as "3/3", marked like a score.
// Results recorded before the checks were have none.
export const agenticMark = agentic => agentic ? `${scoreMark(agenticPercent(agentic))} ${agentic.passed}/${agentic.total}` : '–';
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
      '| Page | Perf | A11y | Best practices | SEO | Agentic | FCP | LCP | TBT | CLS | SI |',
      '|:--|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|',
    );
    for (const { name, scores, agentic, metrics } of list) {
      lines.push(`| ${code(name)} | ${score(scores.performance)} | ${score(scores.accessibility)} | ${score(scores['best-practices'])} | ${score(scores.seo)} | ${agenticMark(agentic)} | ${ms(metrics.fcp)} | ${ms(metrics.lcp)} | ${ms(metrics.tbt)} | ${isFiniteNumber(metrics.cls) ? metrics.cls.toFixed(3) : '–'} | ${ms(metrics.si)} |`);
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
  mobile: { fcp: [1800, 3000], lcp: [2500, 4000], tbt: [200, 600], cls: [0.1, 0.25], si: [3387, 5800] },
  desktop: { fcp: [934, 1600], lcp: [1200, 2400], tbt: [150, 350], cls: [0.1, 0.25], si: [1311, 2300] },
};
const pagesMetrics = [['fcp', 'FCP'], ['lcp', 'LCP'], ['tbt', 'TBT'], ['cls', 'CLS'], ['si', 'SI']];
const pagesScores = ['performance', 'accessibility', 'best-practices', 'seo'];
const scoreRating = value => value >= 90 ? 'good' : value >= 50 ? 'avg' : 'poor';

// The languages of the Pages site, keyed and placed like the example site's:
// English at the root and Simplified Chinese under zh-cn/. Each language has
// its own copy of the Lighthouse reports; `locale` is the Lighthouse locale
// that scripts/lighthouse-locale.mjs translates a copy into, and the English
// reports are the ones Lighthouse CI wrote.
export const pagesLanguages = Object.freeze({
  en: Object.freeze({ dir: '', lang: 'en', label: 'English', locale: null }),
  'zh-cn': Object.freeze({ dir: 'zh-cn/', lang: 'zh-CN', label: '简体中文', locale: 'zh' }),
});

// The Lighthouse reports keep these names in English in every language, so the
// Chinese page gives them too.
const metricNames = {
  fcp: 'First Contentful Paint',
  lcp: 'Largest Contentful Paint',
  tbt: 'Total Blocking Time',
  cls: 'Cumulative Layout Shift',
  si: 'Speed Index',
};

// The Chinese names of the metrics and form factors, used more than once.
const chineseMetricNames = { fcp: '首次内容绘制', lcp: '最大内容绘制', tbt: '总阻塞时间', cls: '累积布局偏移', si: '速度指数' };
const chineseFormFactors = { mobile: '移动设备', desktop: '桌面设备' };

// The text of the Pages site in each language. Category names follow the
// Lighthouse reports of the same language.
const pagesText = {
  en: {
    title: 'LoveIt Lighthouse reports',
    description: 'Lighthouse results for the LoveIt Hugo theme, measured on its example site.',
    selectLanguage: 'Select Language',
    lede: runs => `Each example site page is measured ${runs} times; the run closest to the median Performance score is shown.`,
    commit: link => `Commit ${link}`,
    ciRun: id => `CI run #${id}`,
    updated: time => `Updated ${time}`,
    formFactors: { mobile: 'Mobile', desktop: 'Desktop' },
    scores: { performance: 'Performance', accessibility: 'Accessibility', 'best-practices': 'Best practices', seo: 'SEO', agentic: 'Agentic browsing' },
    fullReport: 'Full report',
    reportFor: (name, formFactor) => ` for ${name}, ${formFactor}`,
    sameScore: (score, runs) => `Performance scored ${score} in all ${runs} runs`,
    scoreRange: (range, runs) => `Performance scored ${range} across ${runs} runs`,
    columns: { metric: 'Metric', result: 'Result', runs: 'All runs' },
    metricNames,
    rating: { good: ' (good)', avg: ' (needs improvement)', poor: ' (poor)' },
    readingTitle: 'Reading the bars',
    reading: 'Further left is better. The middle line is the upper limit of a good rating on that device, and the right end is twice that limit or more. The marker is the result: a circle for good, a square for needs improvement, a triangle for poor. The band is the range of all runs.',
    terms: `${pagesMetrics.map(([key, label]) => `${label}: ${metricNames[key]}`).join('; ')}. Agentic browsing: passed/applicable checks for AI agents; Lighthouse does not score this category.`,
    footer: { summary: 'Raw summary JSON', history: 'History JSON', github: 'LoveIt on GitHub', demo: 'Live demo' },
    demo: 'https://hugoloveit.com/',
    history: {
      title: 'History',
      lede: count => `Mobile results of the last ${count} measured commits to master, oldest first. Hover for values, click to open the commit.`,
      upgrades: ' Vertical lines mark Lighthouse upgrades, which can affect results.',
      metrics: {
        performance: { title: 'Performance score', short: 'Perf', limit: good => `good from ${good}` },
        lcp: { title: 'Largest Contentful Paint', short: 'LCP', limit: good => `good up to ${good} ms` },
        tbt: { title: 'Total Blocking Time', short: 'TBT', limit: good => `good up to ${good} ms` },
        size: { title: 'Transferred size', short: 'Size' },
      },
      showTable: 'Show these results as a table',
      tableLabel: 'History as a table',
      date: 'Date',
      commit: 'Commit',
    },
  },
  'zh-cn': {
    title: 'LoveIt Lighthouse 报告',
    description: '在 LoveIt Hugo 主题示例站点上测得的 Lighthouse 结果。',
    selectLanguage: '选择语言',
    lede: runs => `示例站点的每个页面测量 ${runs} 次，展示性能得分最接近中位数的一次。`,
    commit: link => `提交 ${link}`,
    ciRun: id => `CI 运行 #${id}`,
    updated: time => `更新于 ${time}`,
    formFactors: chineseFormFactors,
    scores: { performance: '性能', accessibility: '无障碍', 'best-practices': '最佳做法', seo: 'SEO', agentic: '智能体浏览' },
    fullReport: '完整报告',
    reportFor: (name, formFactor) => `：${name}，${chineseFormFactors[formFactor]}`,
    sameScore: (score, runs) => `${runs} 次运行的性能得分均为 ${score}`,
    scoreRange: (range, runs) => `${runs} 次运行的性能得分为 ${range}`,
    columns: { metric: '指标', result: '结果', runs: '所有运行' },
    metricNames: chineseMetricNames,
    rating: { good: '（良好）', avg: '（需要改进）', poor: '（较差）' },
    readingTitle: '如何阅读横条',
    reading: '越靠左越好。中线为该设备的良好上限，最右端为上限的两倍及以上。标记为测量结果：圆形为良好，方形为需要改进，三角形为较差。色带为所有运行的范围。',
    terms: `${pagesMetrics.map(([key, label]) => `${label}：${chineseMetricNames[key]}（${metricNames[key]}）`).join('；')}。智能体浏览：面向 AI 智能体的检查，显示通过项数/适用项数；Lighthouse 不对该类别评分。`,
    footer: { summary: '原始汇总数据（JSON）', history: '历史数据（JSON）', github: 'GitHub 上的 LoveIt', demo: '在线演示' },
    demo: 'https://hugoloveit.com/zh-cn/',
    history: {
      title: '历史趋势',
      lede: count => `master 分支最近 ${count} 个已测量提交的移动设备结果，由旧到新。悬停查看数值，点击打开提交。`,
      upgrades: '竖线表示 Lighthouse 升级，可能影响结果。',
      metrics: {
        performance: { title: '性能得分', short: '性能', limit: good => `${good} 分及以上为良好` },
        lcp: { title: '最大内容绘制（LCP）', short: 'LCP', limit: good => `${good} ms 以内为良好` },
        tbt: { title: '总阻塞时间（TBT）', short: 'TBT', limit: good => `${good} ms 以内为良好` },
        size: { title: '传输大小', short: '大小' },
      },
      showTable: '以表格形式查看这些结果',
      tableLabel: '历史趋势表格',
      date: '日期',
      commit: '提交',
    },
  },
};

// The translation icon of the language menu, 文 and A, drawn here so the page
// needs no icon library.
const translateIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.5 2v3M2 5h11M10.5 5C9.6 9 6.8 12.3 2.5 14M4.5 5c.9 3.6 3 6.6 6 8.3M12 22l5-11.5L22 22M13.7 18h6.6"/></svg>';

const pagesStyle = `
    :root { color-scheme: light dark; --bg: #fff; --fg: #161209; --muted: #62626c; --line: #e4e4e8; --track: #e9e9ed; --link: #1d6f94; --good: #16794a; --avg: #a85a00; --poor: #c5302b; --s0: #1f5fd0; --s1: #a8399a; }
    @media (prefers-color-scheme: dark) {
      :root { --bg: #131417; --fg: #dcdce3; --muted: #a0a0ab; --line: #2d2f36; --track: #2d2f36; --link: #55bde2; --good: #4fc488; --avg: #f0a548; --poor: #f47f78; --s0: #4a86ee; --s1: #cf5fb4; }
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
    header { display: grid; grid-template-columns: 1fr auto; align-items: center; gap: 0.6rem; }
    header > :not(h1, .language) { grid-column: 1 / -1; }
    .language { position: relative; display: grid; place-items: center; width: 2.25rem; height: 2.25rem; margin-right: -0.4rem; }
    .language:hover { color: var(--link); }
    .language:has(:focus-visible) { outline: 2px solid var(--link); border-radius: 2px; }
    .language svg { width: 1.35rem; height: 1.35rem; fill: none; stroke: currentColor; stroke-width: 1.9; stroke-linecap: round; stroke-linejoin: round; }
    .language select { position: absolute; inset: 0; width: 100%; height: 100%; font: inherit; opacity: 0; cursor: pointer; }
    h1 { display: flex; align-items: center; gap: 0.75rem; font-size: clamp(1.35rem, 4.5vw, 2.1rem); line-height: 1.2; letter-spacing: -0.015em; text-wrap: balance; }
    h1 img { width: 1.35em; height: 1.35em; flex: none; }
    .lede { color: var(--muted); }
    .meta { display: flex; flex-wrap: wrap; gap: 0.2rem 1.5rem; padding: 0; margin: 0; list-style: none; font-size: 0.9rem; color: var(--muted); }
    h2 { margin: clamp(2rem, 5vw, 3rem) 0 0.9rem; font-size: clamp(1.2rem, 3vw, 1.3rem); line-height: 1.3; }
    .pages { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 26rem), 1fr)); gap: 1.25rem; }
    .page { padding: clamp(1rem, 3vw, 1.5rem); border: 1px solid var(--line); border-radius: 0.6rem; }
    .page-head { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 0.1rem 1rem; }
    h3 { font-size: 1.1rem; line-height: 1.4; }
    .page-head a { font-size: 0.92rem; }
    .path { flex-basis: 100%; font-size: 0.85rem; color: var(--muted); overflow-wrap: anywhere; }
    .scores { display: flex; flex-wrap: wrap; justify-content: center; gap: 1rem 0; margin: 1.35rem 0 0.9rem; text-align: center; }
    .scores > div { flex: 0 0 20%; display: flex; flex-direction: column-reverse; justify-content: flex-end; align-items: center; gap: 0.4rem; }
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
      .scores > div { flex-basis: 33%; }
    }
    @media (max-width: 23rem) {
      .plot { padding-inline: 0.6rem; }
    }
    .s0 { color: var(--s0); }
    .s1 { color: var(--s1); }
    .trends { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 26rem), 1fr)); gap: 2rem 2.5rem; margin-top: 1.5rem; }
    .trend { margin: 0; min-width: 0; }
    .trend figcaption { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 0.1rem 1rem; }
    .trend h3 { font-size: 1rem; }
    .latest { display: flex; flex-wrap: wrap; gap: 0 1rem; font-size: 0.85rem; color: var(--muted); font-variant-numeric: tabular-nums; }
    .latest b { color: var(--fg); font-weight: 600; }
    .latest i { display: inline-block; width: 1rem; height: 2px; margin-right: 0.4rem; vertical-align: 0.28em; background: currentColor; }
    .chart { position: relative; height: 9rem; margin: 1.75rem 0.4rem 0 2.6rem; }
    .chart svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; fill: none; stroke: currentColor; }
    .chart path { stroke-width: 2; stroke-linejoin: round; stroke-linecap: round; vector-effect: non-scaling-stroke; }
    .chart .grid { stroke: var(--line); stroke-width: 1; }
    .chart .limit, .chart .upgrade { stroke: var(--muted); stroke-width: 1.5; stroke-linecap: butt; stroke-dasharray: 6 4; }
    .tick, .label { position: absolute; font-size: 0.75rem; line-height: 1; color: var(--muted); white-space: nowrap; font-variant-numeric: tabular-nums; }
    .tick { right: calc(100% + 0.5rem); translate: 0 -50%; }
    .limit-label { left: 0; padding: 0.15rem 0.25rem 0.15rem 0; translate: 0 calc(-100% - 2px); }
    .upgrade-label { top: -1.1rem; }
    .dot { position: absolute; width: 12px; height: 12px; margin: -6px; border: 2px solid var(--bg); border-radius: 50%; background: currentColor; }
    .hits { position: absolute; inset: 0; display: flex; }
    .hits a { position: relative; flex: 1; color: inherit; text-decoration: none; }
    .hits a:hover::before { content: ""; position: absolute; inset: 0 auto 0 50%; width: 1px; background: var(--muted); }
    .hits a:hover::after { content: attr(data-tip); position: absolute; z-index: 2; top: 0.4rem; left: calc(50% + 0.6rem); padding: 0.45rem 0.65rem; border: 1px solid var(--line); border-radius: 0.35rem; background: var(--bg); color: var(--fg); font-size: 0.8rem; line-height: 1.45; white-space: pre; font-variant-numeric: tabular-nums; pointer-events: none; }
    .hits a.end:hover::after { left: auto; right: calc(50% + 0.6rem); }
    @media (hover: none) { .hits { display: none; } }
    .dates { display: flex; justify-content: space-between; margin: 0.5rem 0.4rem 0 2.6rem; font-size: 0.75rem; color: var(--muted); font-variant-numeric: tabular-nums; }
    .log { margin-top: 1.5rem; }
    .log summary { width: fit-content; color: var(--link); cursor: pointer; }
    .log summary:focus-visible, .log > div:focus-visible { outline: 2px solid var(--link); outline-offset: 3px; border-radius: 2px; }
    .log > div { overflow-x: auto; }
    .log table { table-layout: auto; font-size: 0.85rem; }
    .log :is(th, td):is(th, td) { width: auto; padding: 0.35rem 0.6rem; }
    .log thead :is(th, td) { border-top: 0; }
    .log td.num { font-weight: 400; }
    .notes { display: grid; gap: 0.5rem; margin-top: clamp(2rem, 5vw, 3rem); font-size: 0.9rem; color: var(--muted); }
    .notes h2 { margin: 0; font-size: 1rem; color: var(--fg); }
    footer { display: flex; flex-wrap: wrap; gap: 0.3rem 1.5rem; margin-top: 2rem; padding-top: 1.1rem; border-top: 1px solid var(--line); font-size: 0.9rem; }
`;

// The history charts plot the mobile results of at most this many commits, so
// the page stays small; lighthouse/history.json keeps every commit.
const historyShown = 60;
// Their titles are in each language's `history.metrics`.
const trendMetrics = [
  { key: 'performance', get: page => page.scores.performance, text: value => String(Math.round(value)), score: true, good: 90 },
  { key: 'lcp', get: page => page.metrics.lcp, text: ms, good: pagesLimits.mobile.lcp[0] },
  { key: 'tbt', get: page => page.metrics.tbt, text: ms, good: pagesLimits.mobile.tbt[0] },
  { key: 'size', get: page => page.transfer.total / 1024, text: value => `${Math.round(value)} KiB` },
];

// The smallest "round" number from `value` up whose half is round too, for an
// axis labelled at zero, the middle and the top.
function axisTop(value) {
  if (!(value > 0)) return 1;
  const power = 10 ** Math.floor(Math.log10(value));
  return [1, 2, 3, 4, 5, 6, 8, 10].find(step => step * power >= value) * power;
}

// Renders the history section from lighthouse/history.json's entries, oldest
// first: one chart per metric with a line per page, then the same values as a
// table. The charts need no script: each commit has a column that shows its
// values on hover and links to the commit. `text` is the language's text.
function renderHistory(history, commitUrl, text) {
  const shown = history.slice(-historyShown);
  if (shown.length < 2) return [];
  const names = [...new Set(shown.flatMap(entry => entry.lighthouse.map(page => page.name)))];
  const pageOf = (entry, name) => entry.lighthouse.find(page => page.name === name);
  const valueOf = (metric, entry, name) => {
    const page = pageOf(entry, name);
    const value = page ? metric.get(page) : null;
    return isFiniteNumber(value) ? value : null;
  };
  const day = entry => escapeHtml(entry.date.slice(0, 10));
  const round = number => Number(number.toFixed(2));
  const x = index => round((index + 0.5) / shown.length * 100);
  // A dashed line between two commits measured with different versions.
  const upgrades = shown.flatMap((entry, index) => (
    index && entry.lighthouseVersion && entry.lighthouseVersion !== shown[index - 1].lighthouseVersion
      ? [{ at: round(index / shown.length * 100), version: escapeHtml(entry.lighthouseVersion) }]
      : []
  ));

  const renderChart = metric => {
    const values = shown.flatMap(entry => names.map(name => valueOf(metric, entry, name))).filter(isFiniteNumber);
    if (!values.length) return [];
    const bottom = metric.score ? Math.min(80, Math.floor(Math.min(...values) / 10) * 10) : 0;
    const top = metric.score ? 100 : axisTop(Math.max(...values));
    const y = value => round((top - value) / (top - bottom) * 100);
    const line = name => {
      let path = '';
      let drawing = false;
      for (const [index, entry] of shown.entries()) {
        const value = valueOf(metric, entry, name);
        if (value !== null) path += `${drawing ? 'L' : 'M'}${x(index)} ${y(value)}`;
        drawing = value !== null;
      }
      return path;
    };
    const ticks = [top, (top + bottom) / 2, bottom];
    const limit = metric.good !== undefined && metric.good <= top;
    const last = shown.length - 1;
    const latest = names.map((name, index) => ({ name: escapeHtml(name), index, value: valueOf(metric, shown[last], name) }))
      .filter(item => item.value !== null);
    const hits = shown.map((entry, index) => {
      const lines = names.map(name => {
        const value = valueOf(metric, entry, name);
        return `${name} ${value === null ? '–' : metric.text(value)}`;
      });
      const tip = escapeHtml([`${entry.date.slice(0, 10)}  ${entry.commit.slice(0, 7)}`, ...lines].join('\n')).replaceAll('\n', '&#10;');
      return `<a${index * 2 >= shown.length ? ' class="end"' : ''} href="${commitUrl(entry.commit)}" tabindex="-1" data-tip="${tip}"></a>`;
    });
    return [
      '      <figure class="trend">',
      '        <figcaption>',
      `          <h3>${text.metrics[metric.key].title}</h3>`,
      `          <span class="latest">${latest.map(item => `<span><i class="s${item.index}"></i>${item.name} <b>${metric.text(item.value)}</b></span>`).join('')}</span>`,
      '        </figcaption>',
      '        <div class="chart" aria-hidden="true">',
      ...ticks.map(tick => `          <span class="tick" style="top:${y(tick)}%">${round(tick)}</span>`),
      '          <svg viewBox="0 0 100 100" preserveAspectRatio="none">',
      `            <path class="grid" d="${ticks.map(tick => `M0 ${y(tick)}H100`).join('')}"/>`,
      ...(limit ? [`            <path class="limit" d="M0 ${y(metric.good)}H100"/>`] : []),
      ...upgrades.map(({ at }) => `            <path class="upgrade" d="M${at} 0V100"/>`),
      ...names.map((name, index) => `            <path class="s${index}" d="${line(name)}"/>`),
      '          </svg>',
      ...(limit ? [`          <span class="label limit-label" style="top:${y(metric.good)}%">${text.metrics[metric.key].limit(metric.good)}</span>`] : []),
      ...upgrades.map(({ at, version }) => `          <span class="label upgrade-label" style="${at > 50 ? `right:${round(100 - at)}%` : `left:${at}%`}">Lighthouse ${version}</span>`),
      ...latest.map(item => `          <span class="dot s${item.index}" style="left:${x(last)}%;top:${y(item.value)}%"></span>`),
      `          <div class="hits">${hits.join('')}</div>`,
      '        </div>',
      `        <div class="dates" aria-hidden="true"><span>${day(shown[0])}</span><span>${day(shown[last])}</span></div>`,
      '      </figure>',
    ];
  };

  const cells = entry => names.flatMap(name => trendMetrics.map(metric => {
    const value = valueOf(metric, entry, name);
    return `<td class="num">${value === null ? '–' : metric.text(value)}</td>`;
  })).join('');
  return [
    `    <h2 id="history">${text.title}</h2>`,
    `    <p class="lede">${text.lede(shown.length)}${upgrades.length ? text.upgrades : ''}</p>`,
    '    <div class="trends">',
    ...trendMetrics.flatMap(renderChart),
    '    </div>',
    '    <details class="log">',
    `      <summary>${text.showTable}</summary>`,
    `      <div tabindex="0" role="region" aria-label="${text.tableLabel}">`,
    '        <table>',
    '          <thead>',
    `            <tr><td colspan="3"></td>${names.map(name => `<th scope="colgroup" colspan="${trendMetrics.length}">${escapeHtml(name)}</th>`).join('')}</tr>`,
    `            <tr><th scope="col">${text.date}</th><th scope="col">${text.commit}</th><th scope="col">Lighthouse</th>${names.map(() => trendMetrics.map(metric => `<th scope="col" class="num">${text.metrics[metric.key].short}</th>`).join('')).join('')}</tr>`,
    '          </thead>',
    '          <tbody>',
    ...shown.toReversed().map(entry => `            <tr><td>${day(entry)}</td><th scope="row"><a href="${commitUrl(entry.commit)}"><code>${escapeHtml(entry.commit.slice(0, 7))}</code></a></th><td>${entry.lighthouseVersion ? escapeHtml(entry.lighthouseVersion) : '–'}</td>${cells(entry)}</tr>`),
    '          </tbody>',
    '        </table>',
    '      </div>',
    '    </details>',
  ];
}

// Renders a self-contained index.html for the GitHub Pages site that publishes
// a CI run's Lighthouse reports, in one of `pagesLanguages`; it belongs in
// that language's directory. Uses relative links to ./lighthouse/*.html, that
// language's copy of the reports, so it works under any GitHub Pages base path
// or custom domain. `logo` is the SVG source of the tab icon and header logo,
// inlined because the publish workflow only accepts a fixed list of files.
// `history` holds the entries of lighthouse/history.json, which only the
// publish workflow has.
export function renderPagesIndex(summary, { repository = 'dillonzq/LoveIt', sha = '', runId = '', generatedAt = '', logo = '', history = [], language = 'en' } = {}) {
  if (!Object.hasOwn(pagesLanguages, language)) throw new Error(`Unknown Pages language: ${language}`);
  const t = pagesText[language];
  // The site's root from this language's directory, where the JSON files are.
  const home = pagesLanguages[language].dir ? '../' : '';
  const safeRepo = /^[\w.-]+\/[\w.-]+$/.test(repository) ? repository : 'dillonzq/LoveIt';
  const safeSha = /^[0-9a-f]{7,40}$/i.test(sha) ? sha : '';
  const safeRunId = /^\d+$/.test(String(runId)) ? String(runId) : '';
  const runs = escapeHtml(summary.lighthouseRuns);
  const logoUri = logo ? `data:image/svg+xml;base64,${Buffer.from(logo).toString('base64')}` : '';
  const meta = [];
  if (safeSha) {
    meta.push(t.commit(`<a href="https://github.com/${safeRepo}/commit/${safeSha}"><code>${safeSha.slice(0, 7)}</code></a>`));
  }
  if (safeRunId) {
    meta.push(`<a href="https://github.com/${safeRepo}/actions/runs/${safeRunId}">${t.ciRun(safeRunId)}</a>`);
  }
  if (summary.lighthouseVersion) meta.push(`Lighthouse <code>${escapeHtml(summary.lighthouseVersion)}</code>`);
  if (summary.build?.hugo) meta.push(`Hugo <code>${escapeHtml(summary.build.hugo)}</code>`);
  if (generatedAt) meta.push(t.updated(escapeHtml(generatedAt)));
  // Each language by its own name, in its own language.
  const languageOptions = Object.entries(pagesLanguages).map(([key, { dir, lang, label }]) => (
    `<option value="${home}${dir}index.html" lang="${lang}"${key === language ? ' selected' : ''}>${label}</option>`
  ));

  const renderScore = (label, value, text) => {
    if (!isFiniteNumber(value)) return `          <div><dt>${label}</dt><dd>–</dd></div>`;
    const rounded = Math.round(value);
    return `          <div><dt>${label}</dt><dd class="${scoreRating(rounded)}"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29"/><circle cx="32" cy="32" r="29" pathLength="100" stroke-dasharray="${rounded} 100"/></svg>${text ?? rounded}</dd></div>`;
  };

  const renderMetric = ([key, label], page, formFactor) => {
    const heading = `<th scope="row"><abbr title="${t.metricNames[key]}">${label}</abbr></th>`;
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
      `<td class="num ${rating}">${digits(value)}${unit}<span class="sr">${t.rating[rating]}</span></td>`,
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
        ? t.sameScore(Math.round(perf.min), runs)
        : t.scoreRange(perfRange, runs);
    }
    return [
      '      <article class="page">',
      '        <div class="page-head">',
      `          <h3>${name}</h3>`,
      `          <a href="${href}">${t.fullReport}<span class="sr">${t.reportFor(name, formFactor)}</span></a>`,
      ...(pathname ? [`          <p class="path"><code>${escapeHtml(pathname)}</code></p>`] : []),
      '        </div>',
      '        <dl class="scores">',
      ...pagesScores.map(key => renderScore(t.scores[key], page.scores?.[key])),
      page.agentic
        ? renderScore(t.scores.agentic, agenticPercent(page.agentic), `${page.agentic.passed}/${page.agentic.total}`)
        : renderScore(t.scores.agentic, null),
      '        </dl>',
      ...(runsNote ? [`        <p class="runs">${runsNote}</p>`] : []),
      '        <table>',
      '          <thead>',
      `            <tr><th scope="col">${t.columns.metric}</th><th scope="col" class="num">${t.columns.result}</th><td class="plot"></td><th scope="col" class="num">${t.columns.runs}</th></tr>`,
      '          </thead>',
      '          <tbody>',
      ...pagesMetrics.map(item => renderMetric(item, page, formFactor)),
      '          </tbody>',
      '        </table>',
      '      </article>',
    ].join('\n');
  };

  const renderSection = (formFactor, list) => {
    if (!list?.length) return [];
    return [
      `    <h2>${t.formFactors[formFactor]}</h2>`,
      '    <div class="pages">',
      ...list.map(page => renderPage(page, formFactor)),
      '    </div>',
    ];
  };

  return [
    '<!DOCTYPE html>',
    `<html lang="${pagesLanguages[language].lang}">`,
    '<head>',
    '  <meta charset="utf-8">',
    '  <meta name="viewport" content="width=device-width, initial-scale=1">',
    `  <title>${t.title}</title>`,
    `  <meta name="description" content="${t.description}">`,
    ...(logoUri ? [`  <link rel="icon" type="image/svg+xml" href="${logoUri}">`] : []),
    `  <style>${pagesStyle}  </style>`,
    '</head>',
    '<body>',
    '  <main>',
    '    <header>',
    `      <h1>${logoUri ? `<img src="${logoUri}" alt="" width="46" height="46">` : ''}${t.title}</h1>`,
    // Like the theme's language menu: a native list, invisible over the icon. The
    // reset keeps this page's language selected for a reader who comes back.
    `      <form class="language">${translateIcon}<select title="${t.selectLanguage}" autocomplete="off" onchange="location = this.value; this.form.reset()">${languageOptions.join('')}</select></form>`,
    `      <p class="lede">${t.lede(runs)}</p>`,
    ...(meta.length ? ['      <ul class="meta">', ...meta.map(item => `        <li>${item}</li>`), '      </ul>'] : []),
    '    </header>',
    ...renderSection('mobile', summary.lighthouse),
    ...renderSection('desktop', summary.lighthouseDesktop),
    ...renderHistory(history, commit => `https://github.com/${safeRepo}/commit/${encodeURIComponent(commit)}`, t.history),
    '    <section class="notes">',
    `      <h2>${t.readingTitle}</h2>`,
    `      <p>${t.reading}</p>`,
    `      <p>${t.terms}</p>`,
    '    </section>',
    '    <footer>',
    `      <a href="${home}lighthouse/summary.json">${t.footer.summary}</a>`,
    ...(history.length ? [`      <a href="${home}lighthouse/history.json">${t.footer.history}</a>`] : []),
    `      <a href="https://github.com/${safeRepo}">${t.footer.github}</a>`,
    `      <a href="${t.demo}">${t.footer.demo}</a>`,
    '    </footer>',
    '  </main>',
    '</body>',
    '</html>',
    '',
  ].join('\n');
}

// Renders the index page of every language of the Pages site, keyed by its
// path in the site, such as zh-cn/index.html.
export function renderPagesIndexes(summary, options = {}) {
  return Object.fromEntries(Object.entries(pagesLanguages).map(([language, { dir }]) => (
    [`${dir}index.html`, renderPagesIndex(summary, { ...options, language })]
  )));
}
