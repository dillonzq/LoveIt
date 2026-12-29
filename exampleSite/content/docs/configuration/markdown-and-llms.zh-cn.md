---
weight: 208
title: "Markdown 输出和 llms.txt"
description: "为每个页面发布 Markdown 版本，并生成 llms.txt 与 llms-full.txt 索引。"
---

{{< version 0.4.2 >}}

启用 Hugo 内置的 `markdown` 输出格式后，每个页面会在 `index.html` 旁生成 `index.md`：

```toml
[outputs]
  page = ["HTML", "markdown"]
```

页面 `<head>` 中会自动添加 `<link rel="alternate" type="text/markdown">`，便于工具和 LLM 爬虫直接发现。
在 `[params.page]` 中启用 `linkToMarkdown` 还会在文章底部显示对应链接。

主题自带默认的 [llms.txt](https://llmstxt.org/) 模板 `layouts/home.llms.txt`。
在[网站配置](/docs/configuration/reference/)中定义 `llms` 输出格式并加入 `home` 的 outputs，即可发布 `/llms.txt`：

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

`llms.txt` 以网站标题和 `[params]` 中的 `description` 开头。
它先在“页面”标题（按网站语言本地化）下列出独立页面，再按顶层栏目分别列出各栏目页面（含子栏目）。
每条链接优先指向 Markdown 版本（无则指向 HTML），并附带前置参数中的 `description`。
设置了 `hiddenFromSearch`、{{< version 0.4.5 >}} `hiddenFromSearchEngines`，或既无 HTML 也无 Markdown 输出的页面不会列出。
多语言网站在每种语言根目录下各生成一份 `llms.txt`（如 `/zh-cn/llms.txt`），各页面通过 `<link rel="describedby">` 关联。

如需自定义内容，将主题的 `layouts/home.llms.txt` 复制到项目的 `layouts/home.llms.txt` 后编辑。

{{< version 0.4.5 changed >}} 页面 Markdown 版本以标题、`description`、`URL`（HTML 地址，否则为 Markdown 地址）、`canonicalURL`（不同时）和日期开头，随后为正文。
正文中的相对链接保持原样，相对于页面 `URL` 解析。
主题 shortcode 按以下方式转为 Markdown：

* `admonition`：以粗体标题开头的引用块
* {{< version 1.0.0 >}} `tabs`：各选项卡粗体标题及内容
* {{< version 1.0.0 >}} `cards`：带说明的链接列表
* {{< version 1.0.0 >}} `steps`：内部正文
* {{< version 1.0.0 >}} `code`：带标题的围栏代码块
* {{< version 1.0.0 >}} `icon`：label 文本（未设则不输出）
* `image`：Markdown 图片及后附标题（caption）
* `link` 和 `person`：Markdown 链接
* `highlight`、`mermaid`、{{< version 1.0.0 changed >}} `echarts` 及带 `code` 的 `typeit`：围栏代码块
* `bilibili`、`gist`、`mapbox`、`music` 和 `version`：链接
* `raw`、`style` 和 `typeit`：内部内容
* `script`：不输出内容

shortcode 中的链接和图片统一使用绝对 URL。
没有 Markdown 模板的 shortcode（如 Hugo 内置的 `figure`、`youtube` 或自定义 shortcode）会渲染为 HTML。
要让自定义 shortcode 输出 Markdown，在其 HTML 模板旁添加 `layouts/_shortcodes/<name>.md`，并为 `llms-full.txt` 添加 `<name>.llmsfull.txt`。

{{< version 0.4.5 >}} `llms-full.txt` 按相同顺序汇总 `llms.txt` 中所有页面的 Markdown 内容，供单文件读取工具使用。
定义 `llmsfull` 输出格式并加入 `home` 的 outputs，即可生成 `/llms-full.txt`：

```toml
[outputFormats.llmsfull]
  baseName = "llms-full"
  mediaType = "text/plain"
  isPlainText = true
  notAlternative = true

[outputs]
  home = ["HTML", "RSS", "JSON", "llms", "llmsfull"]
```

其中每页以 `URL` 开头供相对链接解析，`llms.txt` 会在“Full content”标题下链接该文件。
如需自定义，将主题的 `layouts/home.llmsfull.txt` 复制到项目中修改。
两份文件共用 `layouts/_partials/function/llms-pages.html`；要同时排除页面，请覆盖该 partial 而非 `home.llms.txt`。

{{< admonition warning "删除旧的 Markdown 输出设置" >}}
早期示例配置通过以下两项生成 `.md` 文件：

```toml
[mediaTypes]
  [mediaTypes."text/plain"]
    suffixes = ["md"]

[outputFormats.MarkDown]
  mediaType = "text/plain"
  isPlainText = true
  isHTML = false
```

添加 `llms` 前须先删除这两项，并在 `page` 的 outputs 中改用 `markdown`。
否则 `text/plain` 文件会以 `.md` 结尾：Hugo 会查找 `home.llms.md` 而不生成 `llms.txt`，同时页面 Markdown 模板也会失效。
{{< /admonition >}}
