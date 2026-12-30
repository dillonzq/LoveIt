---
weight: 403
title: "button"
description: "插入主要或次要按钮样式的链接，支持附带图标。"
---

{{< version 1.0.0 >}}

`button` shortcode 用于插入按钮样式的链接。

按钮文字写在标签之间，仅支持纯文本（不解析 Markdown 或 HTML）。留空时显示 **href** 的值。

`button` shortcode 支持以下命名参数：

* **href** *[必需]*（**第一个**位置参数）

    链接目标，写法与 [`link` shortcode](/docs/shortcodes/link/) 相同。

* **type** *[可选]*（**第二个**位置参数）

    按钮样式，可选 `primary` 或 `secondary`，默认为 `primary`。

* **icon** *[可选]*

    文字前的 [Font Awesome](https://fontawesome.com/icons) 图标，例如 `fas fa-download`，也可使用[其他图标库](/docs/shortcodes/icon/#other-libraries)（仅支持命名参数）。

一个 `button` 示例：

```markdown
{{</* button "/posts/" */>}}所有文章{{</* /button */>}}
{{</* button "https://github.com/dillonzq/LoveIt" secondary */>}}GitHub{{</* /button */>}}

{{</* button href="https://github.com/dillonzq/LoveIt/releases" icon="fas fa-download" */>}}下载{{</* /button */>}}
```

呈现的输出效果如下：

{{< button "/posts/" >}}所有文章{{< /button >}}
{{< button "https://github.com/dillonzq/LoveIt" secondary >}}GitHub{{< /button >}}

{{< button href="https://github.com/dillonzq/LoveIt/releases" icon="fas fa-download" >}}下载{{< /button >}}

在文章列表中，摘要里的按钮显示为普通链接。
