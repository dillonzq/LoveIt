---
weight: 208
title: "Markdown Output and llms.txt"
description: "Publish Markdown versions of pages alongside llms.txt and llms-full.txt indexes."
---

{{< version 0.4.2 >}}

Enable Hugo's built-in `markdown` output format to publish `index.md` beside each page's `index.html`:

```toml
[outputs]
  page = ["HTML", "markdown"]
```

Each page adds `<link rel="alternate" type="text/markdown">` in `<head>` so tools and LLM crawlers can locate it directly.
Set `linkToMarkdown` in `[params.page]` to also show a link in the post footer.

The theme ships a default [llms.txt](https://llmstxt.org/) template at `layouts/home.llms.txt`.
To publish `/llms.txt`, define `llms` and add it to `home` outputs in your [site configuration](/docs/configuration/reference/):

```toml
[outputFormats.llms]
  baseName = "llms"
  mediaType = "text/plain"
  isPlainText = true
  notAlternative = true

[outputs]
  home = ["HTML", "RSS", "JSON", "llms"]
  page = ["HTML", "markdown"]
```

`llms.txt` starts with the site title and `[params]` `description`.
It lists standalone pages under a localized "Pages" heading, followed by each top-level section (including nested sections) under its section title.
Each entry links to the page's Markdown file (or HTML if none) and includes its front matter `description`.
Pages with `hiddenFromSearch`, {{< version 0.4.5 >}} `hiddenFromSearchEngines`, or no published HTML/Markdown output are excluded.
Multilingual sites generate one `llms.txt` per language root (such as `/zh-cn/llms.txt`), linked from every page via `<link rel="describedby">`.

To customize it, copy `layouts/home.llms.txt` from the theme into your project's `layouts/home.llms.txt`.

{{< version 0.4.5 changed >}} Each page's Markdown output starts with its title, `description`, `URL` (HTML page, or the Markdown file itself), `canonicalURL` (if different), and dates, followed by its content.
Content links stay as written and resolve relative to the page `URL`.
Theme shortcodes convert to Markdown as follows:

* `admonition`: blockquote with a bold title
* {{< version 1.0.0 >}} `tabs`: each tab title in bold followed by its content
* {{< version 1.0.0 >}} `cards`: list of links with descriptions
* {{< version 1.0.0 >}} `steps`: inner content
* {{< version 1.0.0 >}} `code`: fenced code block with title
* {{< version 1.0.0 >}} `icon`: its label, if set
* `image`: Markdown image followed by its caption
* `link` and `person`: Markdown link
* `highlight`, `mermaid`, {{< version 1.0.0 changed >}} `echarts`, and `typeit` with `code`: fenced code block
* `bilibili`, `gist`, `mapbox`, `music`, and `version`: link
* `raw`, `style`, and `typeit`: inner content
* `script`: empty output

Shortcode links and images use absolute URLs.
Shortcodes without a Markdown template (such as Hugo's `figure`, `youtube`, or custom shortcodes) fall back to HTML.
To support Markdown for your own shortcode, add `layouts/_shortcodes/<name>.md` and `<name>.llmsfull.txt` (for `llms-full.txt`).

{{< version 0.4.5 >}} `llms-full.txt` bundles the Markdown of every page listed in `llms.txt`, in order, into a single file.
To publish `/llms-full.txt`, define `llmsfull` and add it to `home` outputs:

```toml
[outputFormats.llmsfull]
  baseName = "llms-full"
  mediaType = "text/plain"
  isPlainText = true
  notAlternative = true

[outputs]
  home = ["HTML", "RSS", "JSON", "llms", "llmsfull"]
```

Each page begins with its `URL` for resolving relative links, and `llms.txt` links it under "Full content".
Copy `layouts/home.llmsfull.txt` into your project to customize it.
Both files share `layouts/_partials/function/llms-pages.html`. Override that partial—not `home.llms.txt`—to filter pages from both.

{{< admonition warning "Remove the old Markdown output settings" >}}
Older configurations generated `.md` files with these blocks:

```toml
[mediaTypes]
  [mediaTypes."text/plain"]
    suffixes = ["md"]

[outputFormats.MarkDown]
  mediaType = "text/plain"
  isPlainText = true
  isHTML = false
```

Remove both before adding `llms`, and use `markdown` in `page` outputs.
Otherwise `text/plain` outputs end in `.md`: Hugo looks for `home.llms.md`, skips `llms.txt`, and breaks page Markdown templates.
{{< /admonition >}}
