---
weight: 4
title: "主题文档 - 扩展 Shortcodes"
date: 2020-03-03T16:29:59+08:00
lastmod: 2020-06-12T10:10:13+03:00
draft: false
author: "Dillon"
description: "LoveIt 主题在 Hugo 内置的 shortcode 的基础上提供多个扩展的 shortcode."
images: []
resources:
- name: "featured-image"
  src: "featured-image.jpg"
- name: "featured-image-preview"
  src: "featured-image-preview.jpg"

tags: ["shortcodes"]
categories: ["documentation"]

lightbox: true

math:
  enable: true
---

**LoveIt** 主题在 Hugo 内置的 shortcode 的基础上提供多个扩展的 shortcode.

<!--more-->

在标题中请用 `{{%/* */%}}` 书写 shortcode, 它需要设置 `markup.goldmark.renderer.unsafe = true`:

```markdown
## 关于 {{%/* link "https://gohugo.io/" "Hugo" */%}}
```

如果使用 `{{</* */>}}`, 目录中不会显示这个 shortcode, 而且 Hugo 自动生成的 ID 会在编辑页面后改变, 请自行设置, 例如 `{#about-hugo}`.

## 1 style

{{< version 0.5.0 changed >}}

`style` shortcode 用来在你的页面中插入自定义样式.

`style` shortcode 有两个位置参数.

