---
weight: 407
title: "image"
description: "嵌入经过处理且支持懒加载的图片，可配置标题、链接与灯箱预览。"
lightbox: true
---

{{< version 0.4.2 changed >}}

`image` shortcode 可替代 [`figure` shortcode](/docs/shortcodes/built-in/#figure)，支持 Hugo [图片处理](/docs/content/organization/)、浏览器原生懒加载和[灯箱](/docs/content/front-matter/)预览。

{{< admonition tip >}}
{{< version 0.2.10 >}} 完整支持[本地资源引用](/docs/content/organization/)。
{{< /admonition >}}

`image` shortcode 支持以下命名参数：

* **src** *[必需]*（**第一个**位置参数）

    图片 URL 或资源路径。

* **alt** *[可选]*（**第二个**位置参数）

    图片无法显示时的替代文本，默认为 **src** 的值。

    *支持 Markdown 和 HTML。*

* **caption** *[可选]*（**第三个**位置参数）

    图片标题。

    *支持 Markdown 和 HTML。*

* **title** *[可选]*

    鼠标悬停时显示的提示文字。

* **class** *[可选]*

    HTML `figure` 标签的 `class` 属性（仅支持命名参数）。仅在设置 **caption** 时生效，因为只有带标题时才会渲染 `figure` 标签。

* **src_s** *[可选]*

    用于低像素密度屏幕的小图 URL。{{< version 0.4.5 changed >}} 对经 Hugo 处理的图片无效，这类图片会自动生成较小尺寸副本。

* **src_l** *[可选]*

    点击后在灯箱或链接中打开的高清图 URL，默认为 **src** 的值。

* **height** *[可选]*

    图片的 `height` 属性。{{< version 0.4.2 changed >}} 仅设置 **width** 或 **height** 其中一个像素值且 Hugo 能读取尺寸时，另一边按宽高比自动计算。

* **width** *[可选]*

    图片的 `width` 属性。对于页面包或 **assets** 目录中的非 SVG 图片，默认取原图尺寸。

* **linked** *[可选]*

    是否为图片添加链接。使用命名参数时默认为 `true`；使用位置参数时仅在提供 **caption** 时才加链接（如需显式控制，请改用命名参数）。

* **rel** *[可选]*

    HTML `a` 标签的附加 `rel` 属性，仅在 **linked** 为 `true` 时生效。

一个 `image` 示例：

```markdown
{{</* image src="/images/lighthouse.jpg" caption="Lighthouse (`image`)" src_s="/images/lighthouse-small.jpg" src_l="/images/lighthouse-large.jpg" */>}}
```

呈现的输出效果如下：

{{< image src="/images/lighthouse.jpg" caption="Lighthouse (`image`)" src_s="/images/lighthouse-small.jpg" src_l="/images/lighthouse-large.jpg" >}}
