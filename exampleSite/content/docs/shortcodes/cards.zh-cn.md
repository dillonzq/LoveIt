---
weight: 404
title: "cards"
description: "以响应式卡片网格展示链接，支持图标、图片和说明文字。"
---

{{< version 1.0.0 >}}

`cards` shortcode 将链接展示为卡片网格，适合作为文档入口。内部的每个 `card` 生成一张卡片；单独使用 `card` 时宽度与正文一致。

`cards` shortcode 支持以下命名参数：

* **cols** *[可选]*

    每行最多显示的卡片数，范围 `1` 到 `4`，默认为 `3`。窄屏自动减少列数。

`card` shortcode 支持以下命名参数：

* **title** *[可选]*

    卡片标题（纯文本）。只有 **href** 用站内路径（而不是完整 URL）指向页面时才能省略，此时使用该页面的标题；如果也没有设置 **description**，还会使用页面的 `description`。

* **href** *[可选]*

    卡片链接，写法与 [`link` shortcode](/docs/shortcodes/link/) 相同。整张卡片均可点击。

* **description** *[可选]*

    标题下方的说明文字。

    *支持 Markdown 和 HTML。*

* **icon** *[可选]*

    标题前的 [Font Awesome](https://fontawesome.com/) 图标类名，例如 `fas fa-download`，也可使用[其他图标库](/docs/shortcodes/icon/#other-libraries)。

* **image** *[可选]*

    标题上方的图片，支持[本地资源](/docs/content/organization/)或 URL，按 1200 × 630 像素比例裁剪。

* **alt** *[可选]*

    图片替代文本，在图片提供标题之外的信息时填写。

一个 `cards` 示例：

```markdown
{{</* cards cols="2" */>}}
{{</* card href="/docs/" title="基本概念" icon="fas fa-download" description="安装主题，并用 `hugo server` 预览网站。" */>}}
{{</* card href="/docs/content/" icon="far fa-file" */>}}
{{</* card href="https://gohugo.io/documentation/" title="Hugo" icon="fas fa-book" description="Hugo 的官方文档。" */>}}
{{</* card title="没有链接" description="不可点击的卡片。" */>}}
{{</* /cards */>}}
```

呈现的输出效果如下：

{{< cards cols="2" >}}
{{< card href="/docs/" title="基本概念" icon="fas fa-download" description="安装主题，并用 `hugo server` 预览网站。" >}}
{{< card href="/docs/content/" icon="far fa-file" >}}
{{< card href="https://gohugo.io/documentation/" title="Hugo" icon="fas fa-book" description="Hugo 的官方文档。" >}}
{{< card title="没有链接" description="不可点击的卡片。" >}}
{{< /cards >}}

带图片的卡片：

```markdown
{{</* cards */>}}
{{</* card href="/docs/shortcodes/image/" title="灯塔" image="/images/lighthouse.jpg" description="见 image shortcode。" */>}}
{{</* card href="/docs/shortcodes/built-in/#figure" title="锡安国家公园" image="/images/zion-national-park.jpg" description="见 figure shortcode。" */>}}
{{</* card href="/docs/shortcodes/music/" title="Wavelength" image="/images/Wavelength.jpg" description="见 music shortcode。" */>}}
{{</* /cards */>}}
```

呈现的输出效果如下：

{{< cards >}}
{{< card href="/docs/shortcodes/image/" title="灯塔" image="/images/lighthouse.jpg" description="见 image shortcode。" >}}
{{< card href="/docs/shortcodes/built-in/#figure" title="锡安国家公园" image="/images/zion-national-park.jpg" description="见 figure shortcode。" >}}
{{< card href="/docs/shortcodes/music/" title="Wavelength" image="/images/Wavelength.jpg" description="见 music shortcode。" >}}
{{< /cards >}}

如需将栏目的页面列表显示为卡片，请改用栏目的[列表样式](/docs/content/sections/)。
