---
weight: 407
title: "image"
description: "嵌入经过处理且支持懒加载的图片，可配置标题、链接与灯箱预览。"
lightbox: true
---

{{< version 0.4.2 changed >}}

`image` shortcode 用于嵌入图片，支持 Hugo [图片处理](/docs/content/organization/)、浏览器原生懒加载和[灯箱](/docs/content/front-matter/)预览。

{{< version 1.0.0 changed >}} 它支持 Hugo [`figure`](/docs/shortcodes/built-in/#figure) 的全部参数，两者使用同一个模板。一般图片用 Markdown 即可。

{{< admonition tip >}}
{{< version 0.2.10 >}} 完整支持[本地资源引用](/docs/content/organization/)。
{{< /admonition >}}

`image` shortcode 支持以下命名参数：

* **src** *[必需]*（**第一个**位置参数）

    图片 URL 或资源路径。

* **alt** *[可选]*（**第二个**位置参数）

    供读屏软件使用，图片无法显示时也会显示，鼠标悬停时作为提示。{{< version 1.0.0 changed >}} 默认依次取 **caption** 和 **title** 的文字，不再使用 **src** 的值。**caption** 含有公式时，建议自行填写。纯装饰图片请写 `alt=""`。

    {{< version 1.0.0 changed >}} 纯文本，不再支持 Markdown 和 HTML。

* **caption** *[可选]*（**第三个**位置参数）

    图片下方的说明。

    *支持 Markdown 和 HTML。*

* **title** *[可选]*

    显示在 **caption** 上方的标题，纯文本。{{< version 1.0.0 changed >}} 与 `figure` 一致，不再是悬停提示，见[升级方法](/docs/upgrade/from-0-4/#image-title)。

* **attr** *[可选]* {{< version 1.0.0 >}}

    显示在 **caption** 后面的署名，如摄影者。

    *支持 Markdown 和 HTML。*

* **attrlink** *[可选]* {{< version 1.0.0 >}}

    **attr** 链接到的 URL 或路径。

* **class** *[可选]*

    HTML `figure` 标签的 `class` 属性（仅支持命名参数）。{{< version 1.0.0 changed >}} 没有 **caption** 时也生效。

    设置 **title**、**caption**、**attr** 或 **class** 后，图片会单独成块。写在一行文字中的图片请不要设置这些参数。

* **link** *[可选]* {{< version 1.0.0 >}}

    点击图片打开的 URL 或路径，取代原图。此时 **linked** 和 **src_l** 不起作用。

* **target** *[可选]* {{< version 1.0.0 >}}

    **link** 的 `target` 属性，如 `_blank` 表示在新标签页打开。

* **rel** *[可选]*

    图片链接的 `rel` 属性。{{< version 1.0.0 changed >}} 也适用于 **link**。

* **loading** *[可选]* {{< version 1.0.0 >}}

    `lazy`（默认）或 `eager`。页面顶部的图片可设为 `eager`。

* **src_s** *[可选]*

    用于低像素密度屏幕的小图 URL。{{< version 0.4.5 changed >}} 对经 Hugo 处理的图片无效，这类图片会自动生成较小尺寸副本。

* **src_l** *[可选]*

    点击后在灯箱或链接中打开的高清图 URL，默认为 **src** 的值。

* **height** *[可选]*

    图片的 `height` 属性。{{< version 0.4.2 changed >}} 仅设置 **width** 或 **height** 其中一个像素值且 Hugo 能读取尺寸时，另一边按宽高比自动计算。

* **width** *[可选]*

    图片的 `width` 属性。对于页面包或 **assets** 目录中的非 SVG 图片，默认取原图尺寸。

* **linked** *[可选]*

    是否将图片链接到原图或 **src_l**，启用灯箱时在灯箱中打开。使用命名参数时默认为 `true`；使用位置参数时仅在提供 **caption** 时才加链接（如需显式控制，请改用命名参数）。

一个 `image` 示例：

```markdown
{{</* image src="/images/lighthouse.jpg" caption="Lighthouse (`image`)" src_s="/images/lighthouse-small.jpg" src_l="/images/lighthouse-large.jpg" */>}}
```

呈现的输出效果如下：

{{< image src="/images/lighthouse.jpg" caption="Lighthouse (`image`)" src_s="/images/lighthouse-small.jpg" src_l="/images/lighthouse-large.jpg" >}}
