---
weight: 302
title: "前置参数"
description: "在前置参数中设置页面元信息, 作者, 特色图片与单页选项."
---

**Hugo** 允许你在内容文件开头添加 `yaml`, `toml` 或者 `json` 格式的前置参数.

{{< admonition >}}
**不是所有**的以下前置参数都必须在你的每个页面中设置.
只有在页面的参数和你的 [网站设置](/docs/configuration/reference/) 中的 `page` 部分不一致时才有必要这么做.
{{< /admonition >}}

这是一个前置参数例子:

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
ruby: true
fraction: true
fontawesome: true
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
  maxShownLines: 50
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
mapbox:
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

* **title**: 页面标题.
* **subtitle**: {{< version 0.2.0 >}} 页面副标题.
* **date**: 这个页面创建的日期时间. 它通常是从前置参数中的 `date` 字段获取的, 但是也可以在 [网站配置](/docs/configuration/reference/) 中设置.
* **lastmod**: 上次修改内容的日期时间.
* **draft**: 如果设为 `true`, 除非 `hugo` 命令使用了 `--buildDrafts`/`-D` 参数, 这个页面不会被渲染.
* **author**: 页面内容的作者: `params.authors` 中某位作者的键名 (不区分大小写), 或者作者名. 如果没有设置, 作者是网站作者 `params.author`.
* **authors**: {{< version 0.4.3 >}} 页面内容的多位作者, 例如 `[alice, bob]`, 每一项的写法与 `author` 相同. 它会代替 `author`. 文章元信息中的作者像标签一样用逗号分隔.
  每一项依次按 `params.authors` 中作者的键名, 网站作者的名字 `params.author.name`, `params.authors` 中作者的名字查找.
  在 [网站配置](/docs/configuration/reference/) 中找到的作者会显示其链接和头像, 并在结构化数据中包含其 `jobTitle`, `sameAs` 和 `alternateName`.
  其他作者只显示名字和用户图标, 没有链接; 如果网站有 `authors` [分类](https://gohugo.io/content-management/taxonomies/), 没有链接的作者会链接到其分类页面.
* **authorLink**: {{< version 1.0.0 deleted >}} 请在 `params.authors` 中添加该作者及其 `link`, 并将 `author` 设为其键名 (参见 [弃用的配置](/docs/upgrade/deprecated-options/)).
* **authorAvatar**: {{< version 1.0.0 deleted >}} 请在 `params.authors` 中添加该作者及其 `avatar`, 并将 `author` 设为其键名 (参见 [弃用的配置](/docs/upgrade/deprecated-options/)).
* **description**: 页面内容的描述.
* **license**: 这篇文章特殊的许可.
* **images**: 页面图片, 用于 Open Graph 和 Twitter Cards.
* **canonicalURL**: {{< version 0.4.3 >}} 普通页面所转载的原文的链接, 例如首发在 Medium 或 dev.to 的文章.
  它会代替页面的永久链接用在 `<link rel="canonical">`, `og:url` 和结构化数据中, 告诉搜索引擎你希望展示哪个链接;
  搜索引擎仍可能选择其他链接. 与永久链接不同的规范链接还会让这个页面不出现在网站地图中,
  并在文章标题下方显示 "原文发布于" 及指向它的链接 (见 `linkToCanonical`).
  它必须是使用域名 (而不是 IP 地址), 且不含用户名和片段 (`#`) 的 http(s) 链接: 国际化域名需写成 Punycode,
  路径和查询中的其他非 ASCII 字符和空格需经过百分号编码, 就像从浏览器地址栏复制链接时那样.
  如果网站使用国际化域名, `baseURL` 也需写成 Punycode, 这样指向页面自身的 `canonicalURL` 才能被识别.
  空值 (例如 `canonicalURL: ""`) 使用永久链接; 无效的值, 或者在首页, 栏目和分类页面中设置的任何非空值, 会输出构建警告并且不会被使用.

* **tags**: 页面的标签.
* **categories**: 页面所属的类别.

* **featuredImage**: 文章的特色图片.
* **featuredImageCaption**: {{< version 0.4.3 >}} 显示在文章特色图片下方的说明, 支持行内 Markdown, 例如图片的署名: `Photo by [Jane Doe](https://example.com/jane) on [Pexels](https://www.pexels.com/)`. 只能在文章的前置参数中设置.
* **featuredImagePreview**: 用在首页预览的文章特色图片.

* **hiddenFromHomePage**: 如果设为 `true`, 这篇文章将不会显示在首页上.
* **hiddenFromSearch**: {{< version 0.2.0 >}} 如果设为 `true`, 这个页面将不会显示在搜索结果中. 使用搜索引擎 `hugo` 时, 它的文字仍然在公开的索引文件里 (参考 [搜索](/docs/configuration/search/)).
* **hiddenFromSearchEngines**: {{< version 0.4.3 >}} 如果设为 `true`, 这个页面会要求搜索引擎不要收录它, 并且不会出现在站点地图中 (参考 [搜索引擎和 robots.txt](/docs/configuration/seo/#robots)).
* **lightbox**: {{< version 0.4.5 >}} 如果设为 `true`, 内容中带链接的图片会在灯箱中打开: 有标题的 Markdown 图片, 以及 [`image` shortcode](/docs/shortcodes/image/) 中带链接的图片 (参考它的 **linked** 参数). 只有包含这类图片的页面才会加载灯箱, 因此为整个网站启用它不会增加其他页面的负担. 它取代了 [**lightgallery**](/docs/upgrade/deprecated-options/) {{< version 1.0.0 deleted >}}.
* **ruby**: {{< version 0.2.0 >}} 如果设为 `true`, 这个页面会使用 [上标注释扩展语法](/docs/content/markdown/#ruby).
* **fraction**: {{< version 0.2.0 >}} 如果设为 `true`, 这个页面会使用 [分数扩展语法](/docs/content/markdown/#fraction).
* **fontawesome**: {{< version 0.2.0 >}} 如果设为 `true`, 这个页面会使用 [Font Awesome 扩展语法](/docs/content/markdown/#fontawesome).
* **linkToMarkdown**: 如果设为 `true`, 内容的页脚将显示指向原始 Markdown 文件的链接.
* **editURL**: {{< version 1.0.0 >}} 编辑这篇文章的链接, 代替 [网站配置](/docs/configuration/edit-link/) 中的链接. `false` 表示不显示.
* **linkToCanonical**: {{< version 0.4.3 >}} 如果设为 `true`, 设置了 `canonicalURL` 的文章会在标题下方显示 "原文发布于" 及指向它的链接.
* **rssFullText**: {{< version 0.2.4 >}} 如果设为 `true`, 在 RSS 中将会显示全文内容.

* **toc**: {{< version 0.2.9 changed >}} 和 [网站配置](/docs/configuration/reference/) 中的 `params.page.toc` 部分相同, 包括 `enable`, `keepStatic` (是否保持使用正文前面的静态目录) 和 `auto`.
  `toc: true` 显示目录, 其他选项沿用网站配置; `toc: false` 不显示目录.
  {{< version 1.0.0 >}} 文章和[文档](/docs/content/documentation/)以外的页面只有在前置参数中设置 `toc: true` 或 `toc` 的 `enable: true` 才显示目录, 也可以在栏目的 `cascade` 中为其下所有页面设置. `params.page.toc.enable` 只对文章和文档有效.
* **code**: {{< version 0.2.0 >}} 和 [网站配置](/docs/configuration/reference/) 中的 `params.page.code` 部分相同, 包括 `copy`, `icon`, `maxShownLines`, `lineNos` / `wrap` (见 [代码块](/docs/content/code-blocks/)) 以及 `render.goat` / `render.mermaid` / `render.echarts` (见 [图表](/docs/content/diagrams/)).
* **mermaid**: {{< version 0.4.2 >}} 和 [网站配置](/docs/configuration/reference/) 中的 `params.page.mermaid` 部分相同, 包括 `renderer` (见 [图表](/docs/content/diagrams/)).
* **math**: {{< version 0.2.0 changed >}} 和 [网站配置](/docs/configuration/reference/) 中的 `params.page.math` 部分相同.
* **mapbox**: {{< version 0.2.0 >}} 和 [网站配置](/docs/configuration/reference/) 中的 `params.page.mapbox` 部分相同.
* **share**: 和 [网站配置](/docs/configuration/reference/) 中的 `params.page.share` 部分相同. {{< version 0.4.5 >}} 可以是按钮列表, 例如 `share: [X, Email]`; `share: true` 显示网站配置的按钮, `share: false` 不显示按钮.
* **comment**: {{< version 0.2.0 changed >}} 和 [网站配置](/docs/configuration/reference/) 中的 `params.page.comment` 部分相同. {{< version 0.4.2 >}} 将 `comment.mastodon.url` 设为一条帖子的链接, 该帖子的回复就是这个页面的评论 (见 [Mastodon 评论](/docs/configuration/reference/)). {{< version 0.4.3 >}} `comment.type` 选择这个页面使用的评论系统, `comment: true` 在这个页面显示网站的评论, `comment: false` 隐藏评论.
* **library**: {{< version 0.2.7 >}} 和 [网站配置](/docs/configuration/reference/) 中的 `params.page.library` 部分相同.
* **seo**: {{< version 0.2.10 >}} 和 [网站配置](/docs/configuration/reference/) 中的 `params.page.seo` 部分相同.
  以下两个键只能在页面的前置参数中设置, 见 [结构化数据](/docs/configuration/seo/#structured-data):
  * **seo.schemaType**: {{< version 0.4.5 >}} 非文章页面的 schema.org 类型, 例如 `AboutPage`, `ContactPage` 或 `ProfilePage`. 默认为 `WebPage`.
  * **seo.schema**: {{< version 0.4.5 >}} 页面额外添加的 schema.org 节点列表, 例如页面所介绍的软件或活动.
* **security**: {{< version 0.4.4 >}} `security.contentSecurityPolicy` 为这个页面的 `params.security.contentSecurityPolicy` 指令表添加来源和指令 (见 [Content-Security-Policy](/docs/configuration/cdn-and-csp/#csp)).

{{< admonition tip "自动更新 lastmod" >}}
主题把 `lastmod` 作为 "更新于" 日期显示在文章末尾, 并用于网站地图和结构化数据.
不需要手动设置它, 在网站配置中设置 `enableGitInfo = true` 即可:
Hugo 会使用最后一次修改该内容文件的 Git 提交的日期, 优先于前置参数中的 `lastmod`.
如果要改变这个顺序, 请配置 Hugo 的 [前置参数日期](https://gohugo.io/configuration/front-matter/#dates).
Hugo 会使用第一个有日期的来源. 下面的顺序让前置参数中的 `lastmod` 优先于 Git 日期,
对于 Git 没有跟踪的文件则使用文件的修改时间:

```toml
[frontmatter]
  lastmod = ["lastmod", ":git", ":fileModTime", ":default"]
```

如果要始终使用文件的修改时间, 把 `":fileModTime"` 放在第一位.

提交日期依赖 Git 历史: 如果构建服务只克隆了最新的一次提交,
所有页面都会得到这次提交的日期. 使用 GitHub Actions 时, 为 `actions/checkout` 设置 `fetch-depth: 0`.
要在日期旁显示[提交链接](/docs/troubleshooting/#language-menu-git)，还需设置 `params.gitRepo`。
{{< /admonition >}}

{{< admonition tip >}}
{{< version 0.2.10 >}}

**featuredImage** 和 **featuredImagePreview** 支持[本地资源引用](/docs/content/organization/)的完整用法.

如果带有在前置参数中设置了 `name: featured-image` 或 `name: featured-image-preview` 属性的页面资源,
没有必要在设置 `featuredImage` 或 `featuredImagePreview`:

```yaml
resources:
- name: featured-image
  src: featured-image.jpg
- name: featured-image-preview
  src: featured-image-preview.jpg
```
{{< /admonition >}}