第一个参数是自定义样式的内容, 使用 CSS 编写. 它支持 [嵌套规则](https://developer.mozilla.org/zh-CN/docs/Web/CSS/CSS_nesting),
并且 `&` 指代这个父元素.

第二个参数是包裹你要更改样式的内容的 HTML 标签, 默认值是 `div`.

一个 `style` 示例:

```markdown
{{</* style "text-align:right; strong{color:#00b1ff;}" */>}}
This is a **right-aligned** paragraph.
{{</* /style */>}}
```

呈现的输出效果如下:

{{< style "text-align:right; strong{color:#00b1ff;}" >}}
This is a **right-aligned** paragraph.
{{< /style >}}

{{< admonition warning "已弃用: Sass 语法" >}}
{{< version 0.5.0 deprecated >}} 不属于 CSS 的 Sass 语法, 例如 `$变量`, `&-后缀`, `//` 注释和 `mix()`, 在大多数情况下仍然有效, 但需要 [Dart Sass](https://gohugo.io/functions/css/sass/#dart-sass) 并会产生警告, 0.6.0 将移除它.
请把 `@keyframes` 和 `@font-face` 写在 [`assets/css/custom.css`](../theme-documentation-basics#style-customization) 中. `10px + 5px` 这样的运算需要使用 `calc()`.
{{< /admonition >}}

## 2 link

{{< version 0.2.0 >}}

`link` shortcode 是 [Markdown 链接语法](../basic-markdown-syntax#links) 的替代.
`link` shortcode 可以提供一些其它的功能并且可以在代码块中使用.

{{< admonition tip >}}
{{< version 0.2.10 >}} 支持[本地资源引用](../theme-documentation-content#contents-organization)的完整用法.
{{< /admonition >}}

`link` shortcode 有以下命名参数:

* **href** *[必需]* (**第一个**位置参数)

    链接的目标.

* **content** *[可选]* (**第二个**位置参数)

    链接的内容. 使用位置参数时, 默认值是 **href** 参数的值.
    使用命名参数时**没有默认值**: 如果省略 `content`, 渲染出的是一个空的 `a` 标签, 所以请务必显式设置 `content=`.

    *支持 Markdown 或者 HTML 格式.*

* **title** *[可选]* (**第三个**位置参数)

    HTML `a` 标签 的 `title` 属性, 当悬停在链接上会显示的提示.

* **rel** *[可选]*

    HTML `a` 标签 的 `rel` 补充属性.

* **class** *[可选]*

    HTML `a` 标签 的 `class` 属性.

一个 `link` 示例:

```markdown
{{</* link "https://assemble.io" */>}}
或者
{{</* link href="https://assemble.io" content="https://assemble.io" */>}}

{{</* link "mailto:contact@revolunet.com" */>}}
或者
{{</* link href="mailto:contact@revolunet.com" content="mailto:contact@revolunet.com" */>}}

{{</* link "https://assemble.io" Assemble */>}}
或者
{{</* link href="https://assemble.io" content=Assemble */>}}
```

呈现的输出效果如下:

* {{< link "https://assemble.io" >}}
* {{< link "mailto:contact@revolunet.com" >}}
* {{< link "https://assemble.io" Assemble >}}

一个带有标题的 `link` 示例:

```markdown
{{</* link "https://github.com/upstage/" Upstage "Visit Upstage!" */>}}
或者
{{</* link href="https://github.com/upstage/" content=Upstage title="Visit Upstage!" */>}}
```

呈现的输出效果如下 (将鼠标悬停在链接上，会有一行提示):

{{< link "https://github.com/upstage/" Upstage "Visit Upstage!" >}}

## 3 image {#image}

{{< version 0.4.2 changed >}}

`image` shortcode 是 [`figure` shortcode](../theme-documentation-built-in-shortcodes#figure) 的替代. `image` shortcode 使用 Hugo 的[图片处理](../theme-documentation-content#contents-organization)和浏览器原生懒加载, 并且可以在[灯箱](../theme-documentation-content#front-matter)中打开.

{{< admonition tip >}}
{{< version 0.2.10 >}} 支持[本地资源引用](../theme-documentation-content#contents-organization)的完整用法.
{{< /admonition >}}

`image` shortcode 有以下命名参数:

* **src** *[必需]* (**第一个**位置参数)

    图片的 URL.

* **alt** *[可选]* (**第二个**位置参数)

    图片无法显示时的替代文本, 默认值是 **src** 参数的值.

    *支持 Markdown 或者 HTML 格式.*

* **caption** *[可选]* (**第三个**位置参数)

    图片标题.

    *支持 Markdown 或者 HTML 格式.*

* **title** *[可选]*

    当悬停在图片上会显示的提示.

* **class** *[可选]*

    HTML `figure` 标签的 `class` 属性. 仅支持命名参数, 并且只有设置了 **caption** 时才有效, 因为只有带标题时才会渲染 `figure` 标签.

* **src_s** *[可选]*

    用于低像素密度屏幕的较小图片的 URL. {{< version 0.4.5 changed >}} 对 Hugo 处理过的图片无效, 它们有自己的较小副本.

* **src_l** *[可选]*

    点击图片后在灯箱中或通过链接打开的高清图片的 URL, 默认值是 **src** 参数的值.

* **height** *[可选]*

    图片的 `height` 属性. {{< version 0.4.2 changed >}} 只设置了 **width** 和 **height** 中的一个像素值时, 另一个会按照图片的宽高比计算 (Hugo 能读取图片尺寸时).

* **width** *[可选]*

    图片的 `width` 属性. 默认是页面包或 **assets** 目录中图片 (SVG 除外) 的尺寸.

* **linked** *[可选]*

    图片是否需要被链接. 使用命名参数时, 默认值是 `true`.
    使用位置参数时, 仅当提供了 **caption** 时图片才会被链接 (需要明确控制时请使用命名参数).

* **rel** *[可选]*

    HTML `a` 标签 的 `rel` 补充属性, 仅在 **linked** 属性设置成 `true` 时有效.

一个 `image` 示例:

```markdown
{{</* image src="/images/lighthouse.jpg" caption="Lighthouse (`image`)" src_s="/images/lighthouse-small.jpg" src_l="/images/lighthouse-large.jpg" */>}}
```

呈现的输出效果如下:

{{< image src="/images/lighthouse.jpg" caption="Lighthouse (`image`)" src_s="/images/lighthouse-small.jpg" src_l="/images/lighthouse-large.jpg" >}}

## 4 admonition

{{< version 0.4.0 changed >}}

`admonition` shortcode 支持 **13** 种 帮助你在页面中插入提示的横幅.

*支持 Markdown 或者 HTML 格式.*

{{< admonition note >}}
一个 **注意** 横幅
{{< /admonition >}}

{{< admonition abstract >}}
**别名**: `summary`, `tldr`

一个 **摘要** 横幅
{{< /admonition >}}

{{< admonition info >}}
一个 **信息** 横幅
{{< /admonition >}}

{{< admonition todo >}}
{{< version 0.4.0 >}}

一个 **待办** 横幅
{{< /admonition >}}

{{< admonition tip >}}
**别名**: `hint`, `important`

一个 **提示** 横幅
{{< /admonition >}}

{{< admonition success >}}
**别名**: `check`, `done`

一个 **成功** 横幅
{{< /admonition >}}

{{< admonition question >}}
**别名**: `help`, `faq`

一个 **问题** 横幅
{{< /admonition >}}

{{< admonition warning >}}
**别名**: `warn`, `caution`, `attention`

一个 **警告** 横幅
{{< /admonition >}}

{{< admonition failure >}}
**别名**: `fail`, `missing`

一个 **失败** 横幅
{{< /admonition >}}

{{< admonition danger >}}
**别名**: `error`

一个 **危险** 横幅
{{< /admonition >}}

{{< admonition bug >}}
一个 **Bug** 横幅
{{< /admonition >}}

{{< admonition example >}}
一个 **示例** 横幅
{{< /admonition >}}

{{< admonition quote >}}
**别名**: `cite`

一个 **引用** 横幅
{{< /admonition >}}

`admonition` shortcode 有以下命名参数:

* **type** *[可选]* (**第一个**位置参数)

    `admonition` 横幅的类型, 默认值是 `note`.

* **title** *[可选]* (**第二个**位置参数)

    `admonition` 横幅的标题, 默认值是 **type** 参数的值.

* **open** *[可选]* (**第三个**位置参数) {{< version 0.2.0 changed >}}

    横幅内容是否默认展开, 默认值是 `true`.

一个 `admonition` 示例:

```markdown
{{</* admonition type=tip title="这是一个提示" open=false */>}}
这是一个提示
{{</* /admonition */>}}
或者
{{</* admonition tip "这是一个提示" false */>}}
这是一个提示
{{</* /admonition */>}}
```

呈现的输出效果如下:

{{< admonition tip "这是一个提示" false >}}
这是一个提示
{{< /admonition >}}

## 5 mermaid

`mermaid` shortcode 使用 [Mermaid](https://mermaid.js.org/) 语法提供绘制图表和流程图的功能, 由 [Pele](https://pele.run) 或 Mermaid 库渲染.

完整文档请查看页面 [主题文档 - mermaid Shortcode](../theme-documentation-mermaid-shortcode).

## 6 echarts

`echarts` shortcode 使用 [ECharts](https://echarts.apache.org/) 库提供数据可视化的功能.

完整文档请查看页面 [主题文档 - echarts Shortcode](../theme-documentation-echarts-shortcode).

## 7 mapbox

{{< version 0.2.0 >}}

`mapbox` shortcode 使用 [Mapbox GL JS](https://docs.mapbox.com/mapbox-gl-js) 库提供互动式地图的功能.

完整文档请查看页面 [主题文档 - mapbox Shortcode](../theme-documentation-mapbox-shortcode).

## 8 music

`music` shortcode 提供了一个响应式音乐播放器, 可以播放本地音乐, 也可以播放网易云音乐, QQ 音乐等平台的歌曲.

完整文档请查看页面 [主题文档 - music Shortcode](../theme-documentation-music-shortcode).

## 9 bilibili

{{< version 0.2.0 changed >}}

`bilibili` shortcode 提供了一个内嵌的用来播放 bilibili 视频的响应式播放器.

完整文档请查看页面 [主题文档 - bilibili Shortcode](../theme-documentation-bilibili-shortcode).

## 10 typeit

`typeit` shortcode 提供了打字动画.

完整文档请查看页面 [主题文档 - typeit Shortcode](../theme-documentation-typeit-shortcode).

## 11 script

{{< version 0.2.8 >}}

`script` shortcode 用来在你的页面中插入 **:(fab fa-js): Javascript** 脚本.

{{< admonition >}}
脚本内容可以保证在所有的第三方库加载之后按顺序执行.
所以你可以自由地使用第三方库.
{{< /admonition >}}

一个 `script` 示例:

```markdown
{{</* script */>}}
console.log('Hello LoveIt!');
{{</* /script */>}}
```

你可以在开发者工具的控制台中看到输出.

{{< script >}}
console.log('Hello LoveIt!');
{{< /script >}}

## 12 raw

{{< version 0.2.11 >}}

`raw` shortcode 用来在你的页面中插入原始 **:(fab fa-html5): HTML** 内容.

一个 `raw` 示例:

```markdown
行内公式: {{</* raw */>}}\(\mathbf{E}=\sum_{i} \mathbf{E}_{i}=\mathbf{E}_{1}+\mathbf{E}_{2}+\mathbf{E}_{3}+\cdots\){{</* /raw */>}}

公式块:

{{</* raw */>}}
\[ a=b+c \\ d+e=f \]
{{</* /raw */>}}

原始的带有 Markdown 语法的内容: {{</* raw */>}}**Hello**{{</* /raw */>}}
```

呈现的输出效果如下:

行内公式: {{< raw >}}\(\mathbf{E}=\sum_{i} \mathbf{E}_{i}=\mathbf{E}_{1}+\mathbf{E}_{2}+\mathbf{E}_{3}+\cdots\){{< /raw >}}

公式块:

{{< raw >}}
\[ a=b+c \\ d+e=f \]
{{< /raw >}}

原始的带有 Markdown 语法的内容: {{< raw >}}**Hello**{{< /raw >}}

## 13 person

`person` shortcode 用来在你的页面中以 [h-card](https://microformats.org/wiki/h-card) 的格式插入个人网站链接.

`person` shortcode 有以下命名参数:

* **url** *[必需]* (**第一个**位置参数)

    URL of the personal page.

* **name** *[必需]* (**第二个**位置参数)

    Name of the person.

* **text** *[可选]* (**第三个**位置参数)

    作为链接悬停提示显示的文本.

* **picture** *[可选]* (**第四个**位置参数)

    用作此人头像的图片.

* **nick** *[可选]*

    此人的昵称 (仅支持命名参数).

一个 `person` 示例:

```markdown
{{</* person url="https://evgenykuznetsov.org" name="Evgeny Kuznetsov" nick="nekr0z" text="author of this shortcode" picture="https://evgenykuznetsov.org/img/avatar.jpeg" */>}}
```

呈现的输出效果为 {{< person url="https://evgenykuznetsov.org" name="Evgeny Kuznetsov" nick="nekr0z" text="author of this shortcode" picture="https://evgenykuznetsov.org/img/avatar.jpeg" >}}.

一个使用通用图标的 `person` 示例:

```markdown
{{</* person "https://dillonzq.com/" Dillon "author of the LoveIt theme" */>}}
```

呈现的输出效果为 {{< person "https://dillonzq.com/" Dillon "author of the LoveIt theme" >}}.

## 14 tabs

{{< version 0.5.0 >}}

`tabs` shortcode 用一组选项卡展示同一内容的不同版本, 例如不同操作系统的命令. 其中的每个 `tab` shortcode 是一个选项卡.

*选项卡的内容支持 Markdown 格式和其它 shortcode.*

`tabs` shortcode 有以下命名参数:

* **group** *[可选]*

    同一页面中 `group` 相同的选项卡会一起切换到标题相同的一项.

* **label** *[可选]*

    提供给屏幕阅读器的这组选项卡的名称.

`tab` shortcode 有以下命名参数:

* **title** *[必需]* (**第一个**位置参数)

    选项卡的标题, 在同一组选项卡中不能重复.

* **open** *[可选]* (**第二个**位置参数)

    是否默认选中这个选项卡, 默认选中第一个.

一个 `tabs` 示例:

````markdown
{{</* tabs group="os" label="操作系统" */>}}
{{</* tab "macOS" */>}}
```bash
brew install hugo
```
{{</* /tab */>}}
{{</* tab title="Windows" open=true */>}}
```powershell
winget install Hugo.Hugo.Extended
```
{{</* /tab */>}}
{{</* tab "Linux" */>}}
从 [发布页面](https://github.com/gohugoio/hugo/releases) 下载安装包, 或者使用 Snap:

```bash
sudo snap install hugo
```
{{</* /tab */>}}
{{</* /tabs */>}}
````

呈现的输出效果如下:

{{< tabs group="os" label="操作系统" >}}
{{< tab "macOS" >}}
```bash
brew install hugo
```
{{< /tab >}}
{{< tab title="Windows" open=true >}}
```powershell
winget install Hugo.Hugo.Extended
```
{{< /tab >}}
{{< tab "Linux" >}}
从 [发布页面](https://github.com/gohugoio/hugo/releases) 下载安装包, 或者使用 Snap:

```bash
sudo snap install hugo
```
{{< /tab >}}
{{< /tabs >}}

设置了相同 `group` 的另一组选项卡会一起切换:

{{< tabs group="os" label="操作系统" >}}
{{< tab "macOS" >}}
在 **终端** 中运行 `hugo version`.
{{< /tab >}}
{{< tab title="Windows" open=true >}}
在 **PowerShell** 中运行 `hugo version`.
{{< /tab >}}
{{< tab "Linux" >}}
在 **shell** 中运行 `hugo version`.
{{< /tab >}}
{{< /tabs >}}

使用选项卡时请注意:

* 请将 `tabs` 中的内容全部写在 `tab` 中, 否则构建会报错.
* 选项卡中的标题不会出现在目录中, 脚注也不会生效.
* 不同选项卡中有相同的标题时, 请为它们设置不同的 ID, 例如 `### 安装 {#install-linux}`.
* 要在选项卡中使用其它 shortcode, 请设置 `markup.goldmark.renderer.unsafe = true`.
* 请使用 `{{</* tabs */>}}`, 而不是 `{{%/* tabs */%}}`.
* 请将 shortcode 写法的示例 (`{{</*/* name */*/>}}`) 放在选项卡之外, 否则其中的 shortcode 会被执行.

## 15 button

{{< version 0.5.0 >}}

`button` shortcode 用来插入一个外观为按钮的链接.

按钮的文字写在标签之间, 是纯文本, 不支持 Markdown 或 HTML. 没有文字时, 按钮显示 **href** 的值.

`button` shortcode 有以下命名参数:

* **href** *[必需]* (**第一个**位置参数)

    链接的目标, 用法与 [`link` shortcode](#2-link) 相同.

* **type** *[可选]* (**第二个**位置参数)

    按钮的外观, `primary` 或 `secondary`. 默认值是 `primary`.

* **icon** *[可选]*

    文字前面的 [Font Awesome](https://fontawesome.com/icons) 图标, 例如 `fas fa-download` (仅支持命名参数).

一个 `button` 示例:

```markdown
{{</* button "/posts/" */>}}所有文章{{</* /button */>}}
{{</* button "https://github.com/dillonzq/LoveIt" secondary */>}}GitHub{{</* /button */>}}

{{</* button href="https://github.com/dillonzq/LoveIt/releases" icon="fas fa-download" */>}}下载{{</* /button */>}}
```

呈现的输出效果如下:

{{< button "/posts/" >}}所有文章{{< /button >}}
{{< button "https://github.com/dillonzq/LoveIt" secondary >}}GitHub{{< /button >}}

{{< button href="https://github.com/dillonzq/LoveIt/releases" icon="fas fa-download" >}}下载{{< /button >}}

在文章列表中, 摘要里的按钮显示为普通链接.

## 16 cards

{{< version 0.5.0 >}}

`cards` shortcode 把链接展示为卡片网格, 例如文档的各个入口. 其中的每个 `card` shortcode 是一张卡片. 单独使用的 `card` shortcode 与正文同宽.

`cards` shortcode 有以下命名参数:

* **cols** *[可选]*

    每行最多几张卡片, 从 `1` 到 `4`, 默认为 `3`. 窄屏会自动减少.

`card` shortcode 有以下命名参数:

* **title** *[可选]*

    卡片的标题, 纯文本. 只有 **href** 指向站内页面且不是完整的 URL 时才可以省略, 这时显示该页面的标题, 没有设置 **description** 时还会显示它的 `description`.

* **href** *[可选]*

    卡片的链接, 写法与 [`link` shortcode](#2-link) 相同. 整张卡片都可以点击.

* **description** *[可选]*

    标题下方的说明.

    *支持 Markdown 或 HTML 格式.*

* **icon** *[可选]*

    标题前的图标, 使用 [Font Awesome](https://fontawesome.com/) 的类名, 例如 `fas fa-download`.

* **image** *[可选]*

    标题上方的图片, 可以是[本地资源](../theme-documentation-content#contents-organization)或 URL. 图片会按 1200 × 630 像素的比例裁剪.

* **alt** *[可选]*

    图片的替代文本, 在图片包含标题以外的信息时填写.

一个 `cards` 示例:

```markdown
{{</* cards cols="2" */>}}
{{</* card href="../theme-documentation-basics/" title="基本概念" icon="fas fa-download" description="安装主题, 并用 `hugo server` 预览网站." */>}}
{{</* card href="../theme-documentation-content/" icon="far fa-file" */>}}
{{</* card href="https://gohugo.io/documentation/" title="Hugo" icon="fas fa-book" description="Hugo 的官方文档." */>}}
{{</* card title="没有链接" description="不可点击的卡片." */>}}
{{</* /cards */>}}
```

呈现的输出效果如下:

{{< cards cols="2" >}}
{{< card href="../theme-documentation-basics/" title="基本概念" icon="fas fa-download" description="安装主题, 并用 `hugo server` 预览网站." >}}
{{< card href="../theme-documentation-content/" icon="far fa-file" >}}
{{< card href="https://gohugo.io/documentation/" title="Hugo" icon="fas fa-book" description="Hugo 的官方文档." >}}
{{< card title="没有链接" description="不可点击的卡片." >}}
{{< /cards >}}

带图片的卡片:

```markdown
{{</* cards */>}}
{{</* card href="#image" title="灯塔" image="/images/lighthouse.jpg" description="见 image shortcode." */>}}
{{</* card href="../theme-documentation-built-in-shortcodes/#figure" title="锡安国家公园" image="/images/zion-national-park.jpg" description="见 figure shortcode." */>}}
{{</* card href="../theme-documentation-music-shortcode/" title="Wavelength" image="/images/Wavelength.jpg" description="见 music shortcode." */>}}
{{</* /cards */>}}
```

呈现的输出效果如下:

{{< cards >}}
{{< card href="#image" title="灯塔" image="/images/lighthouse.jpg" description="见 image shortcode." >}}
{{< card href="../theme-documentation-built-in-shortcodes/#figure" title="锡安国家公园" image="/images/zion-national-park.jpg" description="见 figure shortcode." >}}
{{< card href="../theme-documentation-music-shortcode/" title="Wavelength" image="/images/Wavelength.jpg" description="见 music shortcode." >}}
{{< /cards >}}

如果要以卡片列出一个栏目的页面, 请使用栏目的[列表样式](../theme-documentation-content#section-pages).

## 17 steps

{{< version 0.5.0 >}}

`steps` shortcode 为其中的标题编号, 用来展示一组步骤. 每个三级标题是一个步骤, 其它级别的标题不编号.

`steps` shortcode 有以下命名参数:

* **level** *[可选]* (**第一个**位置参数)

    作为步骤的标题级别, 从 `2` 到 `6`, 默认为 `3`.

* **start** *[可选]*

    第一个步骤的编号, 从 `0` 到 `99`. 设为 `a` 到 `z` 的字母时使用字母编号. 默认为 `1`.

* **style** *[可选]*

    编号的外观, 实心圆圈 `solid` 或空心圆圈 `outline`. 默认为 `solid`, 嵌套在其它步骤中时为 `outline`.

一个 `steps` 示例:

````markdown
{{%/* steps */%}}

### 安装 Hugo

从 [发布页面](https://github.com/gohugoio/hugo/releases) 下载 Hugo **extended** 版本, 然后检查版本:

```bash
hugo version
```

### 创建网站

{{</* steps 4 */>}}

#### 新建项目

```bash
hugo new site my-site
```

#### 初始化 Git 仓库

在项目的根目录运行 `git init`.

{{</* /steps */>}}

### 预览网站

运行 `hugo server`, 然后打开 `http://localhost:1313/`.

{{</* admonition tip */>}}
保存文件后, 页面会自动刷新.
{{</* /admonition */>}}

{{%/* /steps */%}}
````

呈现的输出效果如下:

{{% steps %}}

### 安装 Hugo

从 [发布页面](https://github.com/gohugoio/hugo/releases) 下载 Hugo **extended** 版本, 然后检查版本:

```bash
hugo version
```

### 创建网站

{{< steps 4 >}}

#### 新建项目

```bash
hugo new site my-site
```

#### 初始化 Git 仓库

在项目的根目录运行 `git init`.

{{< /steps >}}

### 预览网站

运行 `hugo server`, 然后打开 `http://localhost:1313/`.

{{< admonition tip >}}
保存文件后, 页面会自动刷新.
{{< /admonition >}}

{{% /steps %}}

从指定编号开始, 并改变外观的步骤:

```markdown
{{%/* steps start="a" style="outline" */%}}

### 构建网站

### 上传 `public` 目录

{{%/* /steps */%}}
```

呈现的输出效果如下:

{{% steps start="a" style="outline" %}}

### 构建网站

### 上传 `public` 目录

{{% /steps %}}

使用步骤时请注意:

* 建议最多嵌套两层, 更深的步骤在手机上会很窄.
* 请使用 `{{%/* steps */%}}`, 而不是 `{{</* steps */>}}`, 否则其中的 Markdown 不会被渲染. 在另一个 `steps`, 或者 `tab` 和 `admonition` 中则相反, 请使用 `{{</* steps */>}}`.
* 请设置 `markup.goldmark.renderer.unsafe = true`, 否则步骤没有编号, 其中其它 shortcode 的内容也会丢失.
* 请在步骤里的其它 shortcode 之后留一个空行, 否则紧接着的 Markdown 不会被渲染.
* `tab` 或 `admonition` 中的步骤与页面上的其它标题相同时, 请为它们设置不同的 ID, 例如 `### 安装 {#install-linux}`.
* 编号不会出现在目录, RSS 和 Markdown 输出中, 因此请用标题而不是编号来引用步骤.
* 请将不属于任何步骤的文字放在 `steps` 之外. 如果文章以步骤开头, 请在它之前添加 `<!--more-->`.

## 18 code

{{< version 0.5.0 >}}

`code` shortcode 把网站中的一个文件或其中的几行显示为[代码块](../theme-documentation-content#code-blocks), 这样文档中的代码始终与文件一致.

`code` shortcode 有以下命名参数:

* **file** *[必需]*

    文件在[页面包](../theme-documentation-content#contents-organization)中的路径, 找不到时再从 `assets/` 查找. HTML 和 Markdown 文件请放在 `assets/` 中. 页面包中的文件会随网站一起发布, 包括没有显示的行.

* **lines** *[可选]*

    要显示的行, 例如 `5` 或 `10-20`, 默认显示整个文件. 在文件中增加行之后, 请检查范围是否仍然正确. 完整显示一个小文件则无需检查.

* **lang** *[可选]*

    代码的语言. 默认取自文件扩展名, 没有扩展名时取自文件名, 例如 `Dockerfile`. 对于 `CMakeLists.txt`, 请设置 `lang="cmake"`.

* **title** *[可选]*

    标题栏中的标题, 默认是文件名. 设置 `title=""` 时, 标题栏显示语言.

* **lineNos**, **wrap** *[可选]*

    是否显示行号和自动换行, 与其他代码块相同.

* **lineNoStart** *[可选]*

    第一行的行号, 默认是它在文件中的行号.

* **hl_lines** *[可选]*

    要高亮的行, 例如 `"2 5-7"`, 从显示的第一行开始计数.

文件或行不存在, 或者参数名称有误时, 网站构建会失败.

一个 `code` 示例:

```markdown
{{</* code file="examples/hello.go" */>}}

{{</* code file="examples/hello.go" lines="5-7" lineNos=true hl_lines="2" title="greet" */>}}
```

呈现的输出效果如下:

{{< code file="examples/hello.go" >}}

{{< code file="examples/hello.go" lines="5-7" lineNos=true hl_lines="2" title="greet" >}}

要显示网站之外的文件, 例如同一仓库中与网站目录并列的 `examples/` 目录, 请在 `hugo.toml` 中挂载该目录. 第一个挂载用来保留网站自己的 `assets/`:

```toml {title="hugo.toml"}
[module]
  [[module.mounts]]
    source = "assets"
    target = "assets"
  [[module.mounts]]
    source = "../examples"
    target = "assets/examples"
```

## 19 video

{{< version 0.5.0 >}}

`video` shortcode 用来插入一个视频文件, 由浏览器自带的播放器播放, 不需要脚本. 视频平台上的视频请使用 [`bilibili`](#9-bilibili), 或 Hugo 的 [`youtube`](../theme-documentation-built-in-shortcodes#8-youtube) 和 [`vimeo`](../theme-documentation-built-in-shortcodes#7-vimeo).

`video` shortcode 有以下命名参数:

* **src** *[必需]* (**第一个**位置参数)

    视频的 URL. 支持[本地资源引用](../theme-documentation-content#contents-organization)的完整用法 (`static/` 中的文件需以 `/` 开头, 例如 `/media/demo.mp4`). 使用 H.264 编码的 MP4 文件可以在所有常见浏览器中播放.

    `demo.mp4#t=10,20` 表示从第 10 秒播放到第 20 秒.

* **poster** *[可选]*

    封面图的 URL, 在视频播放前显示, 也可以是本地资源.

* **title** *[可选]*

    视频的名称, 供屏幕阅读器使用, 在无法显示播放器的地方也是链接的文字. 默认值是 **caption**, 没有时是文件名.

* **caption** *[可选]*

    视频下方的说明.

    *支持 Markdown 或 HTML 格式.*

* **width** *[可选]*

    视频的宽度, 单位是像素.

* **height** *[可选]*

    视频的高度, 单位是像素.

请同时设置 **width** 和 **height**, 或使用页面包或 `assets/` 中的位图 **poster** (缺少的值会取自它的尺寸; SVG 无法读取尺寸, 需手动设置宽高), 这样视频加载时页面不会跳动. 视频不会比正文更宽.

一个 `video` 示例:

```markdown
{{</* video src="video-demo.mp4" poster="video-demo.jpg" title="深色模式和搜索" caption="切换到**深色模式**并搜索站内内容" */>}}
```

呈现的输出效果如下:

{{< video src="video-demo.mp4" poster="video-demo.jpg" title="深色模式和搜索" caption="切换到**深色模式**并搜索站内内容" >}}

在文章列表, RSS 和 Markdown 中, 视频显示为指向文件的链接.

## 20 icon

{{< version 0.5.0 >}}

`icon` shortcode 用来在文字中插入一个图标, 大小和颜色与周围的文字相同.

`icon` shortcode 有以下命名参数:

* **name** *[必需]* (**第一个**位置参数)

    [Font Awesome](https://fontawesome.com/search?ic=free) 图标的 class, 例如 `fas fa-star`. 可以加上你自己的 class, 例如 `fas fa-star my-icon`.

    找不到图标时, 构建会给出警告. 网站自行加载的其他图标字体也可以使用, 例如 `bi bi-star`, 但构建时无法检查它们的名称.

* **label** *[可选]*

    图标的含义, 供屏幕阅读器和页面的 Markdown 版本使用, 适用于文字中没有说明图标含义的情况 (仅支持命名参数). 不设置时, 两者都会忽略这个图标.

一个 `icon` 示例:

```markdown
去露营啦! {{</* icon "fas fa-campground" */>}} 很快就回来.

| 功能 | 是否支持 |
| ---- | -------- |
| 搜索 | {{</* icon name="fas fa-check" label="是" */>}} |
```

呈现的输出效果如下:

去露营啦! {{< icon "fas fa-campground" >}} 很快就回来.

| 功能 | 是否支持 |
| ---- | -------- |
| 搜索 | {{< icon name="fas fa-check" label="是" >}} |

图标会内联为 SVG, 目录中不显示它们. 只有带 `fa-spin`, `fa-2x` 等 [Font Awesome 修饰类](https://docs.fontawesome.com/web/style/basics) 的图标才会加载它的样式和字体.
