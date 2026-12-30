---
weight: 414
title: "icon"
description: "在文字中插入与周围字号和颜色一致的 Font Awesome 图标。"
---

{{< version 1.0.0 >}}

`icon` shortcode 在文字中插入行内图标，字号与颜色跟随上下文。

`icon` shortcode 支持以下命名参数：

* **name** *[必需]*（**第一个**位置参数）

    [Font Awesome](https://fontawesome.com/search?ic=free) 图标类名，例如 `fas fa-star`，也可附加自定义类名（如 `fas fa-star my-icon`）。

    找不到对应图标时构建会发出警告。网站自行加载的其他图标字体（如 `bi bi-star`）也能使用，但构建时无法校验名称。

* **label** *[可选]*

    图标的语义说明，供屏幕阅读器和 Markdown 输出使用（仅支持命名参数）。适用于上下文未说明含义的场景；省略时两者均跳过该图标。

一个 `icon` 示例：

```markdown
去露营啦！{{</* icon "fas fa-campground" */>}} 很快就回来。

| 功能 | 是否支持 |
| ---- | -------- |
| 搜索 | {{</* icon name="fas fa-check" label="是" */>}} |
```

呈现的输出效果如下：

去露营啦！{{< icon "fas fa-campground" >}} 很快就回来。

| 功能 | 是否支持 |
| ---- | -------- |
| 搜索 | {{< icon name="fas fa-check" label="是" >}} |

图标会内联为 SVG，不显示在目录中。使用 `fa-spin`、`fa-2x` 等 [Font Awesome 修饰类](https://docs.fontawesome.com/web/style/basics)的图标，只有设置 [`fontawesomeCSS: true`](/docs/content/markdown/#fontawesome) 后才会显示。
