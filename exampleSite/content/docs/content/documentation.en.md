---
weight: 305
title: "Documentation Layout"
description: "Use the docs layout with a sidebar page tree, breadcrumbs, and previous/next page links."
---

{{< version 1.0.0 >}}

Pages in `content/docs` have a layout of their own: a tree of all pages beside the page, breadcrumbs above the title, and links to the previous and next pages. On narrow screens, buttons at the bottom open the tree and the table of contents.

To use it for another section, set the type of its pages in its `_index.md`. A site can have several documentations, each with its own tree:

```yaml
---
title: "Handbook"
cascade:
  type: docs
---
```

To keep the former look of `content/docs`, use `type: page` instead.

The tree follows the directories. Give each directory an `_index.md` file; without one, its pages are listed in the directory above it.
Pages with a `weight` in their front matter come first, the lowest weight at the top. The links to the previous and next pages follow the tree through the whole documentation.

These parameters in the front matter are all optional:

* **linkTitle**: a shorter title for the tree, the breadcrumbs and the links to the page.
* **sidebar.open**: `true` keeps a section open in the tree. Otherwise only the sections around the current page are open. In the `_index.md` at the root of the documentation, it opens the sections of the first level, except those with `false`.
* **sidebar.exclude**: `true` leaves the page, and those below it, out of the tree, the list of its section, and the links to the previous and next pages.
* **prev**, **next**: the path of another page to link to, such as `/docs/install`, or `false` for none.
* **listStyle**: how a section page lists its pages after its content: `simple` (default), `cards` or `none`. The default of the site, `params.section.listStyle`, does not apply here.

```yaml
---
title: "Install the Theme on Your Site"
linkTitle: "Installation"
weight: 1
next: "/docs/configuration"
---
```

The [table of contents](/docs/content/front-matter/), the [edit link](/docs/configuration/edit-link/) and the comments use the same options as in posts.

If your site has its own copy of `baseof.html`, update it from the theme's version, which has the tree and the button that opens it on narrow screens.
