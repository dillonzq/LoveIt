# Developing LoveIt

Use Node from `.nvmrc`, then run:

```sh
npm ci --ignore-scripts
npm run hugo:version
npm run dev
npm run build
```

The repository's `.hvm` pins the Hugo version **and edition**. The Node wrapper
works from any directory and does not depend on shell aliases. It bootstraps
hvm 1.0.0 from a checksum-verified release and caches tools under
`node_modules/.cache/loveit`. Set `HVM_BIN` to reuse an existing hvm executable,
or `LOVEIT_TOOLS_DIR` to relocate the cache. Normal builds never rewrite `.hvm`.
Commit `.hvm` when intentionally changing the default with `hvm use`.

For compatibility checks, temporarily override the version without editing the lock:

```sh
LOVEIT_HUGO_VERSION=minimum npm run build
LOVEIT_HUGO_VERSION=0.170.0 npm run build
LOVEIT_HUGO_VERSION=latest npm run build
```

`minimum` reads `module.hugoVersion.min`; `locked` reads `.hvm`. CI uses minimum
and locked versions in production and development. Nightly probes latest and
records the actual version. Scheduled Nightly runs, and manual runs of `latest`
on the default branch, maintain one issue titled "Nightly build against the
latest Hugo is failing": a failure opens it or comments on it, and a later such
run that passes closes it. Runs in which a build or a browser test was
cancelled or skipped, and manual runs of other versions or branches, leave it
alone.

Netlify runs `npm run build` in production and for the branch deploy of
`master`, which therefore has comments like the public site; both read their
custom `baseURL` from Netlify's `HUGO_BASEURL` environment variable, and
`params.page.hiddenFromSearchEngines` keeps `master` out of search results.
Deploy previews and other branch deploys use `npm run build:preview` with
Hugo's `staging` environment and `--baseURL ${DEPLOY_PRIME_URL}` so pages
request `noindex, nofollow`. Only deploy previews include drafts. The theme
warns when it disables production features, so only builds with `npm run build`
fail on warnings.

hvm looks up Hugo releases through the GitHub API, which allows 60 anonymous
requests an hour. CI passes the workflow token as `HVM_GITHUB_TOKEN`; set the
same variable to a token locally if you hit the limit.

## Hugo and Sass compatibility

The master branch supports Hugo 0.163.0 and later. `npm ci` supplies a pinned
`sass-embedded` executable to the wrapper, which only the tests of the deprecated
Sass support need; sites using the theme directly may install standalone Dart
Sass instead. LibSass, in extended Hugo before 0.170.0, is never used.

### Theme styles

`assets/css/style.css` imports the styles of the theme, which are plain CSS.
Hugo bundles them with `css.Build` into `css/style.min.css`, turns nested rules
into flat ones and adds the vendor prefixes that the browsers in
`layouts/_partials/plugin/style.html` need, so do not write prefixes yourself.
`&` cannot stand for a pseudo-element: the build silently drops a rule nested in
`::before`.

Colors belong in `assets/css/_core/_variables.css`, in the light block and in
both dark ones; rules use them as `var(--name)` rather than adding a
`[theme=dark]` rule.

`assets/css/custom.css` of a site goes into the same bundle, after the theme
styles. The theme has an empty one, so `hugo server` notices when a site adds it.

### Sites' own partials

The empty partials in `layouts/_partials/custom` are for sites to override, so
their paths and places are public. A new layout for single pages must show
`content-begin` and `content-end` around its content, as
`layouts/_partials/single/page.html` does with `function/custom-partial.html`.

### Sass compatibility layer

`assets/css/_override.scss` (variables), `assets/css/_custom.scss` (styles) and
a copy of an earlier `assets/css/_variables.scss` in a site are deprecated and
keep working until 1.1.0, which removes `assets/css/_compat`,
`style-compat.html` and their tests. When a site has these files,
`layouts/_partials/function/style-compat.html` compiles them with the sources in
`assets/css/_compat` into `css/style.sass.min.css`, which follows the theme
styles; `custom.css` then follows it in a file of its own. The layer holds the
CSS variables that the Sass variables of the site change, with the shades derived
from them, and then the styles of the site. A file with only comments does not
count, unless one is a `/*! */` comment, which Sass keeps.

Sass syntax in the `style` shortcode is deprecated too: when
`layouts/_partials/assets.html` detects it in the styles of a page, Dart Sass
compiles them instead of `css.Build`, into the same file of that page.

