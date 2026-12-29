---
weight: 305
title: "文档布局"
description: "使用带侧边目录树、面包屑导航和上下页翻页链接的文档布局。"
---

{{< version 1.0.0 >}}

`content/docs` 下的页面自动启用文档布局：左侧为文档目录树，标题上方为面包屑导航，页尾为上一页/下一页链接。窄屏下可通过底部按钮打开文档目录与本页目录。

要在其他栏目启用文档布局，在其 `_index.md` 中配置类型。一个网站可包含多套独立文档：

```yaml
---
title: "手册"
cascade:
  type: docs
---
```

如需让 `content/docs` 及其所有页面恢复普通布局，在它的 `_index.md` 中使用 `cascade`：

```yaml
---
title: "文档"
cascade:
  type: page
---
```

目录树与文件夹结构一致。每个子目录须有 `_index.md`，否则其页面会列在上级目录中。
带 `weight` 的页面按数值升序排在前面，翻页链接沿目录树顺序贯穿整套文档。

可选前置参数：

* **linkTitle**：用于目录树、面包屑和翻页链接的简短标题。
* **sidebar.open**：设为 `true` 时始终展开该栏目（默认仅展开当前页所在路径）。写在根 `_index.md` 时展开所有一级栏目（`false` 除外）。
* **sidebar.exclude**：设为 `true` 时将该页及其子页排除出目录树、栏目列表和翻页链接。
* **prev**、**next**：自定义上下页路径（如 `/docs/install`），设 `false` 则不显示。
* **listStyle**：文档栏目页的列表样式：`simple`（默认）、`cards` 或 `none`，不受 `params.section.listStyle` 影响。

```yaml
---
title: "在你的网站上安装主题"
linkTitle: "安装"
weight: 1
next: "/docs/configuration"
---
```

[目录](/docs/content/front-matter/)、[编辑链接](/docs/configuration/edit-link/)和评论选项与文章相同。

若项目覆盖了 `baseof.html`，请同步主题版本以包含侧边目录和窄屏按钮。
