---
weight: 302
title: "Front Matter"
description: "Set per-page metadata, authors, featured images, and page options in front matter."
---

Hugo supports front matter in `yaml`, `toml`, or `json`.

{{< admonition >}}
Only set fields that differ from the `page` defaults in your [site configuration](/docs/configuration/reference/).
{{< /admonition >}}

Example front matter:

```yaml
---
title: "My First Post"
subtitle: ""
date: 2020-03-04T15:58:26+08:00
lastmod: 2020-03-04T15:58:26+08:00
draft: true
author: ""
authors: []
description: ""
license: ""
images: []
canonicalURL: ""

tags: []
categories: []

featuredImage: ""
featuredImageCaption: ""
featuredImagePreview: ""

hiddenFromHomePage: false
hiddenFromSearch: false
hiddenFromSearchEngines: false
lightbox: true
linkToMarkdown: true
linkToCanonical: true
rssFullText: false

toc:
  enable: true
  keepStatic: false
  auto: true
code:
  copy: true
  icon: true
  maxShownLines: 20
  lineNos: false
  wrap: false
  render:
    goat: true
    mermaid: true
    echarts: true
mermaid:
  renderer: pele
math:
  enable: false
  # ...
map:
  # ...
share: true
comment:
  enable: true
  # ...
library:
  css:
    # someCSS = "some.css"
    # located in "assets/"
    # Or
    # someCSS = "https://cdn.example.com/some.css"
  js:
    # someJS = "some.js"
    # located in "assets/"
    # Or
    # someJS = "https://cdn.example.com/some.js"
seo:
  images: []
  # ...
---
```