The defaults are in both `_compat` and the CSS files; `tests/style.test.mjs`
fails when they differ. New styles need no Sass variable. Only the `import`
deprecation is silenced, as the layer depends on `@import`; other warnings still
fail strict builds.

## Search

The example uses Fuse by default. To build all languages with another engine:

```sh
LOVEIT_SEARCH=pagefind npm run build
```

When Pagefind is enabled, the build generates its index after Hugo completes.
`params.search.pagefind.basePath` determines the output directory, defaulting to
`/_pagefind/`. It must be a local directory relative to the site's base URL.
The loader and result URLs account for deployment under a subpath. Pagefind
indexes regular page content and honors `hiddenFromSearch`, including site-wide
defaults and explicit page overrides. Navigation, comments and post metadata
are excluded.

`hugo server` does not run the Pagefind post-build step. For Pagefind preview,
build to disk and serve that output, for example:

```sh
LOVEIT_SEARCH=pagefind npm run build
npx --no-install pagefind --site exampleSite/public --output-subdir _pagefind --serve
```

For a custom `basePath`, use the same directory with `--output-subdir`. Rebuild
the index after editing content. Fuse works with the normal live server.
Algolia requires an index and a search-only key; automated tests use a mock.

`LOVEIT_SEARCH=hugo` needs Hugo 0.173.0 or later. Its index has the pages hidden
from search too, so the client shows only those that
`layouts/_build/search-meta.html` marks as `visible`. Do not add `[search]` to the
`hugo.toml` of the theme: Hugo merges it into every site, whatever its engine, and
the experimental format differs between Hugo 0.172 and 0.173.

`assets/js/search-engines.mjs` has an adapter for each engine, and
`assets/js/search.mjs` turns their hits into the results. Hugo bundles both with
`assets/js/theme.js` using `js.Build`, as search is a core feature.
`layouts/_partials/function/in-search.html` decides which pages any engine finds.

## Theme script

`assets/js/theme.js` is the entry of the theme script, built by `js.Build` as an
ES2020 module and loaded with `<script type="module">`. It lists the features
and the order they start in; `assets/js/core.js` holds what every page has
(header, mobile menu, theme switch, scroll and resize events) and
`assets/js/util.js` the shared helpers. Each feature is a module under
`assets/js/features/` whose default export receives the core object, reads
`theme.config` and subscribes to its event sets.

The core features that most pages use (search, code blocks, the TOC) are
imported statically and bundled into `js/theme.js`. Every other module under
`assets/js/features/` is an optional feature:
`layouts/_partials/function/theme-modules.html` builds each with `js.Build` into
a file of its own (`js/features/lightbox.js`, `js/features/comment/giscus.js`,
...) and passes their URLs to the entry as the `LOVEIT_MODULES` define. The
entry imports an optional feature with `import(LOVEIT_MODULES[name])` only when
the page uses it, so other pages never download it; `assets.html` preloads the
modules of the features the page starts (`<link rel="modulepreload">`), from
the same `window.config` keys as their `when`.

The comment systems are optional features too, but `assets/js/comments.js`
starts them, after the other features and when the reader gets near the
comments. `layouts/_partials/comment.html` puts the styles and scripts of the
comment system in a `<template class="comment-assets">`, which loads nothing
until `comments.js` inserts its content, and their modules have no
`modulepreload`. Add the assets of a new comment system to `$assets` there, not
to the scripts of the page with `scratch/script.html`.

The ECharts library also waits in a template (`<template
class="echarts-assets">`), which `features/echarts.js` inserts when the reader
gets near a chart; the module itself starts with the other features. On a page
with `library.js` files or `script` shortcodes, which may extend ECharts, the
library loads before them as a script of the page, and only the charts wait.

To make a feature core, import it in `theme.js`, change its `load` to return the
import as the default export (`load: () => ({ default: initLightbox })`, as for
`search`), and add its name to the list in `theme-modules.html`.

Features start in the order of the list in `theme.js`, and each waits for the
modules of the features before it: keep the core features before the optional
ones where the order allows, so that they start before later `DOMContentLoaded`
handlers. A feature that fails to load or throws while starting is logged and
the others still start. The theme starts on
`DOMContentLoaded` from a handler that the inline config script registers
(`window.loveitStart`) while the document is loading, so it runs before the
handlers of classic scripts that come after the theme script, as it did when the
theme script was classic.

Optional libraries load only where a page asks for them. A template that
renders content for a library sets a flag in the page store, as
`layouts/_markup/render-image.html` and the `image` shortcode do for
the lightbox:

