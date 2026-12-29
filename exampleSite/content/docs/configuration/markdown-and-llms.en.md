---
weight: 208
title: "Markdown Output and llms.txt"
description: "Publish Markdown versions of pages alongside llms.txt and llms-full.txt indexes."
---

{{< version 0.4.2 >}}

With the `markdown` output format, which is built into Hugo, each page is also published as `index.md` next to its `index.html`:

```toml
[outputs]
  page = ["HTML", "markdown"]
```

Every page that has this output links its Markdown version in the `<head>` with `<link rel="alternate" type="text/markdown">`, so tools and LLM crawlers find it without parsing the page.
`linkToMarkdown` in `[params.page]` also shows a link to it in the post footer.

The theme also has a default [llms.txt](https://llmstxt.org/) template, `layouts/home.llms.txt`.
To publish `/llms.txt`, define the `llms` output format and add it to the outputs of `home` in your [site configuration](/docs/configuration/reference/):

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

`llms.txt` starts with the site title and `description` in `[params]`.
It lists the pages outside any section under a "Pages" heading in the language of the site, then the pages of each top-level section under a heading with the section title, nested sections included.
Each page links to its Markdown version when it has one, otherwise to its HTML page, with the `description` from its front matter.
Pages hidden from search (`hiddenFromSearch`), {{< version 0.4.5 >}} pages hidden from search engines (`hiddenFromSearchEngines`) and pages that publish neither are left out.
A multilingual site has one `llms.txt` per language, in the root of each language, such as `/zh-cn/llms.txt`.
Each page links the `llms.txt` of its language with `<link rel="describedby">`.

To change the content, copy `layouts/home.llms.txt` of the theme to `layouts/home.llms.txt` in your project and edit it.

{{< version 0.4.5 changed >}} The Markdown version of a page starts with its title, `description`, its `URL` (the HTML page, otherwise the Markdown version itself), the `canonicalURL` when it is another one, and its dates, followed by its content.
Links in the content stay as written: relative links resolve against the `URL` of the page.
The shortcodes of the theme are rendered as Markdown:
`admonition` becomes a quote with its title in bold,
{{< version 1.0.0 >}} `tabs` the title of each tab in bold with its content after it,
{{< version 1.0.0 >}} `cards` a list of links with their descriptions,
{{< version 1.0.0 >}} `steps` its content,
{{< version 1.0.0 >}} `code` a fenced code block with its title,
{{< version 1.0.0 >}} `icon` its label, if any,
`image` a Markdown image with the caption after it,
`link` and `person` a Markdown link,
`highlight`, `mermaid`, {{< version 1.0.0 changed >}} `echarts` and `typeit` with `code` a fenced code block,
`bilibili`, `gist`, `mapbox`, `music` and `version` a link,
`raw`, `style` and `typeit` their content,
and `script` leaves nothing.
Links and images of shortcodes point to absolute URLs.
Shortcodes without a Markdown template, such as the built-in `figure` and `youtube` of Hugo or your own, are rendered as HTML.
To render your own shortcode as Markdown, add `layouts/_shortcodes/<name>.md` next to its HTML template, and `<name>.llmsfull.txt` for `llms-full.txt`.

{{< version 0.4.5 >}} `llms-full.txt` holds the Markdown version of every page that `llms.txt` lists, in the same order, for tools that read a single file.
To publish `/llms-full.txt`, define the `llmsfull` output format and add it to the outputs of `home`:

```toml
[outputFormats.llmsfull]
  baseName = "llms-full"
  mediaType = "text/plain"
  isPlainText = true
  notAlternative = true

[outputs]
  home = ["HTML", "RSS", "JSON", "llms", "llmsfull"]
```

Each page in it starts with its `URL`, against which its relative links resolve.
`llms.txt` links it under a "Full content" heading.
To change it, copy `layouts/home.llmsfull.txt` of the theme to your project.
Both files list the pages of `layouts/_partials/function/llms-pages.html`: to leave pages out of both, override that partial rather than `home.llms.txt`.

{{< admonition warning "Remove the old Markdown output settings" >}}
Site configurations based on the example of earlier versions make the `.md` files with these settings:

```toml
[mediaTypes]
  [mediaTypes."text/plain"]
    suffixes = ["md"]

[outputFormats.MarkDown]
  mediaType = "text/plain"
  isPlainText = true
  isHTML = false
```

Remove both before you add the `llms` output format, and use `markdown` in the outputs of `page`.
Otherwise `text/plain` files end in `.md`: Hugo looks for `home.llms.md` and publishes no `llms.txt`, and it no longer finds the Markdown template of the pages.
{{< /admonition >}}
