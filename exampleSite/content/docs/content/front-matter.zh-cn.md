---
weight: 302
title: "前置参数"
description: "在前置参数中设置页面元信息、作者、特色图片与单页选项。"
---

Hugo 支持 `yaml`、`toml` 或 `json` 格式的前置参数。

{{< admonition >}}
仅在需要覆盖[网站配置](/docs/configuration/reference/)中 `page` 默认值时填写对应字段。
{{< /admonition >}}

前置参数示例：

```yaml
---
title: "我的第一篇文章"
subtitle: ""
date: 2020-03-04T15:58:26+08:00
lastmod: 2020-03-04T15:58:26+08:00
draft: true
author: ""
authors: []
description: ""
license: ""
images: []
canonicalURL: ""

tags: []
categories: []

featuredImage: ""
featuredImageCaption: ""
featuredImagePreview: ""

hiddenFromHomePage: false
hiddenFromSearch: false
hiddenFromSearchEngines: false
lightbox: true
linkToMarkdown: true
linkToCanonical: true
rssFullText: false

toc:
  enable: true
  keepStatic: false
  auto: true
code:
  copy: true
  icon: true
  maxShownLines: 20
  lineNos: false
  wrap: false
  render:
    goat: true
    mermaid: true
    echarts: true
mermaid:
  renderer: pele
math:
  enable: false
  # ...
map:
  # ...
share: true
comment:
  enable: true
  # ...
library:
  css:
    # someCSS = "some.css"
    # 位于 "assets/"
    # 或者
    # someCSS = "https://cdn.example.com/some.css"
  js:
    # someJS = "some.js"
    # 位于 "assets/"
    # 或者
    # someJS = "https://cdn.example.com/some.js"
seo:
  images: []
  # ...
---
```