```go-html-template
{{- .Page.Store.SetInMap "contentAssets" "lightbox" true -}}
```

`layouts/_partials/assets.html` reads these flags (`lightbox`, `mermaid`,
`echarts`, `map`, `music`). A site's own render hook or template that writes
`<a class="lightbox-link" href="...">` must set the flag too, else the page does
not load the lightbox and the links stay plain image links. The lightbox shows
the `<figcaption>` of the figure around the link and, below it, the link's
`data-title`. With `data-width` and `data-height`, the size of the full-size
image, it opens with the thumbnail while that image loads.

## Theme version

`package.json` is the source of the theme version. Templates read it from
`layouts/_partials/loveit/version.html`, a partial generated from it by
`scripts/version.mjs` and checked in, so sites that run Hugo directly, with the
theme in a themes directory or as a Hugo Module, need no Node step.

To prepare a release:

```sh
npm version <version> --no-git-tag-version
```

This updates `package.json` and `package-lock.json`, and npm's `version`
script regenerates the partial. If your npm configuration sets
`ignore-scripts`, add `--ignore-scripts=false`.

Update the theme version example in `.github/ISSUE_TEMPLATE/bug-report.md`.
In `CHANGELOG.md`, move the pending entries under `## [X.Y.Z] - YYYY-MM-DD`,
leaving `## [Unreleased]` empty. Update the comparison links at the bottom
for both headings. Start the release entry with an overview and, where
useful, `### Before You Upgrade` and `### Highlights`. Use inline links here.
Everything before the first standard section (Added, Changed, Deprecated,
Removed, Fixed or Security) appears on GitHub with a link to the full entry.

Run `node scripts/release.mjs vX.Y.Z` to validate the tag and preview that
part of the release notes locally. This command does not publish anything.
The same version checks run in `npm test`, which allows work under Unreleased
between releases. It also checks the footer of sites using the theme from a
themes directory and as a Hugo Module.

Review and commit the changes together. After merging, check out the merged
commit on `master` and run `node scripts/release.mjs vX.Y.Z` again **before
pushing the tag**. The repository protects tags against deletion and force
pushes. Moving an existing tag does not trigger publication.
If a pushed tag fails validation because its files are wrong, correct them
in a new release commit and use the next patch version.

Push the stable tag (`vX.Y.Z`) on its own. The Release workflow
(`.github/workflows/release-branch.yml`) validates the tagged commit, creates
the GitHub Release with GitHub's generated notes since the preceding tag,
then fast-forwards `release`. Netlify publishes hugoloveit.com from that
branch. Do not push to it by hand.

If the branch update fails after publication, rerun the workflow. It keeps
an existing published release and never moves the branch backwards. Resolve
any draft or prerelease for that tag on GitHub before retrying.

### Testing the published release

Run `npm run test:install` with Git, Go, curl and unzip on PATH and network
access to GitHub. It uses the pinned Hugo by default and needs no `npm ci` or
Dart Sass.

Each test creates a fresh site with `hugo new site`, installs LoveIt as a Hugo
Module, Git submodule, release ZIP or Git clone, and builds the first post with
the basic configuration from the installation guide. The latest stable GitHub
release determines the expected version. The tests check the module version,
the commit on `release`, the rendered footer, the theme CSS and the post.

These downloads run separately from `npm test`. The Released installation
workflow runs on stable release publication, weekly, on demand and on pull
requests changing the test, workflow, build tools or English installation guide.
The Release workflow calls it directly after updating `release` to the latest
stable tag. For releases published manually, the release event starts the
tests and allows up to five minutes for the branch to catch up. Scheduled
and pull request runs use the guide and pinned Hugo
from the checkout, so they can flag incompatibilities with the published theme
before the next release.

## Deprecating an option

Deprecated site configuration keys are listed in `assets/data/deprecations.yml`
with the version that deprecates them, the version that removes them and a
hint in English and Chinese. `layouts/_partials/function/config.html` reads the
table and returns the site params as Hugo merged them. Call it with
`partialCached "function/config.html" .Site .Site.Language.Lang` (`init.html`
already does for every page), so that a used key warns at most once per site
and language; Hugo also drops repeated identical warnings. Each warning has the
ID `loveit-deprecated-<key with dots as dashes, lowercase>` for `ignoreLogs`;
an entry with a `value` appends `-<value>` in lowercase with its dots kept
(Hugo lowercases warning IDs), for example
`loveit-deprecated-params-search-type-lunr`.

