---
weight: 407
title: "image"
description: "嵌入经过处理且支持懒加载的图片, 可配置标题, 链接与灯箱预览."
lightbox: true
---

{{< version 0.4.2 changed >}}

`image` shortcode 是 [`figure` shortcode](/docs/shortcodes/built-in/#figure) 的替代. `image` shortcode 使用 Hugo 的[图片处理](/docs/content/organization/)和浏览器原生懒加载, 并且可以在[灯箱](/docs/content/front-matter/)中打开.

{{< admonition tip >}}
{{< version 0.2.10 >}} 支持[本地资源引用](/docs/content/organization/)的完整用法.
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
