// Resolves the latest successful push CI run for the default branch HEAD and
// extracts its validated Lighthouse Pages bundle for GitHub Pages deployment.
// Then adds the results to the history of earlier commits and renders the index
// page again with it (scripts/lighthouse-history.mjs).
//
// Runs inside `prepare` (without entering `github-pages`), and again with
// `--verify` inside the `deploy` job right before `deploy-pages`. The workflow
// runs one publish at a time. So:
// - `workflow_run` verifies default-branch HEAD and skips when a newer
//   completed+successful CI attempt or newer same-SHA CI run already exists;
// - `workflow_dispatch` (restricted to the default-branch ref) republishes the
//   latest successful CI attempt for the current default-branch HEAD;
// - missing/expired artifacts on the newest successful attempt fail closed
//   instead of rolling back to an older attempt or run;
// - `--verify` prevents deploying a stale prepared artifact if HEAD or CI
//   advanced while `deploy` waited for an environment protection rule;
// - skipped runs exit cleanly before `deploy` ever enters `github-pages`.
//
//   GITHUB_TOKEN=… GITHUB_REPOSITORY=owner/repo node scripts/lighthouse-pages.mjs
//   GITHUB_TOKEN=… GITHUB_REPOSITORY=owner/repo node scripts/lighthouse-pages.mjs --verify
import { appendFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HISTORY_FILE, stringifyHistory, updatedHistory } from './lighthouse-history.mjs';
import { githubApi, readFromZip } from './metrics-baseline.mjs';
import { pagesLanguages, renderPagesIndexes } from './metrics-report.mjs';
import { root } from './tools.mjs';

const ciWorkflow = '.github/workflows/ci.yml';
const artifactPrefix = 'lighthouse-pages-attempt-';
const artifactNamePattern = /^lighthouse-pages-attempt-[1-9]\d*$/;
// The Metrics job as the jobs API names it: ci.yml's `metrics` job calling
// metrics.yml's `metrics` job.
const metricsJobs = ['metrics / metrics', 'metrics'];
const maxArtifactBytes = 200 * 1024 * 1024;
const maxFileBytes = 25 * 1024 * 1024;
// GitHub's filtered workflow-runs API returns at most 1,000 results (10 × 100),
// so fail closed at 10 pages across all paginated listings.
const maxPages = 10;

// Expected files in the static Pages bundle: in the directory of each
// language, its index page and its copy of the reports, which mirror
// scripts/metrics.mjs's Lighthouse pages; then the summary they all share.
const reportFiles = ['home-mobile', 'home-desktop', 'post-mobile', 'post-desktop'];
export const EXPECTED_FILES = Object.freeze([
  ...Object.values(pagesLanguages).flatMap(({ dir }) => [
    `${dir}index.html`,
    ...reportFiles.map(name => `${dir}lighthouse/${name}.html`),
  ]),
  'lighthouse/summary.json',
]);

const isSha = value => typeof value === 'string' && /^[0-9a-f]{40}$/.test(value);
const isRepository = value => typeof value === 'string' && /^[\w.-]+\/[\w.-]+$/.test(value);
const isWorkflowPath = value => String(value || '').split('@')[0] === ciWorkflow;
const parsePositiveInt = (value, label) => {
  const text = String(value ?? '').trim();
  if (!/^[1-9]\d*$/.test(text)) throw new Error(`Invalid ${label}: ${value}`);
  const parsed = Number(text);
  if (!Number.isSafeInteger(parsed)) throw new Error(`Invalid ${label}: ${value}`);
  return parsed;
};

function isTrustedMasterRunOrigin(run, { repository, defaultBranch }) {
  return Boolean(run)
    && isWorkflowPath(run.path)
    && run.event === 'push'
    && run.head_branch === defaultBranch
    && run.head_repository?.full_name === repository
    && Number.isSafeInteger(run.id) && run.id > 0
    && isSha(run.head_sha);
}

function isTrustedSuccessfulMasterRun(run, { repository, defaultBranch }) {
  return isTrustedMasterRunOrigin(run, { repository, defaultBranch })
    && run.status === 'completed'
    && run.conclusion === 'success';
}

