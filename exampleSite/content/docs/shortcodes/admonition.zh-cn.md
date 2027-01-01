---
weight: 402
title: "admonition"
description: "插入 13 种样式的提示横幅，可自定义标题，也可默认折叠。"
---

{{< version 0.4.0 changed >}}

`admonition` shortcode 支持 **13** 种提示横幅样式。

*内容支持 Markdown 和 HTML。*

{{< admonition note >}}
一个 **注意** 横幅
{{< /admonition >}}

{{< admonition abstract >}}
**别名**：`summary`、`tldr`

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
**别名**：`hint`、`important`

一个 **提示** 横幅
{{< /admonition >}}

{{< admonition success >}}
**别名**：`check`、`done`

一个 **成功** 横幅
{{< /admonition >}}

{{< admonition question >}}
**别名**：`help`、`faq`

一个 **问题** 横幅
{{< /admonition >}}

{{< admonition warning >}}
**别名**：`warn`、`attention`

一个 **警告** 横幅
{{< /admonition >}}

{{< admonition failure >}}
**别名**：`fail`、`missing`

一个 **失败** 横幅
{{< /admonition >}}

{{< admonition danger >}}
**别名**：`error`、`caution`

一个 **危险** 横幅
{{< /admonition >}}

{{< admonition bug >}}
一个 **Bug** 横幅
{{< /admonition >}}

{{< admonition example >}}
一个 **示例** 横幅
{{< /admonition >}}

{{< admonition quote >}}
**别名**：`cite`

一个 **引用** 横幅
{{< /admonition >}}

`admonition` shortcode 支持以下命名参数：

* **type** *[可选]*（**第一个**位置参数）

    提示横幅类型，默认为 `note`。以上类型和别名不区分大小写。其他类型使用 `note` 的样式，并以类型名作为标题。

* **title** *[可选]*（**第二个**位置参数）

    提示横幅标题，默认为类型的译名。别名中只有 `important` 和 `caution` 有自己的名称。

* **open** *[可选]*（**第三个**位置参数）{{< version 0.2.0 changed >}}

    是否默认展开内容，默认为 `true`。

一个 `admonition` 示例：

```markdown
{{</* admonition type=tip title="这是一个提示" open=false */>}}
这是一个提示
{{</* /admonition */>}}
或者
{{</* admonition tip "这是一个提示" false */>}}
这是一个提示
{{</* /admonition */>}}
```

呈现的输出效果如下：

{{< admonition tip "这是一个提示" false >}}
这是一个提示
{{< /admonition >}}
