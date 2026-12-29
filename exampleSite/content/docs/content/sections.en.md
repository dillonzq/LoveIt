---
weight: 304
title: "Section Pages"
description: "Choose section list styles, page ordering, and which sections appear on the home page."
---

{{< version 1.0.0 >}}

Each top-level directory in `content`, such as `content/docs`, is a section with its own page, `/docs/`, unless it has an `index.md` file. A directory inside it is a section when it has an `_index.md` file.
The section page shows the content of its `_index.md` file, if any, and then lists the pages of the section. When the list has several pages, only the first one shows the content.
The [search](/docs/configuration/search/) finds this content too, unless `hiddenFromSearch` is `true`.
`listStyle` in the front matter of `_index.md` chooses how:

```yaml
---
title: "Documentation"
listStyle: "simple"
---

New here? Start with the installation.
```

| `listStyle` | Shows | Suits |
|:------------|:------|:------|
| `archive` (default) | titles and dates, grouped by year | blogs |
| `summary` | featured images, summaries and tags, as on the home page | news, blogs |
| `simple` | titles, each with the `description` of the page, if any | documentation, projects |
| `cards` | a grid of cards, each with the featured image, title and `description` of the page | projects, portfolios |
| `none` | only the content of `_index.md` | pages that you lay out yourself |

`archive` sorts pages by date and puts those without a date at the end.
`summary`, `simple` and `cards` put pages with a nonzero `weight` in their front matter first, the lowest weight at the top, and then the others, the newest first.

`cards` shows `featuredImage` and uses `featuredImagePreview` only without it, while `summary` prefers the preview. Images are cropped to the ratio of 1200 × 630 pixels.

To change the default of all sections, set `params.section.listStyle` in the [site configuration](/docs/configuration/reference/).

To list other sections than `posts` on the home page and in its RSS feed, name their directories in `params.home.posts.sections`, such as `["posts", "news"]`. `posts` includes the pages of other sections with `type: posts`. Pages with a `weight` come first here too.