async function paginate(fetchPage, field, max, limitMessage) {
  const items = [];
  let expectedTotal = null;
  for (let page = 1; page <= max; page += 1) {
    const response = await fetchPage(page);
    if (!response || !Array.isArray(response[field])) {
      throw new Error(`Unexpected GitHub API response: missing "${field}" array on page ${page}.`);
    }
    if (!Number.isSafeInteger(response.total_count) || response.total_count < 0) {
      throw new Error(`Unexpected GitHub API response: missing or invalid total_count for "${field}" on page ${page}.`);
    }
    if (expectedTotal === null) expectedTotal = response.total_count;
    else if (response.total_count !== expectedTotal) {
      throw new Error(`Inconsistent GitHub API response for "${field}": total_count changed from ${expectedTotal} to ${response.total_count} on page ${page}.`);
    }
    if (expectedTotal > max * 100) throw new Error(limitMessage);
    const batch = response[field];
    items.push(...batch);
    if (items.length > expectedTotal) {
      throw new Error(`Inconsistent GitHub API response for "${field}": received ${items.length} items for total_count=${expectedTotal}.`);
    }
    if (batch.length < 100 || items.length === expectedTotal) {
      if (items.length !== expectedTotal) {
        throw new Error(`Incomplete GitHub API response for "${field}": got ${items.length} of ${expectedTotal}.`);
      }
      return items;
    }
  }
  throw new Error(limitMessage);
}

// Finds the unexpired `lighthouse-pages-attempt-<n>` artifact uploaded by the
// Metrics job that supplied `job`'s result. Handles partial CI reruns where an
// earlier successful Metrics job is reused by a later run attempt (same `started_at`).
function artifactForJob(metricsJobList, job, usable) {
  if (job?.status !== 'completed' || job.conclusion !== 'success' || !job.started_at) return null;
  const names = new Set(
    metricsJobList
      .filter(item => item.started_at === job.started_at)
      .map(item => `${artifactPrefix}${item.run_attempt}`),
  );
  return usable.find(item => names.has(item.name)) ?? null;
}

// Finds the newest completed+successful CI attempt of `runId` FIRST (checking
// `/actions/runs/{id}/attempts/{n}` from `knownAttempt` downward), and THEN
// resolves the artifact from the Metrics job that supplied that attempt's
// result. If that newest successful attempt's artifact is missing or expired,
// returns `{ ..., artifact: null }` instead of falling back to an older attempt.
export async function findLatestSuccessfulAttempt({
  api, repository, defaultBranch, headSha = '', runId, knownAttempt = 1,
}) {
  const maxAttempt = Number.isSafeInteger(knownAttempt) && knownAttempt > 0 ? knownAttempt : 1;
  let winning = null;
  for (let attempt = maxAttempt; attempt >= 1; attempt -= 1) {
    const attemptRun = await api.request(`/repos/${repository}/actions/runs/${runId}/attempts/${attempt}`);
    if (isTrustedSuccessfulMasterRun(attemptRun, { repository, defaultBranch })
      && (!headSha || attemptRun.head_sha === headSha)) {
      winning = { attempt, run: attemptRun };
      break;
    }
  }
  if (!winning) return null;

  const artifacts = await paginate(
    page => api.request(`/repos/${repository}/actions/runs/${runId}/artifacts?per_page=100&page=${page}`),
    'artifacts',
    maxPages,
    `CI run ${runId} exceeded ${maxPages * 100} artifacts.`,
  );
  const usable = artifacts
    .filter(item => artifactNamePattern.test(item?.name || '') && !item.expired && Number.isSafeInteger(item.id) && item.id > 0 && item.size_in_bytes <= maxArtifactBytes)
    .sort((a, b) => b.id - a.id);

  const allJobs = (await paginate(
    page => api.request(`/repos/${repository}/actions/runs/${runId}/jobs?filter=all&per_page=100&page=${page}`),
    'jobs',
    maxPages,
    `CI run ${runId} exceeded ${maxPages * 100} jobs.`,
  )).filter(item => Number.isSafeInteger(item.run_attempt) && item.run_attempt > 0);

  const metricsJobList = allJobs
    .filter(item => metricsJobs.includes(item.name))
    .sort((a, b) => b.run_attempt - a.run_attempt);
  const job = metricsJobList.find(item => item.run_attempt <= winning.attempt) ?? null;
  const artifact = artifactForJob(metricsJobList, job, usable);
  return { runId, runSha: winning.run.head_sha, attempt: winning.attempt, artifact };
}

