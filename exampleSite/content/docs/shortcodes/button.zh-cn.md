---
weight: 403
title: "button"
description: "插入主要或次要按钮样式的链接, 支持附带图标."
---

{{< version 1.0.0 >}}

`button` shortcode 用来插入一个外观为按钮的链接.

按钮的文字写在标签之间, 是纯文本, 不支持 Markdown 或 HTML. 没有文字时, 按钮显示 **href** 的值.

`button` shortcode 有以下命名参数:

* **href** *[必需]* (**第一个**位置参数)

    链接的目标, 用法与 [`link` shortcode](/docs/shortcodes/link/) 相同.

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
