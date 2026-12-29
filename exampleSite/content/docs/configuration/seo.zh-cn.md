---
weight: 207
title: "SEO 与分享"
description: "控制搜索引擎抓取, robots.txt, JSON-LD 结构化数据和社交分享图片."
---

控制搜索引擎对网站的抓取与收录, 自定义 JSON-LD 结构化数据, 并设置社交分享卡片使用的图片.

## 搜索引擎和 robots.txt {#robots}

{{< version 0.4.3 >}}

在 `production` 以外的[运行环境](https://gohugo.io/methods/hugo/environment/)中, 例如使用 `hugo --environment staging` 构建的预发布网站,
每个页面和别名重定向页面都有 `<meta name="robots" content="noindex, nofollow">`,
这样抓取了预览部署的搜索引擎会把它排除在搜索结果之外.
只把 `production` 环境的构建结果部署为公开网站. Hugo 默认在 `production` 环境中构建.

{{< admonition warning "搜索引擎必须能够抓取页面" >}}
搜索引擎只有在可以抓取一个页面时才能看到它的 `noindex` meta 标签.
主题的 `robots.txt` 允许爬虫抓取所有页面, 在 `production` 以外的环境中也是如此; 对一个页面使用 `Disallow` 规则反而可能让它的 URL 留在搜索结果中.
必须保密的预览需要在托管平台上使用密码或其他身份验证: `noindex` 只能把公开的页面排除在搜索结果之外.
这个 meta 标签也不覆盖图片和 PDF 等文件; 对于必须排除在搜索结果之外的公开文件, 请让托管平台发送 `X-Robots-Tag: noindex` 响应头.
{{< /admonition >}}

在 `production` 环境中, front matter 中设置了 `hiddenFromSearchEngines: true` 的页面会有 `<meta name="robots" content="noindex">`, 并且不会出现在 `sitemap.xml` 中, 包括其翻译页面的 `hreflang` 备用链接.
在 `[params.page]` 中设置 `hiddenFromSearchEngines = true` 可以默认隐藏所有页面, 然后在页面的 front matter 中设置 `hiddenFromSearchEngines: false` 重新显示这个页面.
front matter 中设置了 `sitemap.disable: true` 的页面在 `sitemap.xml` 中没有自己的条目, 但和 Hugo 一样, 仍然可能作为其翻译页面的备用链接出现.

在 `enableRobotsTXT = true` 时, `robots.txt` 允许所有爬虫.
在 `production` 环境中, 它还会链接 `baseURL` 下以[站点地图配置](https://gohugo.io/configuration/sitemap/)中的 `filename` (默认为 `sitemap.xml`) 命名的站点地图.
爬虫只读取主机根目录下的 `robots.txt`: 如果 `baseURL` 带有路径, 例如 `https://example.org/project/`, 请把规则和 `Sitemap` 行放到主机根目录的 `robots.txt` 中.
如果要添加你自己的规则, 或者在关闭站点地图后删除 `Sitemap` 行, 把主题的 `layouts/robots.txt` 复制到你项目的 `layouts/robots.txt` 并编辑它.

## 结构化数据 {#structured-data}

{{< version 0.4.5 >}}

除 404 页面外, 每个页面都有一个供搜索引擎读取的 [JSON-LD](https://json-ld.org/) `@graph`: 网站作者 (`params.author`) 作为 `Person`, `WebSite`,
页面本身, 页面的面包屑导航 (首页除外), 以及文章的 `BlogPosting`. 这些节点通过 `@id` 互相引用, 因此搜索引擎会把网站的文章和页面视为同一个人的作品.
首页, 分区, 分类和分类项页面是 `CollectionPage`, 但[落地页](/docs/content/home-and-landing/#landing-pages)和使用自定义[模板](/docs/content/home-and-landing/#home-template)且不列出文章的首页是 `WebPage`; 首页, 分区和分类项页面以 `ItemList` 列出当前页的文章.
`Person` 的图片是 `params.author.avatar`, 否则在启用首页个人资料时使用其头像.
当文章有 Markdown [输出格式](https://gohugo.io/configuration/output-formats/)时, 会以 `MediaObject` 链接其 Markdown.

非文章页面是 `WebPage`; 前置参数中的 `seo.schemaType` 可以选择其他类型, 例如 `AboutPage`, `ContactPage` 或 `ProfilePage`. 它对文章和列表页面无效, 并会打印警告.
`ProfilePage` 的主体是网站作者.

前置参数中的 `seo.schema` 向 graph 添加节点. 对非文章页面, 第一个节点是页面的主体 (`mainEntity`), 除非页面已有主体: `ProfilePage` 的主体是网站作者, 列表页面的主体是其 `ItemList`.
没有 `@id` 的节点会得到页面 URL 加上 `#schema-1`, `#schema-2` 等. 网站作者的 `@id` 是网站根 URL 加上 `#person`, 可以用它引用作者:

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
`seo.schema` 必须是列表, 即 TOML 中的 `[[seo.schema]]` 或 YAML 中 `seo:` 下的 `schema: [...]`: Hugo 会将前置参数中映射的键转为小写, 而 `sameAs` 等 schema.org 键区分大小写. 使用映射或单个值会打印警告.
{{< /admonition >}}

## 分享图片和结构化数据 {#social-images}

{{< version 0.4.1 changed >}}

页面被分享到社交网络时显示的图片, 以及结构化数据中的图片, 来自以下第一个已设置的项:

1. 前置参数中的 `seo.images`
2. 前置参数中的 `images`
3. 特色图片: `featured-image` 资源或 `featuredImage`, 否则是 `featured-image-preview` 资源或 `featuredImagePreview`
4. 页面包中名称包含 `feature`, `cover` 或 `thumbnail` 的图片
5. 网站配置中的 `params.page.seo.images`, 其次是 `params.images`, 最后是 `params.seo.image`

每张图片可以是页面资源, `assets/` 或 `static/` 下文件的路径, 或者 URL.
SVG 图片不会用于 Open Graph 和 Twitter Cards, 因为社交网络无法显示它们.

[排查分享图、Bluesky 按钮和 PDF 链接](/docs/troubleshooting/#sharing-and-files)。