async function headShaOf({ api, repository, defaultBranch }) {
  const ref = await api.request(`/repos/${repository}/git/ref/heads/${encodeURIComponent(defaultBranch)}`);
  if (!isSha(ref?.object?.sha)) throw new Error(`Cannot read HEAD SHA of ${defaultBranch}`);
  return ref.object.sha;
}

// Finds the newest push CI run (>= `minRunId`) on `headSha` that has a
// completed+successful attempt, stopping at the very first such run even if its
// artifact is missing/expired so callers never roll back to an older run.
async function findLatestHeadBundle({ api, repository, defaultBranch, headSha, minRunId = 1 }) {
  const runs = await paginate(
    page => api.request(
      `/repos/${repository}/actions/workflows/ci.yml/runs?branch=${encodeURIComponent(defaultBranch)}&event=push&head_sha=${headSha}&per_page=100&page=${page}`,
    ),
    'workflow_runs',
    maxPages,
    `Too many CI runs for ${headSha} to resolve the latest Pages bundle safely.`,
  );
  const eligible = runs
    .filter(run => isTrustedMasterRunOrigin(run, { repository, defaultBranch }) && run.head_sha === headSha && run.id >= minRunId)
    .sort((a, b) => b.id - a.id);

  for (const run of eligible) {
    const latest = await findLatestSuccessfulAttempt({
      api, repository, defaultBranch, headSha, runId: run.id, knownAttempt: run.run_attempt,
    });
    if (latest) return latest;
  }
  return null;
}

// Resolves the latest eligible CI run and immutable artifact id for the
// default-branch HEAD. `verifyPublish` revalidates the choice inside the
// `deploy` job immediately before deployment.
export async function resolvePublish({ api, repository, defaultBranch, eventName, workflowRun = null }) {
  if (!isRepository(repository)) throw new Error('Set GITHUB_REPOSITORY to owner/repo');
  if (!defaultBranch || !/^[\w./-]+$/.test(defaultBranch)) throw new Error(`Invalid default branch: ${defaultBranch}`);
  if (eventName !== 'workflow_run' && eventName !== 'workflow_dispatch') {
    throw new Error(`Unsupported event: ${eventName || 'unknown'}`);
  }

  if (eventName === 'workflow_run') {
    if (!isWorkflowPath(workflowRun?.path)) {
      return { skip: true, reason: `workflow_run from ${workflowRun?.path || 'unknown'}` };
    }
    if (!isTrustedSuccessfulMasterRun(workflowRun, { repository, defaultBranch })) {
      return { skip: true, reason: `workflow_run ${workflowRun?.id || 'unknown'} is not a successful push on ${defaultBranch}` };
    }
  }

  const headSha = await headShaOf({ api, repository, defaultBranch });
  if (eventName === 'workflow_run' && workflowRun.head_sha !== headSha) {
    return { skip: true, reason: `older ${defaultBranch} run ${workflowRun.id} (${workflowRun.head_sha}); ${defaultBranch} is at ${headSha}` };
  }

  const latest = await findLatestHeadBundle({
    api,
    repository,
    defaultBranch,
    headSha,
    minRunId: eventName === 'workflow_run' ? workflowRun.id : 1,
  });

  if (eventName === 'workflow_run') {
    if (!latest) {
      throw new Error(`No successful ${defaultBranch} CI run >= ${workflowRun.id} found for ${headSha.slice(0, 7)}.`);
    }
    if (latest.runId > workflowRun.id) {
      return {
        skip: true,
        reason: `superseded by newer CI run ${latest.runId} attempt ${latest.attempt} for ${headSha}`,
      };
    }
    if (Number.isSafeInteger(workflowRun.run_attempt)) {
      if (latest.attempt > workflowRun.run_attempt) {
        return {
          skip: true,
          reason: `superseded by newer successful attempt ${latest.attempt} of CI run ${workflowRun.id}`,
        };
      }
      if (latest.attempt < workflowRun.run_attempt) {
        throw new Error(`CI run ${workflowRun.id} attempt ${workflowRun.run_attempt} is not the latest successful attempt.`);
      }
    }
    if (!latest.artifact) {
      throw new Error(`CI run ${latest.runId} attempt ${latest.attempt} has no unexpired ${artifactPrefix}* artifact for its successful Metrics job.`);
    }
    return { skip: false, runId: latest.runId, runSha: latest.runSha, artifactId: latest.artifact.id };
  }

  if (!latest) {
    throw new Error(`No successful ${defaultBranch} CI run for ${headSha.slice(0, 7)}.`);
  }
  if (!latest.artifact) {
    throw new Error(`Latest successful ${defaultBranch} CI run ${latest.runId} attempt ${latest.attempt} has no unexpired ${artifactPrefix}* artifact.`);
  }
  return { skip: false, runId: latest.runId, runSha: latest.runSha, artifactId: latest.artifact.id };
}