* **title**：页面标题。
* **subtitle**：{{< version 0.2.0 >}} 页面副标题。
* **date**：创建日期时间，默认取前置参数 `date`（可在[网站配置](/docs/configuration/reference/)中调整来源）。
* **lastmod**：上次修改日期时间。
* **draft**：设为 `true` 时不输出，除非运行 `hugo` 时加上 `--buildDrafts`/`-D`。
* **author**：`params.authors` 中的键名（不区分大小写）或作者名；留空取 `params.author`。
* **authors**：{{< version 0.4.3 >}} 多位作者列表（如 `[alice, bob]`），替代 `author`，在文章元信息中以逗号分隔。
  每项依次按 `params.authors` 键名、`params.author.name`、`params.authors` 名字查找。
  在[网站配置](/docs/configuration/reference/)中匹配到的作者会显示链接与头像，并在结构化数据中附带 `jobTitle`、`sameAs` 和 `alternateName`。
  未匹配到的作者仅显示名字和图标；若网站启用 `authors` [分类](https://gohugo.io/content-management/taxonomies/)，无链接作者会指向其分类页。
* **authorLink**：{{< version 1.0.0 deleted >}} 在 `params.authors` 中配置 `link`，并用 `author` 引用键名（见[弃用的配置](/docs/upgrade/deprecated-options/)）。
* **authorAvatar**：{{< version 1.0.0 deleted >}} 在 `params.authors` 中配置 `avatar`，并用 `author` 引用键名（见[弃用的配置](/docs/upgrade/deprecated-options/)）。
* **description**：页面描述。
* **license**：文章专属许可协议。
* **images**：Open Graph 和 Twitter Cards 使用的图片。
* **canonicalURL**：{{< version 0.4.3 >}} 本页转载自其他网站时，填写原文地址（如首发于 Medium 或 dev.to 的文章）。仅适用于普通页面。
  替换 `<link rel="canonical">`、`og:url` 和结构化数据中的永久链接（搜索引擎仍可能另行选择）。
  与永久链接不同时，该页不进入网站地图，并在标题下方显示“原文发布于”链接（见 `linkToCanonical`）。
  须为使用域名的 http(s) 地址（不能是 IP），不含用户名和片段（`#`）。
  国际化域名写成 Punycode，其他非 ASCII 字符和空格使用百分号编码。`baseURL` 中的国际化域名也要写成 Punycode，否则无法识别指向本页的地址。
  `canonicalURL: ""` 保持永久链接；无效值，或首页、栏目、分类页的非空值会警告并忽略。

* **tags**：页面标签。
* **categories**：页面分类。

* **featuredImage**：文章特色图片。
* **featuredImageCaption**：{{< version 0.4.3 >}} 特色图片下方的行内 Markdown 说明（仅限单页设置），如 `Photo by [Jane Doe](https://example.com/jane) on [Pexels](https://www.pexels.com/)`。
* **featuredImagePreview**：首页预览用的特色图片。

* **hiddenFromHomePage**：设为 `true` 时不在首页显示。
* **hiddenFromSearch**：{{< version 0.2.0 >}} 设为 `true` 时不在搜索结果显示；使用 `hugo` 引擎时正文仍留在公开索引中（见[搜索](/docs/configuration/search/)）。
* **hiddenFromSearchEngines**：{{< version 0.4.3 >}} 设为 `true` 时阻止搜索引擎收录并移出网站地图（见[搜索引擎和 robots.txt](/docs/configuration/seo/#robots)）。
* **lightbox**：{{< version 0.4.5 >}} 设为 `true` 时在灯箱中打开带链接的图片（含标题的 Markdown 图片与 [`image` 和 `figure` shortcode](/docs/shortcodes/image/) 中启用 **linked** 且未设置 **link** 的图片）。仅在含此类图片的页面加载。取代 [**lightgallery**](/docs/upgrade/deprecated-options/) {{< version 1.0.0 deleted >}}。
* **ruby**、**fraction**、**fontawesome**：{{< version 1.0.0 deleted >}} 请删除（见[替换已移除的 Markdown 语法](/docs/upgrade/from-0-4/#markdown-syntax)）。
* **fontawesomeCSS**：{{< version 1.0.0 deprecated >}} 见[替换 Font Awesome 图标](/docs/upgrade/from-0-4/#fontawesome)。
* **linkToMarkdown**：设为 `true` 时在页脚显示 Markdown 链接。
* **editURL**：{{< version 1.0.0 >}} 覆盖[网站配置](/docs/configuration/edit-link/)中的编辑链接，设为 `false` 则隐藏。
* **prev**、**next**：{{< version 0.3.0 >}} {{< version 1.0.0 changed >}} 用页面路径（如 `/posts/hello`）替换文章末尾的上一页或下一页链接，设为 `false` 则隐藏。[文档](/docs/content/documentation/)页面也支持。
* **linkToCanonical**：{{< version 0.4.3 >}} 设为 `true` 时为 `canonicalURL` 显示“原文发布于”链接。
* **rssFullText**：{{< version 0.2.4 >}} 设为 `true` 时在 RSS 中输出全文。
* **showContent**：{{< version 1.0.0 >}} 用于首页和[栏目](/docs/content/sections/)的 `_index.md`：列表分页时，正文每页都显示（`all`，默认）或仅第一页显示（`first`）。

* **toc**：{{< version 0.2.9 changed >}} 同[网站配置](/docs/configuration/reference/)中的 `params.page.toc`（`enable`、`keepStatic`、`auto`）。`toc: true` 按网站默认显示，`toc: false` 隐藏。
  {{< version 1.0.0 >}} 除[文档](/docs/content/documentation/)和使用[文章外观](/docs/content/sections/#post-look)的页面外，须在前置参数或栏目 `cascade` 中设 `toc: true`（或在 `toc` 下设 `enable: true`）才显示目录；`params.page.toc.enable` 仅作用于前两类页面。
* **code**：{{< version 0.2.0 >}} 同[网站配置](/docs/configuration/reference/)中的 `params.page.code`，含 `copy`、`icon`、`maxShownLines`、`lineNos`/`wrap`（[代码块](/docs/content/code-blocks/)）及 `render.goat`/`render.mermaid`/`render.echarts`（[图表](/docs/content/diagrams/)）。
* **mermaid**：{{< version 0.4.2 >}} 同[网站配置](/docs/configuration/reference/)中的 `params.page.mermaid`，含 `renderer`（[图表](/docs/content/diagrams/)）。
* **math**：{{< version 0.2.0 changed >}} 同[网站配置](/docs/configuration/reference/)中的 `params.page.math`。
* **map**：{{< version 1.0.0 >}} 同[网站配置](/docs/configuration/reference/)中的 `params.page.map`。
* **share**：同[网站配置](/docs/configuration/reference/)中的 `params.page.share`。{{< version 0.4.5 >}} 支持按钮列表（如 `share: [X, Email]`）、`share: true` 或 `share: false`。
* **comment**：{{< version 0.2.0 changed >}} 同[网站配置](/docs/configuration/reference/)中的 `params.page.comment`。{{< version 0.4.2 >}} 用 `comment.mastodon.url` 指定 [Mastodon 评论](/docs/configuration/comments/#mastodon)的源帖。{{< version 0.4.3 >}} `comment.type` 切换评论系统，`comment: true` 强制显示，`comment: false` 隐藏。
* **library**：{{< version 0.2.7 >}} 同[网站配置](/docs/configuration/reference/)中的 `params.page.library`。
* **seo**：{{< version 0.2.10 >}} 同[网站配置](/docs/configuration/reference/)中的 `params.page.seo`。以下两项仅限前置参数（见[结构化数据](/docs/configuration/seo/#structured-data)）：
  * **seo.schemaType**：{{< version 0.4.5 >}} 非文章页的 schema.org 类型（如 `AboutPage`、`ContactPage`、`ProfilePage`，默认 `WebPage`）。
  * **seo.schema**：{{< version 0.4.5 >}} 为页面额外追加的 schema.org 节点列表。
* **security**：{{< version 0.4.4 >}} `security.contentSecurityPolicy` 向 `params.security.contentSecurityPolicy` 指令表追加来源和指令（见 [Content-Security-Policy](/docs/configuration/cdn-and-csp/#csp)）。

{{< admonition tip "自动更新 lastmod" >}}
主题在文章末尾以“更新于”显示 `lastmod`，并写入网站地图和结构化数据。
在网站配置中开启 `enableGitInfo = true` 后，Hugo 会优先使用文件最近一次 Git 提交日期，无需手动维护。
如需调整优先级，配置 Hugo 的[前置参数日期](https://gohugo.io/configuration/front-matter/#dates)。以下顺序优先前置参数 `lastmod`，其次 Git，最后文件修改时间：

```toml
[frontmatter]
  lastmod = ["lastmod", ":git", ":fileModTime", ":default"]
```

将 `":fileModTime"` 放第一位可始终使用文件修改时间。

Git 日期需要完整历史；浅克隆会让所有页面都显示最新一次提交的日期。GitHub Actions 中请为 `actions/checkout` 设置 `fetch-depth: 0`。
同时配置 `params.gitRepo` 可在日期旁显示[提交链接](/docs/troubleshooting/#language-menu-git)。
{{< /admonition >}}

{{< admonition tip >}}
{{< version 0.2.10 >}}

**featuredImage** 和 **featuredImagePreview** 支持[本地资源引用](/docs/content/organization/)。

在前置参数中将页面资源命名为 `name: featured-image` 或 `name: featured-image-preview` 时，无需再设置 `featuredImage` 或 `featuredImagePreview`：

```yaml
resources:
- name: featured-image
  src: featured-image.jpg
- name: featured-image-preview
  src: featured-image-preview.jpg
```
{{< /admonition >}}
