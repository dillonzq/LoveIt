---
weight: 203
title: "Search"
description: "Enable site search with Fuse.js, Algolia, Pagefind, or Hugo built-in search."
---

{{< version 0.2.0 >}}

LoveIt supports search via [Fuse.js](https://fusejs.io/), [algolia](https://www.algolia.com/), [Pagefind](https://pagefind.app/), or [Hugo search](https://gohugo.io/configuration/search/).
{{< version 0.4.3 changed >}} Lunr.js was removed; {{< version 1.0.0 deleted >}} `type = "lunr"` no longer works.

## Output Configuration {#output}

Add `JSON` to `home` under `outputs` in your [site configuration](/docs/configuration/reference/) to generate `index.json`.
`fuse` and `algolia` require it; `pagefind` and `hugo` use their own indexes.
{{< version 1.0.0 changed >}} Builds with `fuse` fail without it.
{{< version 0.4.3 changed >}} `index.json` lists pages only when `params.search.enable` is `true` and `type` is `"fuse"` or `"algolia"`; otherwise it outputs `[]`.

```toml
[outputs]
  home = ["HTML", "RSS", "JSON"]
```

## Search Configuration {#search-configuration}

Configure search in your [site configuration](/docs/configuration/reference/):

```toml
[params.search]
  enable = true
  # {{< version 0.4.3 changed >}} Search engine ["fuse", "algolia", "pagefind", "hugo"]
  type = "fuse"
  # Max indexed length per chunk
  contentLength = 4000
  # Search input placeholder
  placeholder = ""
  # {{< version 0.2.1 >}} Max results to show
  maxResultLength = 10
  # {{< version 0.2.3 >}} Result snippet length
  snippetLength = 30
  # {{< version 0.2.1 >}} HTML tag for match highlights
  highlightTag = "em"
  # {{< version 0.2.4 >}} Use absolute URLs based on baseURL in index
  absoluteURL = false
  [params.search.algolia]
    index = ""
    appID = ""
    searchKey = ""
  # {{< version 0.4.0 >}} {{< link "https://fusejs.io/api/options.html" "Fuse.js" >}} options
  [params.search.fuse]
    isCaseSensitive = false
    minMatchCharLength = 2
    findAllMatches = false
    location = 0
    threshold = 0.3
    distance = 100
    ignoreLocation = true # {{< version 0.4.3 changed >}} Match anywhere in content
  # {{< version 0.4.0 >}} {{< link "https://pagefind.app/" "Pagefind" >}} config
  [params.search.pagefind]
    # Pagefind index directory relative to baseURL
    basePath = "/_pagefind/"
```

{{< admonition note "How to choose search engine?" >}}
Compare the four engines:

* `fuse` {{< version 0.4.0 >}} (default {{< version 0.4.3 >}}): browser fuzzy search using `index.json`. Needs no external service or language pack, but downloads the full `index.json` on the first query.
* `algolia`: fast with low bandwidth, but requires syncing `index.json` and respecting `contentLength` limits.
* `pagefind` {{< version 0.4.0 >}}: chunked static index with low bandwidth even on large sites and no external service, but requires running Pagefind after each build.
* `hugo` {{< version 1.0.0 >}} (experimental): chunked static index built by Hugo 0.173.0+. Results lack match-centered snippets; on small sites, `fuse` is no larger.

{{< version 0.2.3 >}} `fuse` and `algolia` split each page by `h2`–`h6` headings {{< version 1.0.0 changed >}} for faster full-text search.
`contentLength` caps each chunk's length; both `contentLength` and `absoluteURL` apply only to `fuse` and `algolia`.

{{< version 1.0.0 >}} Results jump to the matching section. They open the page top when the page title matches (and the heading does not), or when only tags or categories match. Each page shows up to three results.

{{< version 1.0.0 >}} No engine returns pages with `hiddenFromSearch` or unlisted pages (`build.list` in front matter).
{{< /admonition >}}

{{< admonition tip "Tips about algolia" >}}
Upload `index.json` to Algolia after building. You can upload in the browser, or automate it with the [Algolia CLI](https://github.com/algolia/algolia-cli).
On multilingual sites, upload each language's `index.json` (such as `zh-cn/index.json` or `fr/index.json`) to its own Algolia index.

Because each section is a separate record, a long page can crowd out others.
Set `attributeForDistinct` to `"uri"` and [`distinct`](https://www.algolia.com/doc/api-reference/api-parameters/distinct) to `3` in your Algolia index settings.
{{< /admonition >}}

{{< admonition tip "Tips about Pagefind" >}}
{{< version 0.4.0 >}}

Pagefind indexes built HTML files. Run it after every Hugo build:

```bash
hugo
npx pagefind --site public --output-subdir _pagefind
```

Hugo does not clear removed or renamed pages from `public`, so Pagefind would still index them.
Delete `public` before running `hugo` after deleting or renaming pages, turning search off, or switching engines. Keep non-Hugo files in `static`.
`npx` ships with [Node.js](https://nodejs.org/); without Node.js, run the [standalone Pagefind binary](https://pagefind.app/docs/installation/) with the same flags.

`--output-subdir` must match `basePath` in `[params.search.pagefind]`.
Pages with `hiddenFromSearch`, and languages with search disabled or set to another engine, are skipped. On a single-host site, one run covers all languages.
On a [multihost](https://gohugo.io/configuration/languages/#multihost) site, Hugo builds each language into its own folder (such as `public/en`).
Run Pagefind once per Pagefind-enabled language folder, for example `npx pagefind --site public/en --output-subdir _pagefind`.
Skip other languages—Pagefind fails if it finds zero indexable pages.

`hugo server` does not build the index. Build the site and serve it with Pagefind to preview search:

```bash
npx pagefind --site public --output-subdir _pagefind --serve
```

This serves `public` at the site root. If `baseURL` has a subpath, build the preview with `hugo --baseURL /`.
On multihost sites, preview one language at a time, e.g. `npx pagefind --site public/en --output-subdir _pagefind --serve`.
{{< /admonition >}}

{{< admonition tip "Tips about the search of Hugo" >}}
{{< version 1.0.0 >}}

[Hugo search](https://gohugo.io/configuration/search/) is experimental and its options may change in future Hugo releases.
It requires Hugo 0.173.0+ and must be enabled in both places (Hugo builds the index; the theme renders results):

```toml
[params.search]
  enable = true
  type = "hugo"

[search]
  enable = true
  # Jump to the matching section
  fragments = true
  # Indexed fields and weights
  [search.fields]
    title = 5
    headings = 2
    description = 1
    content = 1
    "params.tags" = 2
    "params.categories" = 2
    # Landing page hero title and description
    "params.hero.title" = 5
    "params.hero.description" = 1
```

`[search]` configures indexing (see [Hugo search options](https://gohugo.io/configuration/search/)). `[params.search]` configures display:
`maxResultLength`, `snippetLength`, `highlightTag`, and `placeholder` apply here too.
Snippets come from the first 160 characters of the section, so they often omit the match context.

Pages with `hiddenFromSearch` are hidden from results, **but remain in the public index files**.
To exclude them from the index as well, exclude by path (Hugo cannot exclude by front matter):

```toml
[[search.excludes]]
  path = "/posts/private"
```

`[languages.<code>.search]` replaces the entire site `[search]` table (including `excludes`), so repeat needed settings there.
Disabling `[params.search]` for a language does not stop Hugo from building its index. Disable both:

```toml
[languages.fr.params.search]
  enable = false
[languages.fr.search]
  enable = false
```

Hugo does not remove stale index files. Delete `public` before building after excluding pages or disabling search.
{{< /admonition >}}
