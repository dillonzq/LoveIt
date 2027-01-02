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

    供读屏软件使用，图片无法显示时也会显示，鼠标悬停时作为提示。{{< version 1.0.0 changed >}} 默认依次取 **caption** 和 **title** 的文字，不再使用 **src** 的值。**caption** 含有公式时，建议自行填写。纯装饰图片请写 `alt=""`。

    *支持 Markdown 和 HTML。*

* **caption** *[可选]*（**第三个**位置参数）

    图片下方的说明。

    *支持 Markdown 和 HTML。*

* **title** *[可选]*

    显示在 **caption** 上方的标题，纯文本。{{< version 1.0.0 changed >}} 与 `figure` 一致，不再是悬停提示，见[升级方法](/docs/upgrade/from-0-4/#image-title)。

* **class** *[可选]*

    HTML `figure` 标签的 `class` 属性（仅支持命名参数）。{{< version 1.0.0 changed >}} 没有 **caption** 时也生效。

    设置 **title**、**caption** 或 **class** 后，图片会单独成块。写在一行文字中的图片请不要设置这些参数。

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
