---
weight: 2
title: "主题文档 - 内容"
date: 2020-03-05T16:30:05+08:00
lastmod: 2020-03-05T16:30:05+08:00
draft: false
author: "Dillon"
description: "了解如何在 LoveIt 主题中快速, 直观地创建和组织内容."
images: []
resources:
- name: "featured-image"
  src: "featured-image.jpg"

tags: ["content", "Markdown"]
categories: ["documentation"]

lightbox: true

toc:
  auto: false
math:
  enable: true
---

了解如何在 **LoveIt** 主题中快速, 直观地创建和组织内容.

<!--more-->

## 1 内容组织 {#contents-organization}

以下是一些方便你清晰管理和生成内容的目录结构建议:

* 保持文章存放在 `content/posts` 目录, 例如: `content/posts/我的第一篇文章.md`
* 保持其他页面存放在 `content` 目录, 例如: `content/about.md`
* {{< version 0.4.5 >}} 使用相对路径链接到其他内容文件, 例如: `[关于](../about.md)`
* {{< version 0.5.0 changed >}} 或者使用从首页开始的路径链接到它的页面, 例如: `[关于](/about/)`. 主题会加上网站所在的子目录和当前页面的语言, 除非目标页面设置了不同的 `url`
* 本地资源组织

{{< admonition note "本地资源引用" >}}
{{< version 0.2.10 >}}

有三种方法来引用**图片**和**音乐**等本地资源:

