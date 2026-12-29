---
weight: 404
title: "cards"
description: "以响应式卡片网格展示链接, 支持图标, 图片和说明文字."
---

{{< version 1.0.0 >}}

`cards` shortcode 把链接展示为卡片网格, 例如文档的各个入口. 其中的每个 `card` shortcode 是一张卡片. 单独使用的 `card` shortcode 与正文同宽.

`cards` shortcode 有以下命名参数:

* **cols** *[可选]*

    每行最多几张卡片, 从 `1` 到 `4`, 默认为 `3`. 窄屏会自动减少.

`card` shortcode 有以下命名参数:

* **title** *[可选]*

    卡片的标题, 纯文本. 只有 **href** 指向站内页面且不是完整的 URL 时才可以省略, 这时显示该页面的标题, 没有设置 **description** 时还会显示它的 `description`.

* **href** *[可选]*

    卡片的链接, 写法与 [`link` shortcode](/docs/shortcodes/link/) 相同. 整张卡片都可以点击.

* **description** *[可选]*

    标题下方的说明.

    *支持 Markdown 或 HTML 格式.*

* **icon** *[可选]*

    标题前的图标, 使用 [Font Awesome](https://fontawesome.com/) 的类名, 例如 `fas fa-download`.

* **image** *[可选]*

    标题上方的图片, 可以是[本地资源](/docs/content/organization/)或 URL. 图片会按 1200 × 630 像素的比例裁剪.

* **alt** *[可选]*

    图片的替代文本, 在图片包含标题以外的信息时填写.

一个 `cards` 示例:

```markdown
{{</* cards cols="2" */>}}
{{</* card href="/docs/" title="基本概念" icon="fas fa-download" description="安装主题, 并用 `hugo server` 预览网站." */>}}
{{</* card href="/docs/content/" icon="far fa-file" */>}}
{{</* card href="https://gohugo.io/documentation/" title="Hugo" icon="fas fa-book" description="Hugo 的官方文档." */>}}
{{</* card title="没有链接" description="不可点击的卡片." */>}}
{{</* /cards */>}}
```

呈现的输出效果如下:

{{< cards cols="2" >}}
{{< card href="/docs/" title="基本概念" icon="fas fa-download" description="安装主题, 并用 `hugo server` 预览网站." >}}
{{< card href="/docs/content/" icon="far fa-file" >}}
{{< card href="https://gohugo.io/documentation/" title="Hugo" icon="fas fa-book" description="Hugo 的官方文档." >}}
{{< card title="没有链接" description="不可点击的卡片." >}}
{{< /cards >}}

带图片的卡片:

```markdown
{{</* cards */>}}
{{</* card href="/docs/shortcodes/image/" title="灯塔" image="/images/lighthouse.jpg" description="见 image shortcode." */>}}
{{</* card href="/docs/shortcodes/built-in/#figure" title="锡安国家公园" image="/images/zion-national-park.jpg" description="见 figure shortcode." */>}}
{{</* card href="/docs/shortcodes/music/" title="Wavelength" image="/images/Wavelength.jpg" description="见 music shortcode." */>}}
{{</* /cards */>}}
```

呈现的输出效果如下:

{{< cards >}}
{{< card href="/docs/shortcodes/image/" title="灯塔" image="/images/lighthouse.jpg" description="见 image shortcode." >}}
{{< card href="/docs/shortcodes/built-in/#figure" title="锡安国家公园" image="/images/zion-national-park.jpg" description="见 figure shortcode." >}}
{{< card href="/docs/shortcodes/music/" title="Wavelength" image="/images/Wavelength.jpg" description="见 music shortcode." >}}
{{< /cards >}}

如果要以卡片列出一个栏目的页面, 请使用栏目的[列表样式](/docs/content/sections/).
