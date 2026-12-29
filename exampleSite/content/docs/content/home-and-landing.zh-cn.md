---
weight: 306
title: "首页与落地页"
description: "选择首页模板、组合自定义首页，以及创建落地页。"
---

选择内置首页模板，或用主题模块组合自定义首页。任意页面也可设为落地页，在顶部显示大标题、描述和按钮。

## 首页模板 {#home-template}

{{< version 1.0.0 >}}

`params.home.template` 指定首页模板。多语言网站可在 `[languages.<语言代码>.params.home]` 中按语言分别设置：

| 模板 | 显示内容 |
| --- | --- |
| `profile` | 默认博客/个人样式：个人信息、`content/_index.md` 正文和文章列表 |
| `landing` | [落地页](#landing-pages)：`content/_index.md` 前置参数中的 `hero` 及正文 |

创建 `layouts/_partials/home/templates/<名称>.html` 并设 `template = "<名称>"` 可自定义模板。命名为 `profile.html` 或 `landing.html` 会覆盖内置模板。
可将主题模块与自定义 HTML 组合，例如头像、大标题与文章列表并存：

```html
<div class="page landing">
  {{ partial "home/avatar.html" . }}
  {{ partial "home/hero.html" . }}
  {{ partial "home/social.html" . }}
  {{ partial "home/posts.html" . }}
</div>
```

| 模块 | 内容 | 配置位置 |
| --- | --- | --- |
| `home/avatar.html` | 头像 | `[params.home.profile]` |
| `home/social.html` | 社交链接 | `[params.home.profile]`、`[params.social]` |
| `home/profile.html` | 头像、标题、副标题和社交链接 | `[params.home.profile]` |
| `home/hero.html` | 大标题、描述、按钮和图片 | `content/_index.md` 中的 `hero` |
| `home/content.html` | 正文 | `content/_index.md` |
| `home/posts.html` | 带分页的文章列表 | `[params.home.posts]` |

外层类名 `page home` 应用 `profile` 样式，`page landing` 应用落地页样式。每页只保留一个 `<h1>`（大标题自带一个，设置了标题的个人信息也自带一个）。

## 落地页 {#landing-pages}

{{< version 1.0.0 >}}

落地页用于介绍产品或项目。首页在 `[params.home]` 中设 `template = "landing"`；栏目页和单页在前置参数中设 `layout: landing`。
顶部展示前置参数 `hero` 中的大标题、描述、按钮和图片，下方为更宽的正文区，适合用[卡片](/docs/shortcodes/cards/)和[选项卡](/docs/shortcodes/tabs/)排版：

```yaml
---
title: "我的应用"
layout: "landing" # 首页不需要这一行
description: "我的应用让你的笔记保持同步。"
hero:
  title: "笔记，*随处可用*"
  description: "在一台设备上写，在**所有**设备上读。"
  image: "images/app.png"
  alt: "笔记本电脑和手机上的应用界面"
  buttons:
    - { text: "开始使用", href: "/docs/", icon: "fas fa-rocket" }
    - { text: "源代码", href: "https://github.com/me/my-app", type: "secondary" }
---

## 特性

{{</* cards */>}}
  {{</* card title="快速" icon="fas fa-bolt" description="瞬间打开。" */>}}
  {{</* card title="私密" icon="fas fa-lock" description="笔记只属于你。" */>}}
{{</* /cards */>}}
```

`hero` 字段全部可选：

* **title** 和 **description**：单行 Markdown。留空时沿用页面的 `title` 和 `description`；设为 `description: ""` 则隐藏。标题中的 `*强调*` 会高亮并带手绘下划线。
* **image** 和 **alt**：按钮下方的大图（如截图）与替代文本。支持页面资源、`assets/` 或 `static/` 路径（`static/` 须以斜杠开头，如 `/images/app.png`）或 URL。如需兼作分享图，同时写入 [`images`](/docs/content/front-matter/)。
* **buttons**：含文字 `text` 以及 [button](/docs/shortcodes/button/) 参数（`href`、`type`、`icon`）。

首页启用落地页后，不再显示个人信息、文章列表和 `/page/2/` 分页（RSS 保留）。栏目页启用后不再列出子页面。
落地页不显示目录、评论和日期。
若项目覆盖了 `baseof.html`，请同步主题版本，以便在 `<head>` 前渲染落地页。

背景光晕使用 `--hero-accent-color`（同时用于标题强调色）和 `--single-link-color`，修改方式同[其他颜色](/docs/customization/styles/)。
