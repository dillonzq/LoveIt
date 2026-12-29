---
weight: 208
title: "Markdown 输出和 llms.txt"
description: "为每个页面发布 Markdown 版本, 并生成 llms.txt 与 llms-full.txt 索引."
---

{{< version 0.4.2 >}}

使用 Hugo 内置的 `markdown` 输出格式, 每个页面在 `index.html` 旁边还会生成一个 `index.md`:

```toml
[outputs]
  page = ["HTML", "markdown"]
```

有这个输出的每个页面都会在 `<head>` 中用 `<link rel="alternate" type="text/markdown">` 链接它的 Markdown 版本, 工具和 LLM 爬虫无需解析页面就能找到它.
`[params.page]` 中的 `linkToMarkdown` 还会在文章底部显示指向它的链接.

主题还提供了一个默认的 [llms.txt](https://llmstxt.org/) 模板 `layouts/home.llms.txt`.
要生成 `/llms.txt`, 在你的 [网站配置](/docs/configuration/reference/) 中定义 `llms` 输出格式, 并把它加入 `home` 的 outputs:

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

`llms.txt` 以网站标题和 `[params]` 中的 `description` 开头.
它先在以网站语言显示的 "页面" 标题下列出不属于任何章节的页面, 再在以章节标题为标题的小节下列出每个顶级章节的页面, 包括嵌套章节中的页面.
每个页面有 Markdown 版本时链接到 Markdown 版本, 否则链接到 HTML 页面, 并附上其前置参数中的 `description`.
对搜索隐藏的页面 (`hiddenFromSearch`), {{< version 0.4.5 >}} 对搜索引擎隐藏的页面 (`hiddenFromSearchEngines`) 以及两者都不生成的页面不会列出.
多语言网站的每种语言各有一个 `llms.txt`, 位于该语言的根目录, 例如 `/zh-cn/llms.txt`.
每个页面都会用 `<link rel="describedby">` 链接其语言的 `llms.txt`.

要修改内容, 把主题的 `layouts/home.llms.txt` 复制到你项目的 `layouts/home.llms.txt` 再编辑.

{{< version 0.4.5 changed >}} 页面的 Markdown 版本以标题, `description`, `URL` (HTML 页面, 否则为 Markdown 版本本身), 不同时的 `canonicalURL` 和日期开头, 然后是页面内容.
内容中的链接保持原样: 相对链接相对于页面的 `URL` 解析.
主题的 shortcode 会渲染为 Markdown:
`admonition` 变为以粗体标题开头的引用,
{{< version 1.0.0 >}} `tabs` 变为各选项卡的粗体标题和内容,
{{< version 1.0.0 >}} `cards` 变为带说明的链接列表,
{{< version 1.0.0 >}} `steps` 变为其中的内容,
{{< version 1.0.0 >}} `code` 变为带标题的围栏代码块,
{{< version 1.0.0 >}} `icon` 变为它的 label, 没有时不输出,
`image` 变为 Markdown 图片, 标题 (caption) 在其后,
`link` 和 `person` 变为 Markdown 链接,
`highlight`, `mermaid`, {{< version 1.0.0 changed >}} `echarts` 和带 `code` 的 `typeit` 变为围栏代码块,
`bilibili`, `gist`, `mapbox`, `music` 和 `version` 变为链接,
`raw`, `style` 和 `typeit` 保留其内容,
`script` 不输出任何内容.
shortcode 中的链接和图片使用绝对 URL.
没有 Markdown 模板的 shortcode, 例如 Hugo 内置的 `figure` 和 `youtube` 或你自己的 shortcode, 会渲染为 HTML.
要把你自己的 shortcode 渲染为 Markdown, 在它的 HTML 模板旁边添加 `layouts/_shortcodes/<name>.md`, 并为 `llms-full.txt` 添加 `<name>.llmsfull.txt`.

{{< version 0.4.5 >}} `llms-full.txt` 按相同顺序包含 `llms.txt` 列出的每个页面的 Markdown 版本, 供只读取一个文件的工具使用.
要生成 `/llms-full.txt`, 定义 `llmsfull` 输出格式, 并把它加入 `home` 的 outputs:

```toml
[outputFormats.llmsfull]
  baseName = "llms-full"
  mediaType = "text/plain"
  isPlainText = true
  notAlternative = true

[outputs]
  home = ["HTML", "RSS", "JSON", "llms", "llmsfull"]
```

其中每个页面以其 `URL` 开头, 页面的相对链接相对于它解析.
`llms.txt` 会在 "Full content" 标题下链接它.
要修改它, 把主题的 `layouts/home.llmsfull.txt` 复制到你的项目中.
两个文件都列出 `layouts/_partials/function/llms-pages.html` 中的页面: 要在两者中都排除某些页面, 请覆盖该 partial, 而不是 `home.llms.txt`.

{{< admonition warning "删除旧的 Markdown 输出设置" >}}
基于早期版本示例的网站配置用下面的设置生成 `.md` 文件:

```toml
[mediaTypes]
  [mediaTypes."text/plain"]
    suffixes = ["md"]

[outputFormats.MarkDown]
  mediaType = "text/plain"
  isPlainText = true
  isHTML = false
```

在加入 `llms` 输出格式之前删除这两项, 并在 `page` 的 outputs 中使用 `markdown`.
否则 `text/plain` 文件会以 `.md` 结尾: Hugo 会查找 `home.llms.md` 而不生成 `llms.txt`, 并且再也找不到页面的 Markdown 模板.
{{< /admonition >}}