- Without `value`, a key is used when its value is truthy, so keep the theme
  default in `hugo.toml` at `false` or `""`, or remove it.
- With `value` (a string, number or boolean; anything else fails the build),
  only that value of the key is deprecated: the key is used when
  it is set and equals the value (case-sensitive), so the theme default must be
  another value. Such an entry cannot have a `replacement`.
- With `replacement`, the old value fills the new key in the returned params
  while the new key is unset. Templates then read only the new key, which must
  not have a default in `hugo.toml`; apply it with `default` in the template.
  Every section above the new key must exist in `hugo.toml` (the build fails
  otherwise), so that the mapped key reads in any case like other params.
- Until a key is removed, templates that still read it should read it from the
  returned params rather than `.Site.Params`.
- Templates never read `.Site.Params.page` directly, so that a replacement works
  everywhere: `function/params.html` returns the params of a page over those of
  the site, and `function/config.html` those of the site alone.
- Add the key to "Deprecated Options" in both languages of
  `exampleSite/content/docs/upgrade/deprecated-options.*.md` and to the
  **Deprecated** section of `CHANGELOG.md`.

`tests/config.test.mjs` builds sites with deprecated keys set and checks the
warnings and the returned params.

## Checks

```sh
npm test
npx --no-install playwright install chromium
npm run test:browser
bundle install
npm run htmlproofer
```

`npm test` also checks every `i18n/*.toml` against `i18n/en.toml`: duplicate,
unknown or missing keys, a missing `other` form and placeholders English does
not provide fail the run. Every language must define every English key, so a
missing translation cannot silently fall back to the site's default language
(`defaultContentLanguage`). Where a language has no better value, such as a
locale code a comment provider does not support, use the English one.

Browser tests build isolated multilingual fixtures for Fuse, Pagefind and
mocked Algolia. They cover subpaths, hidden pages, literal HTML/regex characters,
concurrent index loads, stale responses, Mermaid, custom math delimiters,
the `custom.css` of a site, theme persistence, mobile navigation, the skip link and reduced
motion. Set `PLAYWRIGHT_CHROMIUM_EXECUTABLE` to use an installed Chrome
executable, and unset it for the other browsers.

They run in Chromium by default. CI and Nightly also run them in Firefox and WebKit
(`.github/workflows/browsers.yml`):

```sh
npx --no-install playwright install firefox webkit
npm run test:browser -- --browser=firefox
npm run test:browser -- --browser=webkit
```