// Revalidates immediately before `deploy-pages` that the prepared bundle still
// matches default-branch HEAD and its newest successful CI attempt's artifact.
export async function verifyPublish({
  api, repository, defaultBranch, expectedRunId, expectedRunSha, expectedArtifactId,
}) {
  if (!isRepository(repository)) throw new Error('Set GITHUB_REPOSITORY to owner/repo');
  if (!defaultBranch || !/^[\w./-]+$/.test(defaultBranch)) throw new Error(`Invalid default branch: ${defaultBranch}`);
  if (!Number.isSafeInteger(expectedRunId) || expectedRunId < 1) throw new Error(`Invalid expected run ID: ${expectedRunId}`);
  if (!isSha(expectedRunSha)) throw new Error(`Invalid expected run SHA: ${expectedRunSha}`);
  if (!Number.isSafeInteger(expectedArtifactId) || expectedArtifactId < 1) throw new Error(`Invalid expected artifact ID: ${expectedArtifactId}`);

  const headSha = await headShaOf({ api, repository, defaultBranch });
  if (headSha !== expectedRunSha) {
    return { stale: true, reason: `${defaultBranch} moved from ${expectedRunSha} to ${headSha} while waiting to deploy` };
  }
  const latest = await findLatestHeadBundle({ api, repository, defaultBranch, headSha });
  if (!latest) {
    throw new Error(`No successful ${defaultBranch} CI run found for ${headSha.slice(0, 7)} during deploy verification.`);
  }
  if (latest.runId !== expectedRunId) {
    return { stale: true, reason: `superseded by CI run ${latest.runId} attempt ${latest.attempt} while waiting to deploy` };
  }
  if (!latest.artifact) {
    throw new Error(`Latest successful ${defaultBranch} CI run ${latest.runId} attempt ${latest.attempt} no longer has an unexpired ${artifactPrefix}* artifact.`);
  }
  if (latest.artifact.id !== expectedArtifactId) {
    return { stale: true, reason: `superseded by artifact ${latest.artifact.id} (attempt ${latest.attempt}) of CI run ${latest.runId} while waiting to deploy` };
  }
  const currentHeadSha = await headShaOf({ api, repository, defaultBranch });
  if (currentHeadSha !== expectedRunSha) {
    return { stale: true, reason: `${defaultBranch} moved from ${expectedRunSha} to ${currentHeadSha} during deploy verification` };
  }
  return { stale: false, runId: latest.runId, runSha: latest.runSha, artifactId: latest.artifact.id };
}

// Downloads the immutable artifact zip and writes only EXPECTED_FILES into `outDir`.
export async function extractBundle({ api, repository, artifactId, outDir, readZip = readFromZip }) {
  if (!isRepository(repository)) throw new Error('Set GITHUB_REPOSITORY to owner/repo');
  if (!Number.isSafeInteger(artifactId) || artifactId < 1) throw new Error(`Invalid artifact ID: ${artifactId}`);

  const zip = await api.request(`/repos/${repository}/actions/artifacts/${artifactId}/zip`, { binary: true });
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });
  for (const file of EXPECTED_FILES) {
    const content = readZip(zip, file, { maxBytes: maxFileBytes });
    if (!content || !content.length) throw new Error(`Artifact ${artifactId} contains an empty ${file}`);
    const target = path.join(outDir, file);
    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(target, content);
  }
  return [...EXPECTED_FILES];
}

