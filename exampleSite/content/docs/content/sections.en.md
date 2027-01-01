---
weight: 304
title: "Section Pages"
description: "Choose section list styles, page ordering, and which sections appear on the home page."
---

{{< version 1.0.0 >}}

Each top-level folder in `content` (such as `content/docs`) creates a section page (`/docs/`), unless it contains `index.md`. Nested folders become sections when they contain `_index.md`.
A section renders its `_index.md` body, then lists its child pages.
[Search](/docs/configuration/search/) indexes `_index.md` content unless `hiddenFromSearch` is `true`.

Choose the layout with `listStyle` in `_index.md`:

```yaml
---
title: "Documentation"
listStyle: "simple"
---

New here? Start with the installation.
```

| `listStyle` | Shows | Suits |
|:------------|:------|:------|
| `archive` (default) | Titles and dates grouped by year | Blogs |
| `summary` | Featured images, summaries, and tags (same as home page) | News, blogs |
| `simple` | Titles with optional `description` | Documentation, projects |
| `cards` | Card grid with featured image, title, and `description` | Projects, portfolios |
| `none` | Only `_index.md` body | Custom layouts |

`archive` sorts by date, placing undated pages last.
`summary`, `simple`, and `cards` place nonzero `weight` pages first (lowest first), then sort remaining pages newest first.

When the list is paginated, every page shows the body. Set `showContent: first` in `_index.md` to show it on page 1 only. This also works for the [home page](/docs/content/home-and-landing/).

`cards` uses `featuredImage` (falling back to `featuredImagePreview`); `summary` prefers `featuredImagePreview`. Card images crop to 1200 × 630 pixels.

Set the site-wide default with `params.section.listStyle` in [site configuration](/docs/configuration/reference/).

[Documentation](/docs/content/documentation/) sections, such as `content/docs`, are different: they default to `simple`, support only `simple`, `cards`, and `none`, and ignore the site-wide default.

To show additional sections on the home page and in its RSS feed, list them in `params.home.posts.sections` (e.g. `["posts", "news"]`). `posts` also includes pages in other sections with `type: posts`. Weighted pages sort first here as well.

The RSS feed of a section lists its pages and those of its subsections, newest first regardless of `weight`. `params.section.rss` limits the number of items (10 by default).

## Give Pages the Look of a Post {#post-look}

Regular pages show only their title, content, and comments. `layout: post` adds the author, date, featured image, tags, and the other parts of a post, for one page in its front matter or for a section in its `_index.md`:

```yaml
cascade:
  layout: post
```

This changes only the look. To make a page a [post](/docs/configuration/seo/#structured-data), which the home page lists by default, set `type: posts`. For a plain page in `content/posts`, set `type: page`; `layout: single` has no effect there. Other sections in `params.home.posts.sections` also need `layout: post` for this look.