These are current versions. CI also runs the tests in Chromium 131, Firefox 132 and
WebKit 18.0, the oldest supported browsers
([README](../README.md#compatibility)). Playwright 1.49.1 comes with the first two and
1.48.2 with the last one; both need Node.js 20 and Ubuntu 24.04 or older:

```sh
npm install --no-save @playwright/test@1.49.1
npx --no-install playwright install firefox
npm run test:browser -- --browser=firefox
npm ci # back to the locked version
```

A check of something these browsers lack asks for the feature, not for a version.
WebKit is not quite Safari: check changes that rely on newer browser features in Safari
on an iPhone or in its simulator too.

Hugo, npm and Ruby dependencies are cached in the reusable CI workflow. The
existing `ci-gate` remains the required aggregate check. Build logs and test
reports are uploaded even on failure, and the traces of failed browser tests too.

For performance work, compare the same Hugo version, content and environment
with separate cold caches and repeated warm builds. Template cumulative times
overlap; never sum them as a build duration. Preserve page-specific Scratch
updates when adding partial caches.

## Metrics

```sh
npx --no-install playwright install chromium
npm run metrics
npm run metrics:compare -- --baseline path/to/master/summary.json
```

`npm run metrics` builds the example site into `build/metrics/site` twice, from
empty caches and again with them warm, and records the build time Hugo reports.
It then serves the output locally with brotli (gzip for clients without it),
runs `@axe-core/playwright` on the home page, a post, the post list,
the 404 page and the open search dropdown (also warming up Chromium and the
local server), and runs Lighthouse CI
(`lighthouserc.json`, seven runs) on the home page and a post twice: with
Lighthouse's mobile defaults and with its desktop preset
(`build/metrics/lighthouse-desktop`). It also records the size of
`assets/lib`. `build/metrics/summary.md` and `summary.json` hold the results;
full Lighthouse reports and axe results sit next to them,
`build/metrics/reports` holds a copy of the representative Lighthouse report of
each page and form factor (`lighthouse-home-mobile.html`, or
`lighthouse-home-mobile-attempt-N.html` with `LOVEIT_METRICS_ATTEMPT=N`), and
`build/metrics/pages` holds the static GitHub Pages bundle: `index.html` and
the four representative HTML reports in `lighthouse/`, the same in Simplified
Chinese under `zh-cn/`, and `lighthouse/summary.json`, which both share. The
Chinese reports are the same runs, translated by Lighthouse
(`scripts/lighthouse-locale.mjs`) rather than measured again; the few strings
Lighthouse has not translated, such as the metric names, stay in English. Each
index page links to the other language, and its text is in
`scripts/metrics-report.mjs`.
Lighthouse and axe use Playwright's Chromium unless `CHROME_PATH` is set;
`LOVEIT_METRICS_PORT` changes the local port (default 48138).

CI runs the Metrics workflow on every pull request and push to master and
uploads the reports as an artifact: `metrics` for master, the baseline later
pull requests use, and `metrics-attempt-N` for attempt N of a pull request run.
It also uploads each representative Lighthouse report as an unzipped artifact,
`lighthouse-<page>-<form factor>-attempt-N.html`, which GitHub opens in the
browser for signed-in users. Master push runs also upload `lighthouse-pages-attempt-N`, which
`.github/workflows/lighthouse-pages.yml` publishes to GitHub Pages. Before the
first Pages publish, a maintainer must set **Settings → Pages → Build and
deployment → Source** to **GitHub Actions** and restrict the `github-pages`
environment's deployment branch rules to the default branch, then rerun the
publish workflow (the metrics run and artifact upload themselves do not depend
on this setup).

Each publish also adds the commit's results to `lighthouse/history.json` on the
site and draws the latest 60 commits on both index pages
(`scripts/lighthouse-history.mjs`). CI artifacts expire after 90 days, so the
published file is the only copy of older results: the workflow reads it from
the live site, adds what is missing and publishes it again, and stops without
publishing when it cannot read it. Publishes run one at a time, so none
overwrites what another has just added. Commits the site lacks, because their
publish was skipped or failed, are filled in from the `metrics` artifacts of the
latest 100 successful master runs, for at most five minutes per publish; the
next one continues. This also fills the history the first
time. Each entry records the Lighthouse version, because an upgrade can move
results by itself; the charts mark where it changed.

On a pull request, `npm run metrics:compare` then compares the results with the
master baseline and the job, and with it `ci-gate`, fails when a value is worse
than `metrics-budget.json` allows, except in the groups listed under
`advisory`. It writes `build/metrics/comparison.md` and `comparison.json`, and
the job summary: the verdict and the comparison first, this run's measurements
folded below, then links to the commit and the run. If the comparison stops
early, the measurements alone are written.

- **Tolerances.** For each metric the budget sets a `relative` (fraction of the
  baseline) and an `absolute` tolerance; a value fails when it is worse by more
  than the larger of the two. Scores fail when they drop; timings, bytes,
  requests, axe nodes and build times fail when they grow, and so does any axe
  rule the baseline did not violate, and a page the baseline measured but this
  run did not. The `note` of each entry records the
  spread between master runs that the tolerance leaves room for; Lighthouse
  timings and build times vary much more between runners than bytes and axe
  results, which barely change. A metric left out of the budget is not checked,
  and an unknown key is an error.
- **Advisory groups.** `advisory` lists the groups (`lighthouse`, `axe`,
  `build`, `repository`) whose regressions are reported, marked "not
  blocking" and raised as warnings, but do not fail the job. It holds
  `lighthouse`: scores and timings vary between runners too much to block a
  merge, while axe results, build times and `assets/lib` still do. Remove a
  group from the list to enforce it again.
- **Desktop.** Desktop Lighthouse results (`lighthouseDesktop` in
  `summary.json`) are shown next to mobile, with their change from master once
  the baseline has them. The budget has no desktop tolerances, so they are
  never checked, even when `lighthouse` is not advisory.
- **Agentic Browsing and Speed Index.** Both are recorded and shown, not
  checked. Lighthouse gives the Agentic Browsing category no score, so
  `agentic` holds how many of the checks that apply to the page pass
  (`{ "passed": 3, "total": 3 }`), counted as in the Lighthouse report. Baselines
  from before they were recorded are still valid.
- **Baseline.** The baseline is the `summary.json` of a successful run of a
  push to the default branch (`baseline.workflows`) for the pull request's base
  commit or, failing that, for the closest ancestor of it. Pull request runs,
  forks and other branches never count, and nothing from the artifact is run:
  only `summary.json` is read, and it must have every field the current summary
  format has, or the next older run is tried. When the base commit's own run is
  still in progress, the job waits for it up to `baseline.waitMinutes`, capped
  at 20 minutes. This lets a pull request updated just after another merge
  compare against the merged state. Otherwise the gate uses an older master
  commit and names it in the summary. The `baseline` settings come from the
  base commit's `metrics-budget.json`, so a pull request that changes them, unlike the
  tolerances, does not use its own version. Where the base commit has no such
  file, or its `baseline` settings are invalid, the gate uses built-in settings
  equal to the current ones; a failure to read the file fails the job.
- **No baseline.** When no baseline can be found or downloaded, or none has a
  format the gate understands, the job passes with a warning
  (`baseline.missing: "warn"`); set it to `"fail"` to require one. Re-run the job
  once a master run has uploaded its artifact.
- **Intended regressions.** A maintainer can add the `accept-metrics-regression`
  label (`baseline.acceptLabel`) and re-run the job: the regressions are still
  listed, but the check passes. Once merged, the new values become the baseline.
  To change a tolerance instead, edit `metrics-budget.json` in the pull request;
  the summary points out that it differs from the baseline's.

Once CI finishes on a pull request, the Metrics comment workflow
(`metrics-comment.yml`, `scripts/metrics-comment.mjs`) posts the results as a
comment on the pull request and updates the same comment after later pushes.
Its heading gives the verdict; the checks over budget come next, then the
Lighthouse scores, Agentic Browsing checks, LCP, CLS and TBT on mobile and
desktop with their change from master, and this run's full measurements folded
below. Without a comparison it shows this run's Lighthouse tables instead.
Below them, it links the unzipped Lighthouse reports of the run.

The workflow runs on `workflow_run` from the default branch, because CI's token
cannot write to pull requests from forks. A pull request controls what its run
uploads, so the artifact is data, never Markdown:

- Only `summary.json`, `comparison.json` and `pull-request.json` are read,
  without extracting the archive. Page names, axe rules and the Hugo version
  must match narrow patterns and are shown as code, so GitHub links none of
  them; labels and units come from the default branch's metric definitions,
  and the comment is rendered by the default branch's code. Anything else shows
  a fixed message with a link to the run.
- The unzipped Lighthouse reports are never read: the comment links those of
  the Metrics job's attempt by artifact id, and only for pages the validated
  summary measured.
- The artifact is the one of the latest attempt, up to the one whose
  completion started the workflow, in which the Metrics job ran, so a re-run
  never shows an earlier attempt's results and a later re-run already under
  way is not mistaken for this one. A failed or unfinished
  Metrics job is the heading, unless blocking checks over budget explain it.
- The pull request is an open one into this repository, opened before the run,
  whose head is the tested commit: one listed in the run, or for forks, one
  found by head repository and branch. The run records its pull request number
  in `pull-request.json` before installing anything; that number can only choose
  among those candidates, and a fork's pull request needs it. When it names
  none of them, or several remain without it, nothing is written. The head is
  checked again right before writing, and cancelled runs are skipped.
- A read-only `resolve` job finds the pull request; the `comment` job, the
  only one that can write, runs one at a time per pull request, with up to 100
  waiting jobs queued (`queue: max`), checks that the run still resolves to the
  same pull request, and updates only the workflow's own comment, found by its
  marker after reading every page of comments. It never replaces a later CI
  run's results with an earlier one's. Should several such comments exist, the
  oldest stays with the latest run's results and the others are deleted.
- The workflow is triggered by any workflow named CI, so it only handles runs
  of `.github/workflows/ci.yml`.

The numbers themselves come from the pull request's run and are only as
trustworthy as its CI. Changes to the workflow take effect once they are on the
default branch.

Master commits are not cancelled by later pushes, so each one leaves a
baseline. Lighthouse scores still vary between runs and runners; read a single
failure next to the tolerances, and re-run the job when only a timing is just
over its limit.

References: [hvm](https://github.com/jmooring/hvm),
[Hugo Sass](https://gohugo.io/functions/css/sass/),
[Pagefind](https://pagefind.app/docs/),
[Lighthouse CI](https://github.com/GoogleChrome/lighthouse-ci),
[axe-core](https://github.com/dequelabs/axe-core-npm/tree/develop/packages/playwright).
