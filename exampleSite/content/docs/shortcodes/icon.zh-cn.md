---
weight: 414
title: "icon"
description: "在文字中插入与周围字号和颜色一致的 Font Awesome 图标."
---

{{< version 1.0.0 >}}

`icon` shortcode 用来在文字中插入一个图标, 大小和颜色与周围的文字相同.

`icon` shortcode 有以下命名参数:

* **name** *[必需]* (**第一个**位置参数)

    [Font Awesome](https://fontawesome.com/search?ic=free) 图标的 class, 例如 `fas fa-star`. 可以加上你自己的 class, 例如 `fas fa-star my-icon`.

    找不到图标时, 构建会给出警告. 网站自行加载的其他图标字体也可以使用, 例如 `bi bi-star`, 但构建时无法检查它们的名称.

* **label** *[可选]*

    图标的含义, 供屏幕阅读器和页面的 Markdown 版本使用, 适用于文字中没有说明图标含义的情况 (仅支持命名参数). 不设置时, 两者都会忽略这个图标.

一个 `icon` 示例:

```markdown
去露营啦! {{</* icon "fas fa-campground" */>}} 很快就回来.

| 功能 | 是否支持 |
| ---- | -------- |
| 搜索 | {{</* icon name="fas fa-check" label="是" */>}} |
```

呈现的输出效果如下:

去露营啦! {{< icon "fas fa-campground" >}} 很快就回来.

| 功能 | 是否支持 |
| ---- | -------- |
| 搜索 | {{< icon name="fas fa-check" label="是" >}} |

图标会内联为 SVG, 目录中不显示它们. 只有带 `fa-spin`, `fa-2x` 等 [Font Awesome 修饰类](https://docs.fontawesome.com/web/style/basics) 的图标才会加载它的样式和字体.
