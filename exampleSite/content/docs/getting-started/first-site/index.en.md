---
weight: 102
title: "Your First Site"
description: "Add basic configuration in hugo.toml, create your first post, and preview the site locally."
lightbox: true
---

Configure the theme in `hugo.toml`, create your first post, and start the local preview server.

## Basic Configuration {#basic-configuration}

Edit `hugo.toml` in the root of your site.

```toml
baseURL = "http://example.org/"

# Default theme
# Module path for a Hugo Module, or "LoveIt" for "themes/LoveIt"
theme = "github.com/dillonzq/LoveIt"

# Site title
title = "My New Hugo Site"

# Language code ["en", "zh-CN", "fr", "pl", ...]
locale = "en"
# Language name ["English", "简体中文", "Français", "Polski", ...]
label = "English"

# Menus
[menu]
  [[menu.main]]
    weight = 1
    identifier = "posts"
    # Optional content before the name (HTML allowed), such as an icon
    pre = ""
    # Optional content after the name (HTML allowed), such as an icon
    post = ""
    name = "Posts"
    url = "/posts/"
    # Tooltip on hover
    title = ""
  [[menu.main]]
    weight = 2
    identifier = "tags"
    pre = ""
    post = ""
    name = "Tags"
    url = "/tags/"
    title = ""
  [[menu.main]]
    weight = 3
    identifier = "categories"
    pre = ""
    post = ""
    name = "Categories"
    url = "/categories/"
    title = ""

# Hugo markup settings
[markup]
  # Syntax highlighting (https://gohugo.io/content-management/syntax-highlighting)
  [markup.highlight]
    # Required by LoveIt (https://github.com/dillonzq/LoveIt/issues/158)
    noClasses = false
```

{{< admonition >}}
Set the theme in `hugo.toml` so you do not need `--theme` on every command.
{{< /admonition >}}

## Create Your First Post {#first-post}

Posts live in `content/posts`. Create one:

```bash
hugo new posts/first_post.md
```

Open `content/posts/first_post.md`, edit `title`, and write below the front matter.

Place other pages (such as an about page) outside `content/posts`, for example `hugo new about.md`.
See [Contents Organization](/docs/content/organization/) for directory layout.

{{< admonition >}}
New pages start as drafts (`draft: true`) and are excluded from builds. Set `draft: false` in front matter to publish.
{{< /admonition >}}

## Launching the Website Locally {#preview}

Start the local server:

```bash
hugo server -D
```

Open `http://localhost:1313`. The `-D` (`--buildDrafts`) flag includes drafts.

![Basic configuration preview](basic-configuration-preview.png "Basic configuration preview")

{{< admonition tip >}}
The page refreshes automatically when you save a file.
{{< /admonition >}}

{{< admonition >}}
Some theme features rely on Hugo's `.Scratch`.
Pass `--disableFastRender` for reliable live previews while editing:

```bash
hugo server -D --disableFastRender
```

{{< /admonition >}}
