---
weight: 304
title: "栏目页"
description: "选择栏目页的列表样式, 排序方式以及首页展示的栏目."
---

{{< version 1.0.0 >}}

`content` 下的每个顶层目录 (例如 `content/docs`) 都是一个栏目, 有自己的页面 `/docs/`, 除非其中有 `index.md`. 更深层的目录需要有 `_index.md` 才是栏目.
栏目页会先显示 `_index.md` 的正文 (如果有), 再列出栏目中的页面. 列表有多页时, 只有第一页显示正文.
[搜索](/docs/configuration/search/) 也能找到这些正文, 除非 `hiddenFromSearch` 为 `true`.
在 `_index.md` 的前置参数中用 `listStyle` 选择列表样式:

```yaml
---
title: "文档"
listStyle: "simple"
---

新用户请先看 "安装".
```

| `listStyle` | 显示内容 | 适合 |
|:------------|:------|:------|
| `archive` (默认) | 标题和日期, 按年份分组 | 博客 |
| `summary` | 与主页相同的特色图片, 摘要和标签 | 新闻, 博客 |
| `simple` | 标题, 以及页面的 `description` (如果有) | 文档, 项目 |
| `cards` | 卡片网格, 每张卡片有页面的特色图片, 标题和 `description` | 项目, 作品集 |
| `none` | 只有 `_index.md` 的正文 | 自己排版的页面 |

`archive` 按日期排序, 没有日期的页面排在末尾.
`summary`, `simple` 和 `cards` 先列出前置参数中设置了非零 `weight` 的页面, 数字越小越靠前, 再从新到旧列出其他页面.

`cards` 优先显示 `featuredImage`, 没有时才用 `featuredImagePreview`, 而 `summary` 优先显示后者. 图片会按 1200 × 630 像素的比例裁剪.

如果要修改所有栏目的默认样式, 请在[网站配置](/docs/configuration/reference/)中设置 `params.section.listStyle`.

如果要在首页和首页 RSS 中列出 `posts` 以外的栏目, 请在 `params.home.posts.sections` 中写上它们的目录名, 例如 `["posts", "news"]`. `posts` 包括其他栏目中 `type: posts` 的页面. 设置了 `weight` 的页面在这里同样排在前面.
