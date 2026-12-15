// Keeps the Lighthouse results of every measured master commit in
// lighthouse/history.json on the GitHub Pages site, because CI artifacts
// expire after 90 days. The published file is the only copy: each publish
// reads it, adds what is missing and publishes it again, and the workflow runs
// one publish at a time.
//
// What is missing is not only the commit being published. A commit whose
// publish was skipped (master had moved on) or failed, or that the copy the CDN
// still serves lacks, is added from its CI run's `metrics` artifact. The same
// way fills the file the first time.
import { readFromZip, trustedRuns } from './metrics-baseline.mjs';
import { summaryProblems, summaryTextProblems } from './metrics-compare.mjs';

export const HISTORY_FILE = 'lighthouse/history.json';
const schema = 1;
const ciWorkflow = 'ci.yml';
const metricsArtifact = 'metrics';
const maxArtifactBytes = 200 * 1024 * 1024;
const maxSummaryBytes = 1024 * 1024;

const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const isRunId = value => Number.isSafeInteger(value) && value > 0;
const isSha = value => typeof value === 'string' && /^[0-9a-f]{40}$/.test(value);
const isDate = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(value);
const isVersion = value => typeof value === 'string' && /^\d+\.\d+\.\d+$/.test(value);

const isEntry = entry => isObject(entry) && isRunId(entry.runId) && isSha(entry.commit) && isDate(entry.date)
  && (entry.lighthouseVersion === null || isVersion(entry.lighthouseVersion))
  && [entry.lighthouse, entry.lighthouseDesktop].every(list => Array.isArray(list)
    && list.every(page => isObject(page) && typeof page.name === 'string' && [page.scores, page.metrics, page.transfer].every(isObject)));

// One entry of the history: the results of summary.json that are worth
// following over time, rounded to what the reports show. Throws when the next
// publish could not read it back.
export function historyEntry(summary, { runId, commit, date }) {
  const round = (value, digits) => value === null || value === undefined ? null : Number(value.toFixed(digits));
  const pages = list => list.map(({ name, scores, agentic, metrics, transfer, requests }) => ({
    name,
    scores,
    agentic: agentic ?? null,
    metrics: Object.fromEntries(['fcp', 'lcp', 'tbt', 'cls', 'si'].map(key => [key, round(metrics[key], key === 'cls' ? 4 : 0)])),
    transfer: { total: transfer.total },
    requests,
  }));
  const entry = {
    runId,
    commit,
    date,
    lighthouseVersion: isVersion(summary.lighthouseVersion) ? summary.lighthouseVersion : null,
    lighthouse: pages(summary.lighthouse),
    lighthouseDesktop: pages(summary.lighthouseDesktop ?? []),
  };
  if (!isEntry(entry)) throw new Error(`the results of run ${runId} (commit ${commit}, ${date}) make no valid history entry`);
  return entry;
}

// Returns the entries of a published history file. Throws on anything else:
// publishing would replace the file, and with it results CI no longer has.
export function parseHistory(text) {
  const data = JSON.parse(text);
  if (!isObject(data) || data.schema !== schema || !Array.isArray(data.entries)) throw new Error('unexpected format');
  const bad = data.entries.findIndex(entry => !isEntry(entry));
  if (bad !== -1) throw new Error(`entry ${bad} is not valid`);
  return data.entries;
}

// One entry per line, so the file stays readable and compact.
export const stringifyHistory = entries => `{"schema":${schema},"entries":[\n${entries.map(entry => JSON.stringify(entry)).join(',\n')}\n]}\n`;

// Joins lists of entries into one, oldest first, with one entry per run; of
// two for the same run the later list wins. Run ids grow with time.
export const mergeHistory = (...lists) => [...new Map(lists.flat().map(entry => [entry.runId, entry])).values()]
  .sort((a, b) => a.runId - b.runId);

