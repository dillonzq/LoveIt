---
weight: 402
title: "admonition"
description: "插入 13 种样式的提示横幅, 支持自定义标题和折叠状态."
---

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
