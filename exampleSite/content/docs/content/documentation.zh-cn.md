---
weight: 305
title: "文档布局"
description: "使用带侧边目录树, 面包屑导航和上下页翻页链接的文档布局."
---

{{< version 1.0.0 >}}

`content/docs` 中的页面有单独的布局: 页面旁边是所有页面的文档目录, 标题上方是面包屑导航, 页尾是上一页和下一页的链接. 在窄屏上, 用底部的按钮打开文档目录和本页目录.

要在其他栏目使用这种布局, 请在它的 `_index.md` 中设置页面的类型. 一个网站可以有多套文档, 各有自己的文档目录:

```yaml
---
title: "手册"
cascade:
  type: docs
---
```

如果想让 `content/docs` 保持原来的样子, 请改用 `type: page`.

文档目录与文件的目录结构一致. 请为每个目录添加 `_index.md` 文件; 没有这个文件的目录, 其中的页面会列在上一级目录下.
前置参数中设置了 `weight` 的页面排在前面, 数值越小越靠前. 上一页和下一页的链接按文档目录的顺序走完整套文档.

以下前置参数都是可选的:

* **linkTitle**: 用于文档目录, 面包屑导航和页面链接的较短标题.
* **sidebar.open**: 设为 `true` 时, 这个栏目在文档目录中始终展开. 默认只展开当前页面所在的各级栏目. 写在文档根目录的 `_index.md` 中时, 展开所有第一级栏目, 设为 `false` 的除外.
* **sidebar.exclude**: 设为 `true` 时, 该页面及其下级页面不出现在文档目录, 所在栏目的列表以及上一页和下一页的链接中.
* **prev**, **next**: 要链接的其他页面的路径, 例如 `/docs/install`; 设为 `false` 则不显示.
* **listStyle**: 栏目页在正文之后列出页面的样式: `simple` (默认), `cards` 或 `none`. 网站的默认值 `params.section.listStyle` 在这里不起作用.

```yaml
---
title: "在你的网站上安装主题"
linkTitle: "安装"
weight: 1
next: "/docs/configuration"
---
```

[目录](/docs/content/front-matter/), [编辑链接](/docs/configuration/edit-link/)和评论的选项与文章相同.

如果你的网站复制了 `baseof.html`, 请按主题的版本更新, 其中有文档目录和在窄屏上打开它的按钮.
