---
weight: 309
title: "Diagrams"
description: "Render GoAT ASCII diagrams, Mermaid diagrams, and ECharts charts directly from fenced code blocks."
---

The `goat`, `mermaid` and {{< version 1.0.0 >}} `echarts` code blocks are rendered as diagrams by default.
Set `goat = false`, `mermaid = false` or `echarts = false` under `[params.page.code.render]` in your [site configuration](/docs/configuration/reference/)
(or `code.render.goat` / `code.render.mermaid` / `code.render.echarts` in the front matter of a page) to turn the corresponding code block render hook off.
The code block then falls back to a plain code block.

{{< version 0.4.2 changed >}} Mermaid diagrams are rendered with [Pele](https://pele.run) by default.
Set `renderer = "mermaid"` under `[params.page.mermaid]` (or `mermaid.renderer` in the front matter) to render them with the Mermaid library,
see the [mermaid shortcode](/docs/content/mermaid/#renderer) for the differences.

## GoAT Diagrams (ASCII) {#goat}

```goat
      .               .                .               .--- 1          .-- 1     / 1
     / \              |                |           .---+            .-+         +
    /   \         .---+---.         .--+--.        |   '--- 2      |   '-- 2   / \ 2
   +     +        |       |        |       |    ---+            ---+          +
  / \   / \     .-+-.   .-+-.     .+.     .+.      |   .--- 3      |   .-- 3   \ / 3
 /   \ /   \    |   |   |   |    |   |   |   |     '---+            '-+         +
 1   2 3   4    1   2   3   4    1   2   3   4         '--- 4          '-- 4     \ 4
```

## Mermaid Diagrams {#mermaid}

```mermaid
graph TD
    A[Enter Chart Definition] --> B(Preview)
    B --> C{decide}
    C --> D[Keep]
    C --> E[Edit Definition]
    E --> B
    D --> F[Save Image and Code]
    F --> B
```

## ECharts Charts {#echarts}

{{< version 1.0.0 >}} See the [echarts shortcode](/docs/content/echarts/#code-block) for the syntax.

```echarts {height="20rem"}
title:
  text: Weekly visits
xAxis:
  type: category
  data: [Mon, Tue, Wed]
yAxis:
  type: value
series:
  - type: bar
    data: [3, 5, 2]
```
