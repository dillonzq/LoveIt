---
weight: 201
title: "Menus"
description: "Configure navigation items and dropdown submenus in hugo.toml."
---

Define menus under `[menu]` (`[[menu.main]]`) in `hugo.toml`. For [multilingual sites](/docs/configuration/multilingual/#language-configuration), configure each language under `[languages.<code>.menu]`. See [Basic Configuration](/docs/getting-started/first-site/#basic-configuration) for a starter example.

## Icons {#icons}

{{< version 1.0.0 >}}

Set `icon` in the `params` of an entry to show an icon before its name. It takes [Font Awesome](https://fontawesome.com/search?ic=free) classes, or an icon of [another library](/docs/shortcodes/icon/#other-libraries):

```toml
[[menu.main]]
  name = "Home"
  pageRef = "/"
  [menu.main.params]
    icon = "fas fa-house"
```

For an icon alone, set `identifier`, `title` and `url` instead of `name` and `pageRef`.

## Submenus {#submenus}

{{< version 1.0.0 >}}

Set `parent` to another entry's `identifier` to nest an item under it:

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

When a parent has a link, clicking its name opens the link and the arrow toggles the submenu. Without a link, clicking the name toggles it.
On phones, the submenu containing the current page starts open.

Menus support up to three levels. The third level lists under its parent; deeper levels are hidden.
An extra item named after a `parent` means no entry uses that `identifier`.
