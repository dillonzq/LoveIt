---
weight: 303
title: "内容摘要"
description: "通过自动截取、手动分隔符、前置参数或描述来控制文章摘要。"
lightbox: true
---

主题在首页展示文章摘要。Hugo 支持以下四种生成方式。

![文章摘要预览](summary.zh-cn.png "文章摘要预览")

## 自动摘要拆分 {#automatic}

默认截取正文前 70 个词作为摘要。

可在[网站配置](/docs/configuration/reference/)中用 `summaryLength` 调整长度。

撰写 [CJK]^(中文/日语/韩语) 内容时，在[网站配置](/docs/configuration/reference/)中将 `hasCJKLanguage` 设为 `true`，以启用自动摘要拆分。

## 手动摘要拆分 {#manual}

在正文需截断处插入 `<!--more-->`，其前内容即为摘要。

{{< admonition >}}
`<!--more-->` 须全小写且不含空格。
{{< /admonition >}}

## 前置参数摘要 {#front-matter-summary}

如需自定义摘要文字，可在前置参数中设置 `summary`。

## 使用文章描述作为摘要 {#description}

如需用前置参数中的 `description` 作为摘要，在正文最开头放置 `<!--more-->` 且前面留空。

## 摘要选择的优先级顺序 {#priority}

Hugo 按以下顺序确定摘要：

1. 正文含 `<!--more-->` 且其前有内容时，取分隔符前内容。
2. 否则，若前置参数设置了 `summary`，取该值。
3. 否则，若无 `<!--more-->`，按自动拆分取正文开头。
4. 若仍为空（如开头放空 `<!--more-->` 且未设 `summary`），回退到 `description`。

`description` 仅作回退：即使正文以空 `<!--more-->` 开头，前置参数中的 `summary` 仍优先于描述。

{{< admonition >}}
避免在摘要中放入代码块、图片、表格等块级元素，以免破坏排版。
{{< /admonition >}}