1. 使用[页面包](https://gohugo.io/content-management/page-bundles/)中的[页面资源](https://gohugo.io/content-management/page-resources/).
   你可以使用适用于 `Resources.GetMatch` 的值或者直接使用相对于当前页面目录的文件路径来引用页面资源.
2. 将本地资源放在 **assets** 目录中, 默认路径是 `/assets`.
   引用资源的文件路径是相对于 assets 目录的.
3. 将本地资源放在 **static** 目录中, 默认路径是 `/static`.
   引用资源的文件路径是相对于 static 目录的.
   {{< version 0.5.0 changed >}} 以斜杠开头的路径, 例如 `/images/cover.jpg`, 在部署于子目录的网站中同样有效.

引用的**优先级**符合以上的顺序.

在这个主题中的很多地方可以使用上面的本地资源引用,
例如 **链接**, **图片**, `image` shortcode, `music` shortcode 和**前置参数**中的部分参数.

{{< version 0.4.2 >}} 页面资源或者 **assets** 目录中的图片会经过 Hugo 的[图片处理](https://gohugo.io/content-management/image-processing/).
Markdown 图片, `image` shortcode, 文章特色图片和首页头像都会这样处理
(网站 logo 只会带上 `width` 和 `height`):

* JPEG, PNG 和 WebP 图片会带上 `width` 和 `height`, 避免图片加载时页面发生偏移,
  并带上包含 WebP 副本的 `srcset`, 浏览器会下载适合屏幕的尺寸.
  {{< version 0.4.3 changed >}} Markdown 图片, `image` shortcode 和特色图片的副本宽度为 480, 768, 1024, 1440 和 1920 像素 (之前为 800),
  只生成比图片窄的副本, 再加上一个原始宽度的副本, 最宽不超过 1920 像素.
  它们的 `src` 是不超过 1024 像素的最宽副本, 所有副本都更宽时使用最窄的副本; 灯箱打开原图.
  {{< version 0.4.3 >}} [网站配置](../theme-documentation-basics#site-configuration)中 `params.image` 下的
  `widths` 和 `sizes` 用来设置这些副本的宽度和 `sizes` 属性,
  例如 `widths = [800]` 会像之前版本一样只生成一个副本.
  但与之前版本不同, 原图不再加入 `srcset`, 因此比 800 像素宽的图片只会加载 800 像素宽的副本;
  如果要在宽屏或高分辨率屏幕上保持清晰, 需要加上更大的宽度.
  每张图片最多生成五个副本, 没有 Hugo 资源缓存 (默认为 `resources/_gen`) 时构建会明显变慢, 之后的构建会复用缓存的副本.
  `widths = [480, 768, 1024]` 构建更快, 但图片在高分辨率屏幕上不够清晰.
  首页头像保留自己的宽度 (显示文章列表时为 96, 192 和 288 像素, 否则为 128, 256 和 384 像素), 不受这些设置影响,
  但同样适用上面的规则: 它的副本不会超过其中最大的宽度, `src` 是最宽的副本.
  图片会按照 Exif 方向信息旋转.
* GIF, BMP, TIFF 图片和 PNG, WebP 动图只会带上 `width` 和 `height`, 因此动图仍然会动.
  Hugo 无法解码的图片也是如此.
* SVG 等其他格式, **static** 目录中的文件和远程 URL 会原样使用.
  需要处理的图片请放在页面包或者 **assets** 目录中.

文章的特色图片和首页头像通常是首屏中最大的元素, 因此会立即以 `fetchpriority="high"` 加载.
其他图片使用浏览器原生的懒加载 (`loading="lazy"`).
{{< /admonition >}}

### 栏目页 {#section-pages}

{{< version 0.5.0 >}}

`content` 下的每个顶层目录 (例如 `content/docs`) 都是一个栏目, 有自己的页面 `/docs/`, 除非其中有 `index.md`. 更深层的目录需要有 `_index.md` 才是栏目.
栏目页会先显示 `_index.md` 的正文 (如果有), 再列出栏目中的页面. 列表有多页时, 只有第一页显示正文.
[搜索](../theme-documentation-basics#5-搜索) 也能找到这些正文, 除非 `hiddenFromSearch` 为 `true`.
在 `_index.md` 的前置参数中用 `listStyle` 选择列表样式:

```yaml
---
title: "文档"
listStyle: "simple"
---

新用户请先看 "安装".
```

| `listStyle` | 显示内容 | 适合 |
|:------------|:------|:------|
| `archive` (默认) | 标题和日期, 按年份分组 | 博客 |
| `summary` | 与主页相同的特色图片, 摘要和标签 | 新闻, 博客 |
| `simple` | 标题, 以及页面的 `description` (如果有) | 文档, 项目 |
| `cards` | 卡片网格, 每张卡片有页面的特色图片, 标题和 `description` | 项目, 作品集 |
| `none` | 只有 `_index.md` 的正文 | 自己排版的页面 |

`archive` 按日期排序, 没有日期的页面排在末尾.
`summary`, `simple` 和 `cards` 先列出前置参数中设置了非零 `weight` 的页面, 数字越小越靠前, 再从新到旧列出其他页面.

`cards` 优先显示 `featuredImage`, 没有时才用 `featuredImagePreview`, 而 `summary` 优先显示后者. 图片会按 1200 × 630 像素的比例裁剪.

如果要修改所有栏目的默认样式, 请在[网站配置](../theme-documentation-basics#site-configuration)中设置 `params.section.listStyle`.

如果要在首页和首页 RSS 中列出 `posts` 以外的栏目, 请在 `params.home.posts.sections` 中写上它们的目录名, 例如 `["posts", "news"]`. `posts` 包括其他栏目中 `type: posts` 的页面. 设置了 `weight` 的页面在这里同样排在前面.

### 文档 {#documentation}

{{< version 0.5.0 >}}

`content/docs` 中的页面有单独的布局: 页面旁边是所有页面的文档目录, 标题上方是面包屑导航, 页尾是上一页和下一页的链接. 在窄屏上, 用底部的按钮打开文档目录和本页目录.

要在其他栏目使用这种布局, 请在它的 `_index.md` 中设置页面的类型. 一个网站可以有多套文档, 各有自己的文档目录:

```yaml
---
title: "手册"
cascade:
  type: docs
---
```

如果想让 `content/docs` 保持原来的样子, 请改用 `type: page`.

文档目录与文件的目录结构一致. 请为每个目录添加 `_index.md` 文件; 没有这个文件的目录, 其中的页面会列在上一级目录下.
前置参数中设置了 `weight` 的页面排在前面, 数值越小越靠前. 上一页和下一页的链接按文档目录的顺序走完整套文档.

以下前置参数都是可选的:

* **linkTitle**: 用于文档目录, 面包屑导航和页面链接的较短标题.
* **sidebar.open**: 设为 `true` 时, 这个栏目在文档目录中始终展开. 默认只展开当前页面所在的各级栏目. 写在文档根目录的 `_index.md` 中时, 展开所有第一级栏目, 设为 `false` 的除外.
* **sidebar.exclude**: 设为 `true` 时, 该页面及其下级页面不出现在文档目录, 所在栏目的列表以及上一页和下一页的链接中.
* **prev**, **next**: 要链接的其他页面的路径, 例如 `/docs/install`; 设为 `false` 则不显示.
* **listStyle**: 栏目页在正文之后列出页面的样式: `simple` (默认), `cards` 或 `none`. 网站的默认值 `params.section.listStyle` 在这里不起作用.

```yaml
---
title: "在你的网站上安装主题"
linkTitle: "安装"
weight: 1
next: "/docs/configuration"
---
```

[目录](#front-matter), [编辑链接](../theme-documentation-basics#edit-link)和评论的选项与文章相同.

如果你的网站复制了 `baseof.html`, 请按主题的版本更新, 其中有文档目录和在窄屏上打开它的按钮.

### 首页模板 {#home-template}

{{< version 0.5.0 >}}

`params.home.template` 决定首页的样子. 多语言网站可以在 `[languages.<语言代码>.params.home]` 中为每种语言分别设置:

| 模板 | 内容 |
| --- | --- |
| `profile` | 个人网站或博客, 默认模板: 个人信息, `content/_index.md` 的正文和文章列表 |
| `landing` | [落地页](#landing-pages): `content/_index.md` 前置参数中的 `hero`, 然后是正文 |

要使用自己的模板, 请在你的网站中创建 `layouts/_partials/home/templates/<名称>.html`, 并设置 `template = "<名称>"`. 名为 `profile.html` 或 `landing.html` 的文件会替换主题的同名模板.
模板可以由主题的模块和你自己的 HTML 组成, 例如把头像, 大标题和文章列表放在一起:

```html
<div class="page landing">
  {{ partial "home/avatar.html" . }}
  {{ partial "home/hero.html" . }}
  {{ partial "home/social.html" . }}
  {{ partial "home/posts.html" . }}
</div>
```

| 模块 | 内容 | 设置位置 |
| --- | --- | --- |
| `home/avatar.html` | 头像 | `[params.home.profile]` |
| `home/social.html` | 社交链接 | `[params.home.profile]`, `[params.social]` |
| `home/profile.html` | 头像, 标题, 副标题和社交链接 | `[params.home.profile]` |
| `home/hero.html` | 大标题, 描述, 按钮和图片 | `content/_index.md` 中的 `hero` |
| `home/content.html` | 正文 | `content/_index.md` |
| `home/posts.html` | 带分页的文章列表 | `[params.home.posts]` |

外层的类名 `page home` 使用 `profile` 模板的样式, `page landing` 使用落地页的样式. 页面应当只有一个 `<h1>`: 大标题自带一个, 设置了标题的个人信息也有一个.

### 落地页 {#landing-pages}

{{< version 0.5.0 >}}

落地页用来介绍产品或项目. 首页请在 `[params.home]` 中设置 `template = "landing"`; 栏目页和单个页面请在前置参数中设置 `layout: landing`.
页面顶部是前置参数 `hero` 中的大标题, 描述, 图片和按钮, 下方是比其他页面更宽的正文. 正文可以用[卡片](../theme-documentation-extended-shortcodes#16-cards)和[选项卡](../theme-documentation-extended-shortcodes#14-tabs)等 shortcode 排版:

```yaml
---
title: "我的应用"
layout: "landing" # 首页不需要这一行
description: "我的应用让你的笔记保持同步."
hero:
  title: "笔记, *随处可用*"
  description: "在一台设备上写, 在**所有**设备上读."
  image: "images/app.png"
  alt: "笔记本电脑和手机上的应用界面"
  buttons:
    - { text: "开始使用", href: "/docs/", icon: "fas fa-rocket" }
    - { text: "源代码", href: "https://github.com/me/my-app", type: "secondary" }
---

## 特性

{{</* cards */>}}
  {{</* card title="快速" icon="fas fa-bolt" description="瞬间打开." */>}}
  {{</* card title="私密" icon="fas fa-lock" description="笔记只属于你." */>}}
{{</* /cards */>}}
```

`hero` 的所有字段都是可选的:

* **title** 和 **description**: 一行 Markdown. 不设置时显示页面的 `title` 和 `description`; `description: ""` 则不显示描述. 标题中的 `*强调*` 会换一种颜色, 并带有手绘风格的下划线.
* **image** 和 **alt**: 按钮下方的大图及其替代文本, 适合放宽幅截图. 图片可以是页面资源, `assets/` 或 `static/` 下文件的路径 (`static/` 下的文件以斜杠开头, 例如 `/images/app.png`), 或者 URL. 如需在分享页面时也显示它, 请把它写入 [`images`](#front-matter).
* **buttons**: 按钮, 其中 `text` 是文字, `href`, `type` 和 `icon` 与 [button](../theme-documentation-extended-shortcodes#15-button) shortcode 的参数相同.

首页变成落地页后, 不再显示个人信息和文章列表, `/page/2/` 及之后的分页也不再生成, RSS 不受影响. 栏目页变成落地页后, 不再列出其中的页面.
落地页不显示目录, 评论和日期.
如果你的网站复制了 `baseof.html`, 请按主题的版本更新, 它会在生成 `<head>` 之前渲染落地页.

页面背后的光由 `--hero-accent-color` 和 `--single-link-color` 两种颜色组成, 前者也是强调文字的颜色. 修改方法与[其他颜色](../theme-documentation-basics#style-customization)相同.

## 2 前置参数 {#front-matter}

**Hugo** 允许你在内容文件开头添加 `yaml`, `toml` 或者 `json` 格式的前置参数.

{{< admonition >}}
**不是所有**的以下前置参数都必须在你的每个页面中设置.
只有在页面的参数和你的 [网站设置](../theme-documentation-basics#site-configuration) 中的 `page` 部分不一致时才有必要这么做.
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
* **date**: 这个页面创建的日期时间. 它通常是从前置参数中的 `date` 字段获取的, 但是也可以在 [网站配置](../theme-documentation-basics#site-configuration) 中设置.
* **lastmod**: 上次修改内容的日期时间.
* **draft**: 如果设为 `true`, 除非 `hugo` 命令使用了 `--buildDrafts`/`-D` 参数, 这个页面不会被渲染.
* **author**: 页面内容的作者: `params.authors` 中某位作者的键名 (不区分大小写), 或者作者名. 如果没有设置, 作者是网站作者 `params.author`.
* **authors**: {{< version 0.4.3 >}} 页面内容的多位作者, 例如 `[alice, bob]`, 每一项的写法与 `author` 相同. 它会代替 `author`. 文章元信息中的作者像标签一样用逗号分隔.
  每一项依次按 `params.authors` 中作者的键名, 网站作者的名字 `params.author.name`, `params.authors` 中作者的名字查找.
  在 [网站配置](../theme-documentation-basics#site-configuration) 中找到的作者会显示其链接和头像, 并在结构化数据中包含其 `jobTitle`, `sameAs` 和 `alternateName`.
  其他作者只显示名字和用户图标, 没有链接; 如果网站有 `authors` [分类](https://gohugo.io/content-management/taxonomies/), 没有链接的作者会链接到其分类页面.
* **authorLink**: {{< version 0.5.0 deleted >}} 请在 `params.authors` 中添加该作者及其 `link`, 并将 `author` 设为其键名 (参见 [弃用的配置](../theme-documentation-basics#deprecated-options)).
* **authorAvatar**: {{< version 0.5.0 deleted >}} 请在 `params.authors` 中添加该作者及其 `avatar`, 并将 `author` 设为其键名 (参见 [弃用的配置](../theme-documentation-basics#deprecated-options)).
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
* **hiddenFromSearch**: {{< version 0.2.0 >}} 如果设为 `true`, 这个页面将不会显示在搜索结果中. 使用搜索引擎 `hugo` 时, 它的文字仍然在公开的索引文件里 (参考 [搜索](../theme-documentation-basics#5-搜索)).
* **hiddenFromSearchEngines**: {{< version 0.4.3 >}} 如果设为 `true`, 这个页面会要求搜索引擎不要收录它, 并且不会出现在站点地图中 (参考 [搜索引擎和 robots.txt](../theme-documentation-basics#robots)).
* **lightbox**: {{< version 0.4.5 >}} 如果设为 `true`, 内容中带链接的图片会在灯箱中打开: 有标题的 Markdown 图片, 以及 [`image` shortcode](../theme-documentation-extended-shortcodes#image) 中带链接的图片 (参考它的 **linked** 参数). 只有包含这类图片的页面才会加载灯箱, 因此为整个网站启用它不会增加其他页面的负担. 它取代了 [**lightgallery**](../theme-documentation-basics#deprecated-options) {{< version 0.5.0 deleted >}}.
* **ruby**: {{< version 0.2.0 >}} 如果设为 `true`, 这个页面会使用 [上标注释扩展语法](#ruby).
* **fraction**: {{< version 0.2.0 >}} 如果设为 `true`, 这个页面会使用 [分数扩展语法](#fraction).
* **fontawesome**: {{< version 0.2.0 >}} 如果设为 `true`, 这个页面会使用 [Font Awesome 扩展语法](#fontawesome).
* **linkToMarkdown**: 如果设为 `true`, 内容的页脚将显示指向原始 Markdown 文件的链接.
* **editURL**: {{< version 0.5.0 >}} 编辑这篇文章的链接, 代替 [网站配置](../theme-documentation-basics#edit-link) 中的链接. `false` 表示不显示.
* **linkToCanonical**: {{< version 0.4.3 >}} 如果设为 `true`, 设置了 `canonicalURL` 的文章会在标题下方显示 "原文发布于" 及指向它的链接.
* **rssFullText**: {{< version 0.2.4 >}} 如果设为 `true`, 在 RSS 中将会显示全文内容.

* **toc**: {{< version 0.2.9 changed >}} 和 [网站配置](../theme-documentation-basics#site-configuration) 中的 `params.page.toc` 部分相同, 包括 `enable`, `keepStatic` (是否保持使用正文前面的静态目录) 和 `auto`.
  `toc: true` 显示目录, 其他选项沿用网站配置; `toc: false` 不显示目录.
  {{< version 0.5.0 >}} 文章和[文档](#documentation)以外的页面只有在前置参数中设置 `toc: true` 或 `toc` 的 `enable: true` 才显示目录, 也可以在栏目的 `cascade` 中为其下所有页面设置. `params.page.toc.enable` 只对文章和文档有效.
* **code**: {{< version 0.2.0 >}} 和 [网站配置](../theme-documentation-basics#site-configuration) 中的 `params.page.code` 部分相同, 包括 `copy`, `icon`, `maxShownLines`, `lineNos` / `wrap` (见 [代码块](#code-blocks)) 以及 `render.goat` / `render.mermaid` / `render.echarts` (见 [图表](#diagrams)).
* **mermaid**: {{< version 0.4.2 >}} 和 [网站配置](../theme-documentation-basics#site-configuration) 中的 `params.page.mermaid` 部分相同, 包括 `renderer` (见 [图表](#diagrams)).
* **math**: {{< version 0.2.0 changed >}} 和 [网站配置](../theme-documentation-basics#site-configuration) 中的 `params.page.math` 部分相同.
* **mapbox**: {{< version 0.2.0 >}} 和 [网站配置](../theme-documentation-basics#site-configuration) 中的 `params.page.mapbox` 部分相同.
* **share**: 和 [网站配置](../theme-documentation-basics#site-configuration) 中的 `params.page.share` 部分相同. {{< version 0.4.5 >}} 可以是按钮列表, 例如 `share: [X, Email]`; `share: true` 显示网站配置的按钮, `share: false` 不显示按钮.
* **comment**: {{< version 0.2.0 changed >}} 和 [网站配置](../theme-documentation-basics#site-configuration) 中的 `params.page.comment` 部分相同. {{< version 0.4.2 >}} 将 `comment.mastodon.url` 设为一条帖子的链接, 该帖子的回复就是这个页面的评论 (见 [Mastodon 评论](../theme-documentation-basics#site-configuration)). {{< version 0.4.3 >}} `comment.type` 选择这个页面使用的评论系统, `comment: true` 在这个页面显示网站的评论, `comment: false` 隐藏评论.
* **library**: {{< version 0.2.7 >}} 和 [网站配置](../theme-documentation-basics#site-configuration) 中的 `params.page.library` 部分相同.
* **seo**: {{< version 0.2.10 >}} 和 [网站配置](../theme-documentation-basics#site-configuration) 中的 `params.page.seo` 部分相同.
  以下两个键只能在页面的前置参数中设置, 见 [结构化数据](#structured-data):
  * **seo.schemaType**: {{< version 0.4.5 >}} 非文章页面的 schema.org 类型, 例如 `AboutPage`, `ContactPage` 或 `ProfilePage`. 默认为 `WebPage`.
  * **seo.schema**: {{< version 0.4.5 >}} 页面额外添加的 schema.org 节点列表, 例如页面所介绍的软件或活动.
* **security**: {{< version 0.4.4 >}} `security.contentSecurityPolicy` 为这个页面的 `params.security.contentSecurityPolicy` 指令表添加来源和指令 (见 [Content-Security-Policy](../theme-documentation-basics#csp)).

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
要在日期旁显示[提交链接](../theme-documentation-basics/#language-menu-git)，还需设置 `params.gitRepo`。
{{< /admonition >}}

{{< admonition tip >}}
{{< version 0.2.10 >}}

**featuredImage** 和 **featuredImagePreview** 支持[本地资源引用](#contents-organization)的完整用法.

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

### 结构化数据 {#structured-data}

{{< version 0.4.5 >}}

除 404 页面外, 每个页面都有一个供搜索引擎读取的 [JSON-LD](https://json-ld.org/) `@graph`: 网站作者 (`params.author`) 作为 `Person`, `WebSite`,
页面本身, 页面的面包屑导航 (首页除外), 以及文章的 `BlogPosting`. 这些节点通过 `@id` 互相引用, 因此搜索引擎会把网站的文章和页面视为同一个人的作品.
首页, 分区, 分类和分类项页面是 `CollectionPage`, 但[落地页](#landing-pages)和使用自定义[模板](#home-template)且不列出文章的首页是 `WebPage`; 首页, 分区和分类项页面以 `ItemList` 列出当前页的文章.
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

### 分享图片和结构化数据 {#social-images}

{{< version 0.4.1 changed >}}

页面被分享到社交网络时显示的图片, 以及结构化数据中的图片, 来自以下第一个已设置的项:

1. 前置参数中的 `seo.images`
2. 前置参数中的 `images`
3. 特色图片: `featured-image` 资源或 `featuredImage`, 否则是 `featured-image-preview` 资源或 `featuredImagePreview`
4. 页面包中名称包含 `feature`, `cover` 或 `thumbnail` 的图片
5. 网站配置中的 `params.page.seo.images`, 其次是 `params.images`, 最后是 `params.seo.image`

每张图片可以是页面资源, `assets/` 或 `static/` 下文件的路径, 或者 URL.
SVG 图片不会用于 Open Graph 和 Twitter Cards, 因为社交网络无法显示它们.

[排查分享图、Bluesky 按钮和 PDF 链接](../theme-documentation-basics/#sharing-and-files)。

## 3 内容摘要

**LoveIt** 主题使用内容摘要在首页中显示大致文章信息。Hugo 支持生成文章的摘要.

![文章摘要预览](summary.zh-cn.png "文章摘要预览")

### 自动摘要拆分

默认情况下, Hugo 自动将内容的前 70 个单词作为摘要.

你可以通过在 [网站配置](../theme-documentation-basics#site-configuration) 中设置 `summaryLength` 来自定义摘要长度.

如果您要使用 [CJK]^(中文/日语/韩语) 语言创建内容, 并且想使用 Hugo 的自动摘要拆分功能，请在 [网站配置](../theme-documentation-basics#site-configuration) 中将 `hasCJKLanguage` 设置为 `true`.

### 手动摘要拆分

另外, 你也可以添加 `<!--more-->` 摘要分割符来拆分文章生成摘要.

摘要分隔符之前的内容将用作该文章的摘要.

{{< admonition >}}
请小心输入`<!--more-->` ; 即全部为小写且没有空格.
{{< /admonition >}}

### 前置参数摘要

你可能希望摘要不是文章开头的文字. 在这种情况下, 你可以在文章前置参数的 `summary` 变量中设置单独的摘要.

### 使用文章描述作为摘要

你可能希望将文章前置参数中的 `description` 变量的内容作为摘要.

你仍然需要在文章开头添加 `<!--more-->` 摘要分割符. 将摘要分隔符之前的内容保留为空. 然后 **LoveIt** 主题会将你的文章描述作为摘要.

### 摘要选择的优先级顺序

由于可以通过多种方式指定摘要, 因此了解顺序很有用. 如下:

1. 如果文章中有 `<!--more-->` 摘要分隔符, 并且分隔符之前有内容, 则将按照手动摘要拆分的方法获得摘要.
2. 否则, 如果文章前置参数中有摘要变量, 那么将以该值作为摘要.
3. 否则, 如果文章中没有 `<!--more-->` 摘要分隔符, 则按照自动摘要拆分方法获得摘要.
4. 如果摘要仍然为空 (例如, 文章中有 `<!--more-->` 摘要分隔符但分隔符之前没有内容, 并且前置参数中没有 `summary`), 则使用描述作为摘要.

也就是说, 描述只是后备选项: 即使文章以空的 `<!--more-->` 摘要分隔符开头, 前置参数中的 `summary` 也优先于描述.

{{< admonition >}}
不建议在摘要内容中包含富文本块元素, 这会导致渲染错误. 例如代码块, 图片, 表格等.
{{< /admonition >}}

## 4 Markdown 基本语法

这部分内容在 [Markdown 基本语法页面](../basic-markdown-syntax/) 中介绍.

## 5 Markdown 扩展语法 {#extended-markdown-syntax}

**LoveIt** 主题提供了一些扩展的语法便于你撰写内容.

### 代码块 {#code-blocks}

{{< version 0.4.2 >}} 代码块的标题栏中有两个按钮, 读者可以用它们显示或隐藏行号, 以及切换长行是否自动换行.
按钮高亮表示对应功能已开启.

`lineNos` 和 `wrap` 选项决定了页面加载时代码块的状态.
代码块的选项会覆盖页面前置参数中的 `code.lineNos` / `code.wrap`,
后者又会覆盖 [网站配置](../theme-documentation-basics#site-configuration) 中 `[params.page.code]` 下的 `lineNos` / `wrap`.
默认不显示行号, 并且不自动换行.

````markdown
```bash {lineNos=true wrap=true}
echo "这一行很长, 会自动换行而不是横向滚动"
```
````

呈现的输出效果如下:

```bash {lineNos=true wrap=true}
echo "这一行很长, 会自动换行而不是横向滚动: 敏捷的棕色狐狸跳过了懒狗, 敏捷的棕色狐狸跳过了懒狗, 敏捷的棕色狐狸跳过了懒狗, 敏捷的棕色狐狸跳过了懒狗"
```

{{< version 0.5.0 >}} `title` 选项 (例如文件名) 会代替标题栏中的语言名. 标题应尽量简短, 过长时末尾会被截断.

````markdown
```toml {title="hugo.toml"}
theme = "LoveIt"
```
````

呈现的输出效果如下:

```toml {title="hugo.toml"}
theme = "LoveIt"
```

{{< version 0.5.0 >}} 标题栏中还会显示一个图标, 它取决于语言而不是标题. 要隐藏它, 请在 `[params.page.code]` 下或者页面前置参数的 `code` 中将 `icon` 设置为 `false`.

[`highlight` shortcode](../theme-documentation-built-in-shortcodes#3-highlight) 在其选项字符串中接受同样的选项, 例如 `"lineNos=true,wrap=true"`.
在该字符串中, `title` 不要加引号, 也不能包含逗号, 例如 `"title=hugo.toml,lineNos=true"`.

#### 代码块没有复制按钮 {#copy-code}

默认情况下，展开的代码块会显示复制按钮。折叠的代码块不显示按钮，点击标题栏即可展开。
`maxShownLines` 默认为 50，超过这个行数时，整个代码块会折叠，代码内容仍然完整。

要复现两种状态，在网站的 `hugo.toml` 中设置：

```toml
[params.page.code]
  copy = true
  maxShownLines = 2
```

将下面两个代码块放入文章正文。文章前置参数中的 `code` 设置优先，请先移除其中的 `copy` 和 `maxShownLines`。

````markdown
```bash
echo one
```

```bash
echo one
echo two
echo three
```
````

第一块默认展开，第二块默认折叠。展开第二块，点击复制，粘贴后应有三行。
如果展开后仍看不到按钮，请在[讨论区](https://github.com/dillonzq/LoveIt/discussions)附上 LoveIt 版本、`hugo version` 输出、完整的代码围栏和能复现问题的最小配置。

### 图表 {#diagrams}

默认情况下, `goat`, `mermaid` 和 {{< version 0.5.0 >}} `echarts` 代码块会被渲染为图表.
在 [网站配置](../theme-documentation-basics#site-configuration) 的 `[params.page.code.render]` 下设置 `goat = false`, `mermaid = false` 或 `echarts = false` (或者在页面前置参数中设置 `code.render.goat` / `code.render.mermaid` / `code.render.echarts`) 可以关闭对应的代码块渲染钩子,
此时该代码块会回退为普通代码块.

{{< version 0.4.2 changed >}} Mermaid 图表默认使用 [Pele](https://pele.run) 渲染.
在 `[params.page.mermaid]` 下设置 `renderer = "mermaid"` (或者在前置参数中设置 `mermaid.renderer`) 可以改用 Mermaid 库渲染,
两者的区别见 [mermaid shortcode](../theme-documentation-mermaid-shortcode#renderer).

#### GoAT 图表 (ASCII)

```goat
      .               .                .               .--- 1          .-- 1     / 1
     / \              |                |           .---+            .-+         +
    /   \         .---+---.         .--+--.        |   '--- 2      |   '-- 2   / \ 2
   +     +        |       |        |       |    ---+            ---+          +
  / \   / \     .-+-.   .-+-.     .+.     .+.      |   .--- 3      |   .-- 3   \ / 3
 /   \ /   \    |   |   |   |    |   |   |   |     '---+            '-+         +
 1   2 3   4    1   2   3   4    1   2   3   4         '--- 4          '-- 4     \ 4
```

#### Mermaid 图表

```mermaid
graph TD
    A[输入图表定义] --> B(预览)
    B --> C{决定}
    C --> D[保持]
    C --> E[编辑定义]
    E --> B
    D --> F[保存图片和代码]
    F --> B
```

#### ECharts 图表

{{< version 0.5.0 >}} 语法见 [echarts shortcode](../theme-documentation-echarts-shortcode#code-block).

```echarts {height="20rem"}
title:
  text: 每周访问量
xAxis:
  type: category
  data: [周一, 周二, 周三]
yAxis:
  type: value
series:
  - type: bar
    data: [3, 5, 2]
```

### 提示 (Alert) {#alerts}

{{< version 0.4.0 >}}

以提示类型开头的引用块, 会以和 [`admonition` shortcode](../theme-documentation-extended-shortcodes/#4-admonition) 相同的样式渲染, 支持的类型也相同.

```markdown
> [!NOTE]
> 使用默认标题的提示.

> [!TIP] 自定义标题
> 使用自定义标题的提示.

> [!WARNING]- 默认折叠
> 在类型后加 `-` 使提示默认折叠, 加 `+` 则保持展开.
```

呈现的输出效果如下:

> [!NOTE]
> 使用默认标题的提示.

> [!TIP] 自定义标题
> 使用自定义标题的提示.

> [!WARNING]- 默认折叠
> 在类型后加 `-` 使提示默认折叠, 加 `+` 则保持展开.

### Emoji 支持

这部分内容在 [Emoji 支持页面](../emoji-support/) 中介绍.

### 数学公式

{{< version 0.2.11 changed >}}

**LoveIt** 基于 [$\KaTeX$](https://katex.org/) 提供数学公式的支持.

在你的 [网站配置](../theme-documentation-basics#site-configuration) 中的 `[params.page.math]` 下面设置属性 `enable = true`,
并在页面的前置参数中设置属性 `math: true`来启用数学公式的自动渲染.
**$\KaTeX$** 根据 **特定的分隔符** 来自动渲染公式.

{{< admonition tip >}}
有一份 [$\KaTeX$ 中支持的 $\TeX$ 函数](https://katex.org/docs/supported.html) 清单.
{{< /admonition >}}

{{< admonition >}}
由于 Hugo 在渲染 Markdown 文档时会根据 `_`/`*`/`>>` 之类的语法生成 HTML 文档,
并且有些转义字符形式的文本内容 (如 `\(`/`\)`/`\[`/`\]`/`\\`) 会自动进行转义处理,
因此需要对这些地方进行额外的转义字符表达来实现自动渲染:

* `_` -> `\_`
* `*` -> `\*`
* `>>` -> `\>>`
* `\(` -> `\\(`
* `\)` -> `\\)`
* `\[` -> `\\[`
* `\]` -> `\\]`
* `\\` -> `\\\\`
{{< /admonition >}}

**LoveIt** 主题支持 [`raw` shortcode](../theme-documentation-extended-shortcodes#12-raw) 以避免这些转义字符,
它可以帮助您编写原始数学公式内容.

一个 `raw` 示例:

```markdown
行内公式: {{</* raw */>}}\(\mathbf{E}=\sum_{i} \mathbf{E}_{i}=\mathbf{E}_{1}+\mathbf{E}_{2}+\mathbf{E}_{3}+\cdots\){{</* /raw */>}}

公式块:

{{</* raw */>}}
\[ a=b+c \\ d+e=f \]
{{</* /raw */>}}
```

呈现的输出效果如下:

行内公式: {{< raw >}}\(\mathbf{E}=\sum_{i} \mathbf{E}_{i}=\mathbf{E}_{1}+\mathbf{E}_{2}+\mathbf{E}_{3}+\cdots\){{< /raw >}}

公式块:

{{< raw >}}
\[ a=b+c \\ d+e=f \]
{{< /raw >}}

#### 行内公式

默认的行内公式分割符有:

* `$ ... $`
* `\( ... \)` (转义的: `\\( ... \\)`)

例如:

```markdown
$c = \pm\sqrt{a^2 + b^2}$ 和 \\(f(x)=\int_{-\infty}^{\infty} \hat{f}(\xi) e^{2 \pi i \xi x} d \xi\\)
```

呈现的输出效果如下:

$c = \pm\sqrt{a^2 + b^2}$ 和 \\(f(x)=\int_{-\infty}^{\infty} \hat{f}(\xi) e^{2 \pi i \xi x} d \xi\\)

#### 公式块

默认的公式块分割符有:

* `$$ ... $$`
* `\[ ... \]` (转义的: `\\[ ... \\]`)
* `\begin{equation} ... \end{equation}` (不编号的: `\begin{equation*} ... \end{equation*}`)
* `\begin{align} ... \end{align}` (不编号的: `\begin{align*} ... \end{align*}`)
* `\begin{alignat} ... \end{alignat}` (不编号的: `\begin{alignat*} ... \end{alignat*}`)
* `\begin{gather} ... \end{gather}` (不编号的: `\begin{gather*} ... \end{gather*}`)
* `\begin{CD} ... \end{CD}`

例如:

```markdown
$$ c = \pm\sqrt{a^2 + b^2} $$

\\[ f(x)=\int_{-\infty}^{\infty} \hat{f}(\xi) e^{2 \pi i \xi x} d \xi \\]

\begin{equation*}
  \rho \frac{\mathrm{D} \mathbf{v}}{\mathrm{D} t}=\nabla \cdot \mathbb{P}+\rho \mathbf{f}
\end{equation*}

\begin{equation}
  \mathbf{E}=\sum_{i} \mathbf{E}\_{i}=\mathbf{E}\_{1}+\mathbf{E}\_{2}+\mathbf{E}_{3}+\cdots
\end{equation}

\begin{align}
  a&=b+c \\\\
  d+e&=f
\end{align}

\begin{alignat}{2}
   10&x+&3&y = 2 \\\\
   3&x+&13&y = 4
\end{alignat}

\begin{gather}
   a=b \\\\
   e=b+c
\end{gather}

\begin{CD}
   A @>a\>> B \\\\
@VbVV @AAcA \\\\
   C @= D
\end{CD}
```

呈现的输出效果如下:

$$ c = \pm\sqrt{a^2 + b^2} $$

\\[ f(x)=\int_{-\infty}^{\infty} \hat{f}(\xi) e^{2 \pi i \xi x} d \xi \\]

\begin{equation*}
  \rho \frac{\mathrm{D} \mathbf{v}}{\mathrm{D} t}=\nabla \cdot \mathbb{P}+\rho \mathbf{f}
\end{equation*}

\begin{equation}
  \mathbf{E}=\sum_{i} \mathbf{E}\_{i}=\mathbf{E}\_{1}+\mathbf{E}\_{2}+\mathbf{E}_{3}+\cdots
\end{equation}

\begin{align}
  a&=b+c \\\\
  d+e&=f
\end{align}

\begin{alignat}{2}
   10&x+&3&y = 2 \\\\
   3&x+&13&y = 4
\end{alignat}

\begin{gather}
   a=b \\\\
   e=b+c
\end{gather}

\begin{CD}
   A @>a\>> B \\\\
@VbVV @AAcA \\\\
   C @= D
\end{CD}

{{< admonition tip >}}
你可以在 [网站配置](../theme-documentation-basics#site-configuration) 中自定义行内公式和公式块的分割符.
{{< /admonition >}}

#### Copy-tex

**[Copy-tex](https://github.com/Khan/KaTeX/tree/master/contrib/copy-tex)** 是一个 **$\KaTeX$** 的插件.

通过这个扩展, 在选择并复制 $\KaTeX$ 渲染的公式时, 会将其 $\LaTeX$ 源代码复制到剪贴板.

启用数学公式后, Copy-tex 默认处于开启状态. 在你的 [网站配置](../theme-documentation-basics#site-configuration) 中的 `[params.page.math]` 下面设置属性 `copyTex = false` 可以禁用它.

选择并复制上一节中渲染的公式, 可以发现复制的内容为 $\LaTeX$ 源代码.

#### mhchem

**[mhchem](https://github.com/Khan/KaTeX/tree/master/contrib/mhchem)** 是一个 **$\KaTeX$** 的插件.

通过这个扩展, 你可以在页面中轻松编写漂亮的化学方程式.

启用数学公式后, mhchem 默认处于开启状态. 在你的 [网站配置](../theme-documentation-basics#site-configuration) 中的 `[params.page.math]` 下面设置属性 `mhchem = false` 可以禁用它.

```markdown
$$ \ce{CO2 + C -> 2 CO} $$

$$ \ce{Hg^2+ ->[I-] HgI2 ->[I-] [Hg^{II}I4]^2-} $$
```

呈现的输出效果如下:

$$ \ce{CO2 + C -> 2 CO} $$

$$ \ce{Hg^2+ ->[I-] HgI2 ->[I-] [Hg^{II}I4]^2-} $$

#### 服务端渲染

{{< version 0.4.0 >}}

**LoveIt** 主题还提供了一个 [直通渲染钩子 (passthrough render hook)](https://gohugo.io/render-hooks/passthrough/),
在构建时通过 Hugo 的 [`transform.ToMath`](https://gohugo.io/functions/transform/tomath/) 将公式渲染为 HTML.
这些公式既不需要上面那些额外的转义字符, 也不需要 JavaScript: 未启用 `[params.page.math]` 时, 包含它们的页面只会加载 $\KaTeX$ 的样式表.

Hugo 不会读取主题中的 `markup` 配置, 所以需要在你自己的 [网站配置](../theme-documentation-basics#site-configuration) 中启用 Goldmark 的 passthrough 扩展:

```toml
[markup.goldmark.extensions.passthrough]
  enable = true
  [markup.goldmark.extensions.passthrough.delimiters]
    block = [["\\[", "\\]"], ["$$", "$$"]]
    inline = [["\\(", "\\)"]]
```

{{< admonition note >}}
无论是否启用了 `[params.page.math]`, 这些定界符之间的公式都会在服务端渲染,
公式有误时构建会失败并给出其位置.
{{< /admonition >}}

### 字符注音或者注释 {#ruby}

**LoveIt** 主题支持一种 **字符注音或者注释** Markdown 扩展语法:

```markdown
[Hugo]^(一个开源的静态网站生成工具)
```

呈现的输出效果如下:

[Hugo]^(一个开源的静态网站生成工具)

### 分数 {#fraction}

{{< version 0.2.0 >}}

**LoveIt** 主题支持一种 **分数** Markdown 扩展语法:

```markdown
[浅色]/[深色]

[99]/[100]
```

呈现的输出效果如下:

[浅色]/[深色]

[99]/[100]

### Font Awesome {#fontawesome}

**LoveIt** 主题使用 [Font Awesome](https://fontawesome.com/) 作为图标库.
你同样可以在页面中轻松使用这些图标, 可以使用下面的语法, 也可以使用 [`icon` shortcode](../theme-documentation-extended-shortcodes#20-icon).

从 [Font Awesome 网站](https://fontawesome.com/icons?d=gallery) 上获取所需的图标 `class`.

```markdown
去露营啦! :(fas fa-campground): 很快就回来.

真开心! :(far fa-grin-tears):
```

呈现的输出效果如下:

去露营啦! :(fas fa-campground): 很快就回来.

真开心! :(far fa-grin-tears):

{{< version 0.4.4 changed >}} 图标会内联为 SVG, 写成 `<i class="fas fa-campground"></i>` 的图标也一样,
因此页面不会加载 Font Awesome 的样式和字体.
只有无法内联的图标仍会加载它们: 带有 `fa-spin`, `fa-2x` 等
[Font Awesome 修饰类](https://docs.fontawesome.com/web/style/basics) 的图标,
带有 `style` 等其它 HTML 属性的图标, 以及 `raw` 和 `typeit` shortcode 中的图标.
如果你自己的脚本会向页面添加图标, 请在前置参数中设置 `fontawesomeCSS: true`.

### 转义字符 {#escape-character}

在某些特殊情况下 (编写这个主题文档时 :(far fa-grin-squint-tears):),
你的内容会与 Markdown 的基本或者扩展语法冲突, 并且无法避免.

转义字符语法可以帮助你渲染出想要的内容:

```markdown
{?X} -> X
```

例如, 两个 `:` 会启用 emoji 语法. 但有时候这不是你想要的结果. 可以像这样使用转义字符语法:

```markdown
{?:}joy:
```

呈现的输出效果如下:

**{?:}joy{?:}** 而不是 **:joy:**

{{< admonition tip >}}
这个方法可以间接解决一个还未解决的 **[Hugo 的 issue](https://github.com/gohugoio/hugo/issues/4978)**.
{{< /admonition >}}

{{< admonition note >}}
转义字符语法、上标注释、分数与 Font Awesome 扩展语法不会作用于代码块、行内代码、HTML 属性、`<script>`、`<style>`、`<svg>` 和数学公式内部.
{{< version 0.5.0 changed >}} 转义字符语法 `{?X}` 不再作用于代码, 请直接书写原字符. 在普通 Markdown 代码块中展示 shortcode 示例请使用 Hugo 原生的 `{{</*/* name */*/>}}` 写法 (请将这类示例放在 `admonition` 等会二次渲染正文的 shortcode 之外, 否则其中的 shortcode 会被执行).
{{< /admonition >}}

另一个例子是:

```markdown
[link{?]}(#escape-character)
```

呈现的输出效果如下:

**[link{?]}(#escape-character)** 而不是 **[link](#escape-character)**.