// Writes the updated history into the extracted bundle and renders its index
// page in each language again, now with the history. Returns the number of
// commits in it.
export async function addHistory({ api, repository, defaultBranch, runId, outDir, readZip, fetchImpl, sleep, log }) {
  const summary = JSON.parse(readFileSync(path.join(outDir, 'lighthouse/summary.json'), 'utf8'));
  const history = await updatedHistory({ api, repository, defaultBranch, summary, runId, readZip, fetchImpl, sleep, log });
  writeFileSync(path.join(outDir, HISTORY_FILE), stringifyHistory(history));
  const indexes = renderPagesIndexes(summary, {
    repository,
    sha: summary.commit ?? '',
    runId: summary.runId ?? '',
    generatedAt: summary.generatedAt,
    logo: readFileSync(path.join(root, 'images/logo/logo.svg'), 'utf8'),
    history,
  });
  for (const [file, html] of Object.entries(indexes)) writeFileSync(path.join(outDir, file), html);
  return history.length;
}

function writeOutputs(outputPath, values) {
  if (!outputPath) return;
  const lines = Object.entries(values).map(([key, value]) => `${key}=${value}`);
  appendFileSync(outputPath, `${lines.join('\n')}\n`);
}

export async function main({ argv = process.argv.slice(2), env = process.env, api, log = console.log, readZip = readFromZip, fetchImpl, sleep } = {}) {
  const repository = env.GITHUB_REPOSITORY;
  const defaultBranch = env.DEFAULT_BRANCH || 'master';
  if (!api) {
    if (!env.GITHUB_TOKEN) throw new Error('Set GITHUB_TOKEN');
    api = githubApi({ token: env.GITHUB_TOKEN, apiUrl: env.GITHUB_API_URL });
  }

  if (argv.includes('--verify')) {
    const result = await verifyPublish({
      api,
      repository,
      defaultBranch,
      expectedRunId: parsePositiveInt(env.EXPECTED_RUN_ID, 'EXPECTED_RUN_ID'),
      expectedRunSha: env.EXPECTED_RUN_SHA || '',
      expectedArtifactId: parsePositiveInt(env.EXPECTED_ARTIFACT_ID, 'EXPECTED_ARTIFACT_ID'),
    });
    if (result.stale) {
      log(`::notice::Skipping stale Pages deploy: ${result.reason}.`);
      writeOutputs(env.GITHUB_OUTPUT, { stale: 'true' });
    } else {
      log(`Verified Pages bundle for CI run ${result.runId} (${result.runSha.slice(0, 7)}), artifact ${result.artifactId} is still current.`);
      writeOutputs(env.GITHUB_OUTPUT, { stale: 'false' });
    }
    return result;
  }

  const eventName = env.EVENT_NAME || env.GITHUB_EVENT_NAME || '';
  let workflowRun = null;
  if (eventName === 'workflow_run') {
    if (!env.GITHUB_EVENT_PATH) throw new Error('Set GITHUB_EVENT_PATH for workflow_run');
    workflowRun = JSON.parse(readFileSync(env.GITHUB_EVENT_PATH, 'utf8')).workflow_run ?? null;
  }

  const resolved = await resolvePublish({ api, repository, defaultBranch, eventName, workflowRun });
  if (resolved.skip) {
    log(`Skipping Pages publish: ${resolved.reason}.`);
    writeOutputs(env.GITHUB_OUTPUT, {
      skip: 'true',
      prepare_attempt: '',
      run_id: '',
      run_sha: '',
      artifact_id: '',
    });
    return resolved;
  }

  const outDir = env.PAGES_OUT_DIR || path.resolve('build/metrics/pages');
  const files = await extractBundle({ api, repository, artifactId: resolved.artifactId, outDir, readZip });
  const commits = await addHistory({ api, repository, defaultBranch, runId: resolved.runId, outDir, readZip, fetchImpl, sleep, log });
  const prepareAttempt = /^[1-9]\d*$/.test(env.GITHUB_RUN_ATTEMPT || '') ? env.GITHUB_RUN_ATTEMPT : '1';
  log(`Prepared ${files.length} files from CI run ${resolved.runId} (${resolved.runSha.slice(0, 7)}), artifact ${resolved.artifactId}, with a history of ${commits} commits.`);
  writeOutputs(env.GITHUB_OUTPUT, {
    skip: 'false',
    prepare_attempt: prepareAttempt,
    run_id: String(resolved.runId),
    run_sha: resolved.runSha,
    artifact_id: String(resolved.artifactId),
  });
  return { ...resolved, files, prepareAttempt };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main();
}
