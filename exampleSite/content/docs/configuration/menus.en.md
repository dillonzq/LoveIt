---
weight: 201
title: "Menus"
description: "Configure top-level navigation items and dropdown submenus in hugo.toml."
---

Define navigation items under `[menu]` (`[[menu.main]]`) in `hugo.toml`, or per language under `[languages.<code>.menu]` on a [multilingual site](/docs/configuration/multilingual/#language-configuration). See [Basic Configuration](/docs/getting-started/first-site/#basic-configuration) for a starter menu.

## Submenus {#submenus}

{{< version 1.0.0 >}}

Set `parent` to the `identifier` of another menu entry to put an entry under it:

```toml
[[menu.main]]
  identifier = "docs"
  name = "Docs"
  pageRef = "/docs"

[[menu.main]]
  parent = "docs"
  name = "Install"
  pageRef = "/docs/install"

[[menu.main]]
  identifier = "more"
  name = "More"

[[menu.main]]
  parent = "more"
  name = "Friends"
  pageRef = "/friends"
```

The name of a parent with a link opens the link, and the arrow beside it unfolds the submenu. Without a link, the name unfolds it.
On phones, the submenu that contains the current page starts unfolded.

The menu has up to three levels. The third is listed below its parent, and deeper entries are not shown.
If the menu shows an extra entry named after a `parent`, no entry has that `identifier`.