// Reads the history from the live Pages site. It is empty when the repository
// has no Pages site or the site has no history yet; any other failure throws.
export async function publishedHistory({ api, repository, fetchImpl = fetch, sleep = ms => new Promise(resolve => setTimeout(resolve, ms)) }) {
  let site;
  try {
    site = (await api.request(`/repos/${repository}/pages`)).html_url;
  } catch (error) {
    if (error.status === 404) return [];
    throw error;
  }
  const url = new URL(HISTORY_FILE, site.endsWith('/') ? site : `${site}/`);
  let problem;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    if (attempt > 1) await sleep(attempt * 5000);
    try {
      const response = await fetchImpl(url, { signal: AbortSignal.timeout(60_000) });
      if (response.status === 404) return [];
      if (response.ok) return parseHistory(await response.text());
      problem = `HTTP ${response.status}`;
    } catch (error) {
      problem = error.message;
    }
  }
  throw new Error(`Cannot read the published history at ${url}: ${problem}. Publishing without it would drop older results; re-run the workflow.`);
}

// Returns entries for the newest successful master CI runs (up to 100) that
// `known` lacks, read from their `metrics` artifacts, newest first. A run that
// cannot be read is logged and tried again by the next publish, as are the
// runs left when `signal` aborts, which also ends a download in progress.
export async function missingEntries({ api, repository, defaultBranch, known, signal = AbortSignal.timeout(5 * 60_000), readZip = readFromZip, log = () => {} }) {
  let listed;
  try {
    ({ workflow_runs: listed = [] } = await api.request(
      `/repos/${repository}/actions/workflows/${ciWorkflow}/runs?branch=${encodeURIComponent(defaultBranch)}&event=push&status=success&per_page=100`,
      { signal },
    ));
  } catch (error) {
    if (!signal.aborted) throw error;
    log('::warning::Listing the CI runs took too long; the next publish fills in the Lighthouse history.');
    return [];
  }
  const runs = trustedRuns(listed, { repository, branch: defaultBranch, workflows: [ciWorkflow] })
    .filter(run => run.status === 'completed' && run.conclusion === 'success' && !known.has(run.id));
  const entries = [];
  for (const [index, run] of runs.entries()) {
    if (signal.aborted) {
      log(`Left ${runs.length - index} older runs for the next publish.`);
      break;
    }
    try {
      const { artifacts = [] } = await api.request(`/repos/${repository}/actions/runs/${run.id}/artifacts?name=${metricsArtifact}&per_page=100`, { signal });
      // A re-run adds another artifact of the same name; use the newest.
      const [artifact] = artifacts
        .filter(item => item.name === metricsArtifact && !item.expired && item.size_in_bytes <= maxArtifactBytes)
        .sort((a, b) => b.id - a.id);
      // Runs from before the metrics were recorded have none.
      if (!artifact) continue;
      const zip = await api.request(`/repos/${repository}/actions/artifacts/${artifact.id}/zip`, { binary: true, signal });
      const summary = JSON.parse(readZip(zip, 'summary.json', { maxBytes: maxSummaryBytes }).toString('utf8'));
      const problems = summaryProblems(summary);
      if (!problems.length) problems.push(...summaryTextProblems(summary));
      if (problems.length) throw new Error(`unexpected summary.json (${problems[0]})`);
      entries.push(historyEntry(summary, { runId: run.id, commit: run.head_sha, date: run.created_at }));
    } catch (error) {
      log(`::warning::Run ${run.id} (${run.head_sha.slice(0, 7)}) is missing from the Lighthouse history: ${error.message.split('\n')[0]}`);
    }
  }
  return entries;
}

// The complete history for a publish of `summary`, measured by run `runId`.
export async function updatedHistory({ api, repository, defaultBranch, summary, runId, fetchImpl, sleep, readZip, log }) {
  const published = await publishedHistory({ api, repository, fetchImpl, sleep });
  const run = await api.request(`/repos/${repository}/actions/runs/${runId}`);
  // Always from this publish's results: a re-run may have measured it again.
  const current = historyEntry(summary, { runId, commit: run.head_sha, date: run.created_at });
  const known = new Set([...published, current].map(entry => entry.runId));
  const missing = await missingEntries({ api, repository, defaultBranch, known, readZip, log });
  return mergeHistory(published, missing, [current]);
}
