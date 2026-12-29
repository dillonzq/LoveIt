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

# Change the default theme to be used when building the site with Hugo
# the module path of the theme as a Hugo Module, or "LoveIt" for the theme in the "themes/LoveIt" directory
theme = "github.com/dillonzq/LoveIt"

# website title
title = "My New Hugo Site"

# language code ["en", "zh-CN", "fr", "pl", ...]
locale = "en"
# language name ["English", "简体中文", "Français", "Polski", ...]
label = "English"

# Menu config
[menu]
  [[menu.main]]
    weight = 1
    identifier = "posts"
    # you can add extra information before the name (HTML format is supported), such as icons
    pre = ""
    # you can add extra information after the name (HTML format is supported), such as icons
    post = ""
    name = "Posts"
    url = "/posts/"
    # title will be shown when you hover on this menu link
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

# Markup related configuration in Hugo
[markup]
  # Syntax Highlighting (https://gohugo.io/content-management/syntax-highlighting)
  [markup.highlight]
    # false is a necessary configuration (https://github.com/dillonzq/LoveIt/issues/158)
    noClasses = false
```

{{< admonition >}}
Set the theme in `hugo.toml`, as above, so that you do not need the `--theme` option for each command.
{{< /admonition >}}

## Create Your First Post {#first-post}

Posts are in the `content/posts` directory. Create one:

```bash
hugo new posts/first_post.md
```

Open `content/posts/first_post.md`, change the `title` and write some content below the front matter.

Other pages, such as an about page, are outside `content/posts`: create one with `hugo new about.md`.
See [Contents Organization](/docs/content/organization/) for where to keep your files.

{{< admonition >}}
New pages, including posts, are drafts (`draft: true`), which Hugo leaves out of the site. To publish a page, set `draft: false` in its front matter.
{{< /admonition >}}

## Launching the Website Locally {#preview}

Start the local server:

```bash
hugo server -D
```

Open `http://localhost:1313`. The `-D` (`--buildDrafts`) flag includes drafts in the preview.

![Basic configuration preview](basic-configuration-preview.png "Basic configuration preview")

{{< admonition tip >}}
The page refreshes when you save a file.
{{< /admonition >}}

{{< admonition >}}
Some features of the theme use `.Scratch` in Hugo.
Add `--disableFastRender` for a reliable live preview of the page you are editing:

```bash
hugo server -D --disableFastRender
```

{{< /admonition >}}
