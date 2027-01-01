---
weight: 304
title: "栏目页"
description: "选择栏目页的列表样式、排序方式以及首页展示的栏目。"
---

{{< version 1.0.0 >}}

`content` 下的每个顶层目录（如 `content/docs`）都是一个栏目，生成对应栏目页 `/docs/`（含 `index.md` 时除外）。子目录包含 `_index.md` 时才成为栏目。
栏目页先显示 `_index.md` 正文，再列出子页面。
除非设置 `hiddenFromSearch` 为 `true`，[搜索](/docs/configuration/search/)也会收录这部分正文。

在 `_index.md` 前置参数中通过 `listStyle` 选择列表样式：

```yaml
---
title: "文档"
listStyle: "simple"
---

新用户请先看“安装”。
```

| `listStyle` | 显示内容 | 适用场景 |
|:------------|:------|:------|
| `archive`（默认） | 标题和日期，按年分组 | 博客 |
| `summary` | 特色图片、摘要和标签（同首页） | 新闻、博客 |
| `simple` | 标题及可选 `description` | 文档、项目 |
| `cards` | 卡片网格，含特色图片、标题和 `description` | 项目、作品集 |
| `none` | 仅显示 `_index.md` 正文 | 自定义排版 |

`archive` 按日期倒序排列，无日期页面排在末尾。
`summary`、`simple` 和 `cards` 先按非零 `weight` 升序排列，其余页面按日期从新到旧排列。

列表分页时，每页都显示正文。在 `_index.md` 中设置 `showContent: first` 后仅第一页显示，对[首页](/docs/content/home-and-landing/)同样有效。

`cards` 优先用 `featuredImage`（无则用 `featuredImagePreview`），`summary` 优先用后者。卡片图按 1200 × 630 像素比例裁剪。

在[网站配置](/docs/configuration/reference/)中设置 `params.section.listStyle` 可修改全局默认样式。

`content/docs` 等[文档](/docs/content/documentation/)栏目有所不同：默认为 `simple`，只支持 `simple`、`cards` 和 `none`，且不受全局默认样式影响。

要在首页及首页 RSS 中展示更多栏目，在 `params.home.posts.sections` 中列出目录名（如 `["posts", "news"]`）。`posts` 同时包含其他栏目中 `type: posts` 的页面，带 `weight` 的页面同样排在前面。

栏目的 RSS 包含本栏目和子栏目的页面，按日期从新到旧排列，不受 `weight` 影响。条数由 `params.section.rss` 设置，默认 10 条。

## 让页面使用文章外观 {#post-look}

普通页面只显示标题、正文和评论。设置 `layout: post` 后，会像文章一样显示作者、日期、特色图片和标签等内容。可以写在单个页面的前置参数中，也可以写在栏目的 `_index.md` 中：

```yaml
cascade:
  layout: post
```

这只改变外观。如需让页面成为[文章](/docs/configuration/seo/#structured-data)，并默认列在首页，设置 `type: posts`。`content/posts` 中的页面如需简单外观，设置 `type: page`，`layout: single` 在这里无效。`params.home.posts.sections` 中的其他栏目也需设置 `layout: post` 才有文章外观。
