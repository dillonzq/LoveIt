---
weight: 207
title: "SEO 与分享"
description: "控制搜索引擎抓取、robots.txt、JSON-LD 结构化数据和社交分享图片。"
---

控制搜索引擎收录，自定义 JSON-LD 结构化数据，并设置社交分享卡片图片。

## 搜索引擎和 robots.txt {#robots}

{{< version 0.4.3 >}}

在 `production` 以外的[运行环境](https://gohugo.io/methods/hugo/environment/)（如 `hugo --environment staging`），每个页面和别名跳转页都会加入 `<meta name="robots" content="noindex, nofollow">`，避免预览部署进入搜索结果。
请只将 `production` 构建部署为公开网站。Hugo 默认使用 `production` 环境。

{{< admonition warning "搜索引擎必须能够抓取页面" >}}
爬虫只有能抓取页面，才能看到 `noindex` 标签。
主题的 `robots.txt` 在所有环境中都允许抓取；用 `Disallow` 屏蔽反而可能让 URL 留在搜索结果中。
若预览须保密，请在托管平台设置密码或身份验证。`noindex` 只让页面不被收录，任何人仍能打开。
meta 标签不覆盖图片、PDF 等文件；如需屏蔽此类公开文件，请通过托管平台发送 `X-Robots-Tag: noindex` 响应头。
{{< /admonition >}}

在 `production` 环境下，前置参数设置 `hiddenFromSearchEngines: true` 会添加 `<meta name="robots" content="noindex">`，并将该页移出 `sitemap.xml` 及翻译页的 `hreflang` 链接。
在 `[params.page]` 中设 `hiddenFromSearchEngines = true` 可默认隐藏全站页面，再在单页前置参数中设 `hiddenFromSearchEngines: false` 单独放开。
前置参数设置 `sitemap.disable: true` 会移除该页在 `sitemap.xml` 中的自身条目，但仍可能作为翻译备用链接出现。

启用 `enableRobotsTXT = true` 时，`robots.txt` 允许所有爬虫。
在 `production` 环境下，它还会链接 `baseURL` 下的站点地图，文件名取自[站点地图配置](https://gohugo.io/configuration/sitemap/)的 `filename`（默认 `sitemap.xml`）。
爬虫只读主机根目录的 `robots.txt`。若 `baseURL` 含子路径（如 `https://example.org/project/`），请将规则和 `Sitemap` 行写入根目录的 `robots.txt`。
如需修改规则或移除 `Sitemap` 行，将主题的 `layouts/robots.txt` 复制到项目的 `layouts/robots.txt` 中编辑。

## 结构化数据 {#structured-data}

{{< version 0.4.5 >}}

除 404 外，每个页面都会输出一个 [JSON-LD](https://json-ld.org/) `@graph`：

* 网站作者（`params.author`，类型为 `Person`）和 `WebSite`
* 当前页面与面包屑导航（首页除外）
* 文章页附带 `BlogPosting`

文章指 `content/posts` 中的页面，以及设置了 `type: posts` 或 `type: post` 的页面，落地页和[文档](/docs/content/documentation/)页除外。只有文章的 Open Graph 类型为 `article`，其他页面为 `website`。

各节点通过 `@id` 相互关联，使搜索引擎识别出它们同属该作者。
首页、栏目、分类和分类项页使用 `CollectionPage`（首页、栏目和分类项页以 `ItemList` 列出当前页文章）。
[落地页](/docs/content/home-and-landing/#landing-pages)及不列文章的自定义[首页模板](/docs/content/home-and-landing/#home-template)使用 `WebPage`。
`Person` 图片优先取 `params.author.avatar`，否则在启用首页个人资料时取其头像。
带有 Markdown [输出格式](https://gohugo.io/configuration/output-formats/)的文章会以 `MediaObject` 链接其 Markdown 文件。

非文章页默认为 `WebPage`，可在前置参数中用 `seo.schemaType` 改为 `AboutPage`、`ContactPage` 或 `ProfilePage` 等。该项对文章和列表页无效，并会打印警告。`ProfilePage` 的主体为网站作者。

前置参数中的 `seo.schema` 可向 graph 追加节点。非文章页中，第一个节点自动成为页面主体（`mainEntity`），除非页面已有主体（`ProfilePage` 为作者，列表页为 `ItemList`）。
未设 `@id` 的节点会分配页面 URL 加 `#schema-1`、`#schema-2` 等。引用网站作者时，使用网站根 URL 加 `#person`：

```toml
+++
title = "My App"
[[seo.schema]]
"@type" = "SoftwareApplication"
name = "My App"
applicationCategory = "DeveloperApplication"
operatingSystem = "Web browser"
sameAs = ["https://github.com/me/my-app"]
author = { "@id" = "https://example.com/#person" }
+++
```

{{< admonition warning >}}
`seo.schema` 必须是列表（TOML 用 `[[seo.schema]]`，YAML 在 `seo:` 下用 `schema: [...]`）。Hugo 会把前置参数映射的键转为小写，但 `sameAs` 等 schema.org 键区分大小写。使用映射或单值会打印警告。
{{< /admonition >}}

## 分享图片和结构化数据 {#social-images}

{{< version 0.4.1 changed >}}

社交分享卡片与结构化数据按以下顺序取第一个已设置的项：

1. 前置参数中的 `seo.images`
2. 前置参数中的 `images`
3. 特色图片：`featured-image` 资源或 `featuredImage`，其次是 `featured-image-preview` 资源或 `featuredImagePreview`
4. 页面包中文件名含 `feature`、`cover` 或 `thumbnail` 的图片
5. 网站配置中的 `params.page.seo.images`，其次是 `params.images`，最后是 `params.seo.image`

每项可以是页面资源、`assets/` 或 `static/` 下的路径，或 URL。
社交平台不支持 SVG，因此 SVG 不会写入 Open Graph 和 Twitter Cards。

[排查分享图、Bluesky 按钮和 PDF 链接](/docs/troubleshooting/#sharing-and-files)。
