---
weight: 309
title: "图表"
description: "使用围栏代码块直接渲染 GoAT ASCII 图表, Mermaid 图表和 ECharts 图表."
---

默认情况下, `goat`, `mermaid` 和 {{< version 1.0.0 >}} `echarts` 代码块会被渲染为图表.
在 [网站配置](/docs/configuration/reference/) 的 `[params.page.code.render]` 下设置 `goat = false`, `mermaid = false` 或 `echarts = false` (或者在页面前置参数中设置 `code.render.goat` / `code.render.mermaid` / `code.render.echarts`) 可以关闭对应的代码块渲染钩子,
此时该代码块会回退为普通代码块.

{{< version 0.4.2 changed >}} Mermaid 图表默认使用 [Pele](https://pele.run) 渲染.
在 `[params.page.mermaid]` 下设置 `renderer = "mermaid"` (或者在前置参数中设置 `mermaid.renderer`) 可以改用 Mermaid 库渲染,
两者的区别见 [mermaid shortcode](/docs/content/mermaid/#renderer).

## GoAT 图表 (ASCII) {#goat}

```goat
      .               .                .               .--- 1          .-- 1     / 1
     / \              |                |           .---+            .-+         +
    /   \         .---+---.         .--+--.        |   '--- 2      |   '-- 2   / \ 2
   +     +        |       |        |       |    ---+            ---+          +
  / \   / \     .-+-.   .-+-.     .+.     .+.      |   .--- 3      |   .-- 3   \ / 3
 /   \ /   \    |   |   |   |    |   |   |   |     '---+            '-+         +
 1   2 3   4    1   2   3   4    1   2   3   4         '--- 4          '-- 4     \ 4
```

## Mermaid 图表 {#mermaid}

```mermaid
graph TD
    A[输入图表定义] --> B(预览)
    B --> C{决定}
    C --> D[保持]
    C --> E[编辑定义]
    E --> B
    D --> F[保存图片和代码]
    F --> B
```

## ECharts 图表 {#echarts}

{{< version 1.0.0 >}} 语法见 [echarts shortcode](/docs/content/echarts/#code-block).

```echarts {height="20rem"}
title:
  text: 每周访问量
xAxis:
  type: category
  data: [周一, 周二, 周三]
yAxis:
  type: value
series:
  - type: bar
    data: [3, 5, 2]
```