* **title**: Page title.
* **subtitle**: {{< version 0.2.0 >}} Page subtitle.
* **date**: Page creation datetime, usually from `date` in front matter (configurable in [site configuration](/docs/configuration/reference/)).
* **lastmod**: Last modified datetime.
* **draft**: When `true`, omitted from builds unless `--buildDrafts`/`-D` is passed to `hugo`.
* **author**: A key in `params.authors` (case-insensitive) or a plain name. Defaults to `params.author`.
* **authors**: {{< version 0.4.3 >}} List of authors (e.g. `[alice, bob]`), replacing `author` and displayed comma-separated in post meta.
  Each entry resolves in order against `params.authors` keys, `params.author.name`, then `params.authors` names.
  Configured authors in [site configuration](/docs/configuration/reference/) show their link and avatar, plus `jobTitle`, `sameAs`, and `alternateName` in JSON-LD.
  Unmatched names show only text and a user icon; if an `authors` [taxonomy](https://gohugo.io/content-management/taxonomies/) exists, linkless authors link to their term page.
* **authorLink**: {{< version 1.0.0 deleted >}} Add `link` under `params.authors` and reference its key in `author` (see [Deprecated Options](/docs/upgrade/deprecated-options/)).
* **authorAvatar**: {{< version 1.0.0 deleted >}} Add `avatar` under `params.authors` and reference its key in `author` (see [Deprecated Options](/docs/upgrade/deprecated-options/)).
* **description**: Page description.
* **license**: Custom license for this post.
* **images**: Images for Open Graph and Twitter Cards.
* **canonicalURL**: {{< version 0.4.3 >}} Original URL when this page is a repost (e.g. first published on Medium or dev.to). Regular pages only.
  Replaces the permalink in `<link rel="canonical">`, `og:url`, and structured data (search engines may still pick another URL).
  When different from the permalink, excludes the page from the sitemap and shows "Originally published at" under the title (see `linkToCanonical`).
  Must be an http(s) URL with a domain name (not an IP), no userinfo, and no fragment.
  Write internationalized domain names in Punycode, and percent-encode other non-ASCII characters and spaces. Use Punycode in `baseURL` too, so that a URL pointing to the page itself is recognized.
  `canonicalURL: ""` keeps the permalink. Invalid values—or non-empty values on home, section, or taxonomy pages—warn and are ignored.

* **tags**: Page tags.
* **categories**: Page categories.

* **featuredImage**: Post featured image.
* **featuredImageCaption**: {{< version 0.4.3 >}} Inline Markdown caption under the featured image, e.g. `Photo by [Jane Doe](https://example.com/jane) on [Pexels](https://www.pexels.com/)` (per-post only).
* **featuredImagePreview**: Preview image shown on the home page.

* **hiddenFromHomePage**: Hide post from the home page when `true`.
* **hiddenFromSearch**: {{< version 0.2.0 >}} Hide page from search results when `true`. With `hugo` search, text remains in public index files (see [Search](/docs/configuration/search/)).
* **hiddenFromSearchEngines**: {{< version 0.4.3 >}} Prevent search engines from indexing the page and exclude it from the sitemap when `true` (see [Search Engines and robots.txt](/docs/configuration/seo/#robots)).
* **lightbox**: {{< version 0.4.5 >}} Open linked images (titled Markdown images and images of the [`image` and `figure` shortcodes](/docs/shortcodes/image/) with **linked** and without **link**) in a lightbox. Loads only on pages with such images. Replaces [**lightgallery**](/docs/upgrade/deprecated-options/) {{< version 1.0.0 deleted >}}.
* **ruby**, **fraction**, **fontawesome**: {{< version 1.0.0 deleted >}} Remove them (see [Replace the Removed Markdown Syntax](/docs/upgrade/from-0-4/#markdown-syntax)).
* **fontawesomeCSS**: {{< version 1.0.0 deprecated >}} See [Replace Font Awesome Icons](/docs/upgrade/from-0-4/#fontawesome).
* **linkToMarkdown**: Show a Markdown link in the footer when `true`.
* **editURL**: {{< version 1.0.0 >}} Override the [site edit link](/docs/configuration/edit-link/), or set `false` to hide it.
* **prev**, **next**: {{< version 0.3.0 >}} {{< version 1.0.0 changed >}} Replace the previous or next page link at the end of a post with a page path (such as `/posts/hello`), or set `false` to hide it. [Documentation](/docs/content/documentation/) pages support both too.
* **linkToCanonical**: {{< version 0.4.3 >}} Show "Originally published at" for `canonicalURL` when `true`.
* **rssFullText**: {{< version 0.2.4 >}} Output full content in RSS when `true`.
* **showContent**: {{< version 1.0.0 >}} For `_index.md` of the home page and [sections](/docs/content/sections/): show its content on every page of the list (`all`, default) or on the first one only (`first`).

* **toc**: {{< version 0.2.9 changed >}} Matches `params.page.toc` in [site configuration](/docs/configuration/reference/) (`enable`, `keepStatic`, `auto`). `toc: true` enables with site defaults; `toc: false` hides it.
  {{< version 1.0.0 >}} Pages other than [documentation](/docs/content/documentation/) and those with the [look of a post](/docs/content/sections/#post-look) show a TOC only with `toc: true` (or `enable: true` under `toc`) in front matter or section `cascade`; `params.page.toc.enable` affects only these two.
* **code**: {{< version 0.2.0 >}} Matches `params.page.code` in [site configuration](/docs/configuration/reference/): `copy`, `icon`, `maxShownLines`, `lineNos`/`wrap` ([Code Blocks](/docs/content/code-blocks/)), and `render.goat`/`render.mermaid`/`render.echarts` ([Diagrams](/docs/content/diagrams/)).
* **mermaid**: {{< version 0.4.2 >}} Matches `params.page.mermaid` in [site configuration](/docs/configuration/reference/), including `renderer` ([Diagrams](/docs/content/diagrams/)).
* **math**: {{< version 0.2.0 changed >}} Matches `params.page.math` in [site configuration](/docs/configuration/reference/).
* **map**: {{< version 1.0.0 >}} Matches `params.page.map` in [site configuration](/docs/configuration/reference/).
* **share**: Matches `params.page.share` in [site configuration](/docs/configuration/reference/). {{< version 0.4.5 >}} Accepts a button list (e.g. `share: [X, Email]`), `share: true`, or `share: false`.
* **comment**: {{< version 0.2.0 changed >}} Matches `params.page.comment` in [site configuration](/docs/configuration/reference/). {{< version 0.4.2 >}} Set `comment.mastodon.url` for [Mastodon comments](/docs/configuration/comments/#mastodon). {{< version 0.4.3 >}} Use `comment.type` to pick a provider, `comment: true` to force on, or `comment: false` to hide.
* **library**: {{< version 0.2.7 >}} Matches `params.page.library` in [site configuration](/docs/configuration/reference/).
* **seo**: {{< version 0.2.10 >}} Matches `params.page.seo` in [site configuration](/docs/configuration/reference/). Front-matter-only keys (see [structured data](/docs/configuration/seo/#structured-data)):
  * **seo.schemaType**: {{< version 0.4.5 >}} Schema.org type for non-post pages (e.g. `AboutPage`, `ContactPage`, `ProfilePage`; default `WebPage`).
  * **seo.schema**: {{< version 0.4.5 >}} List of extra schema.org nodes for the page.
* **security**: {{< version 0.4.4 >}} `security.contentSecurityPolicy` appends sources and directives to `params.security.contentSecurityPolicy` (see [Content-Security-Policy](/docs/configuration/cdn-and-csp/#csp)).

{{< admonition tip "Update lastmod automatically" >}}
LoveIt shows `lastmod` as "Updated on" at the end of posts and includes it in the sitemap and JSON-LD.
Set `enableGitInfo = true` to derive `lastmod` from the file's latest Git commit instead of editing it manually (takes precedence over front matter `lastmod`).
Customize precedence in Hugo's [front matter dates](https://gohugo.io/configuration/front-matter/#dates). This order prefers front matter `lastmod`, then Git, then file modification time:

```toml
[frontmatter]
  lastmod = ["lastmod", ":git", ":fileModTime", ":default"]
```

Put `":fileModTime"` first to always use file modification time.

Git dates require full history—shallow clones assign every page the latest commit's date. In GitHub Actions, set `fetch-depth: 0` on `actions/checkout`.
Set `params.gitRepo` as well to show the [commit link](/docs/troubleshooting/#language-menu-git) beside the date.
{{< /admonition >}}

{{< admonition tip >}}
{{< version 0.2.10 >}}

**featuredImage** and **featuredImagePreview** support [local resource references](/docs/content/organization/).

If you name page resources `name: featured-image` or `name: featured-image-preview` in front matter, you can omit `featuredImage` and `featuredImagePreview`:

```yaml
resources:
- name: featured-image
  src: featured-image.jpg
- name: featured-image-preview
  src: featured-image-preview.jpg
```
{{< /admonition >}}
