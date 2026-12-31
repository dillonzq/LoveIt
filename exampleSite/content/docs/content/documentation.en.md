---
weight: 305
title: "Documentation Layout"
description: "Use the docs layout with a sidebar page tree, breadcrumbs, and previous/next page links."
---

{{< version 1.0.0 >}}

Pages under `content/docs` use the documentation layout: a sidebar page tree, breadcrumbs above the title, and previous/next links at the bottom. On narrow screens, bottom buttons open the page tree and TOC.

Enable this layout for any other section in its `_index.md`. A site can host multiple independent doc trees:

```yaml
---
title: "Handbook"
cascade:
  type: docs
---
```

To restore the regular layout for `content/docs` and all its pages, use `cascade` in its `_index.md`:

```yaml
---
title: "Documentation"
cascade:
  type: page
---
```

The sidebar mirrors your folders. Give every subfolder an `_index.md`, or its pages appear under the parent folder.
Weighted pages (`weight`) sort first (lowest first), and previous/next links follow the tree order across sections.

Optional front matter fields:

* **linkTitle**: Shorter title for the sidebar, breadcrumbs, and pager links.
* **sidebar.open**: Set `true` to keep a section expanded by default (otherwise only ancestors of the current page open). On the root `_index.md`, it opens all first-level sections except those with `false`.
* **sidebar.exclude**: Set `true` to exclude the page (and its children) from the sidebar, section list, and pager links.
* **prev**, **next**: Override neighbor links with a page path (such as `/docs/install`) or `false`.
* **listStyle**: How a docs section lists its pages: `simple` (default), `cards`, or `none`. Ignores `params.section.listStyle`.

```yaml
---
title: "Install the Theme on Your Site"
linkTitle: "Installation"
weight: 1
next: "/docs/configuration"
---
```

[Table of contents](/docs/content/front-matter/), [edit link](/docs/configuration/edit-link/), and comments use the same options as posts.

If you override `baseof.html`, sync it with the theme's version to include the sidebar and mobile drawer button.
