---
weight: 306
title: "首页与落地页"
description: "切换个人简介与落地页首页模板, 组合自定义首页模板, 以及创建落地页."
---

为首页选择主题自带的模板, 或者用主题的各个部分组合自己的模板. 任意页面都可以做成落地页, 在顶部显示大标题, 描述和按钮.

## 首页模板 {#home-template}

{{< version 1.0.0 >}}

`params.home.template` 决定首页的样子. 多语言网站可以在 `[languages.<语言代码>.params.home]` 中为每种语言分别设置:

| 模板 | 内容 |
| --- | --- |
| `profile` | 个人网站或博客, 默认模板: 个人信息, `content/_index.md` 的正文和文章列表 |
| `landing` | [落地页](#landing-pages): `content/_index.md` 前置参数中的 `hero`, 然后是正文 |

要使用自己的模板, 请在你的网站中创建 `layouts/_partials/home/templates/<名称>.html`, 并设置 `template = "<名称>"`. 名为 `profile.html` 或 `landing.html` 的文件会替换主题的同名模板.
模板可以由主题的模块和你自己的 HTML 组成, 例如把头像, 大标题和文章列表放在一起:

```html
<div class="page landing">
  {{ partial "home/avatar.html" . }}
  {{ partial "home/hero.html" . }}
  {{ partial "home/social.html" . }}
  {{ partial "home/posts.html" . }}
</div>
```

| 模块 | 内容 | 设置位置 |
| --- | --- | --- |
| `home/avatar.html` | 头像 | `[params.home.profile]` |
| `home/social.html` | 社交链接 | `[params.home.profile]`, `[params.social]` |
| `home/profile.html` | 头像, 标题, 副标题和社交链接 | `[params.home.profile]` |
| `home/hero.html` | 大标题, 描述, 按钮和图片 | `content/_index.md` 中的 `hero` |
| `home/content.html` | 正文 | `content/_index.md` |
| `home/posts.html` | 带分页的文章列表 | `[params.home.posts]` |

外层的类名 `page home` 使用 `profile` 模板的样式, `page landing` 使用落地页的样式. 页面应当只有一个 `<h1>`: 大标题自带一个, 设置了标题的个人信息也有一个.

## 落地页 {#landing-pages}

{{< version 1.0.0 >}}

落地页用来介绍产品或项目. 首页请在 `[params.home]` 中设置 `template = "landing"`; 栏目页和单个页面请在前置参数中设置 `layout: landing`.
页面顶部是前置参数 `hero` 中的大标题, 描述, 图片和按钮, 下方是比其他页面更宽的正文. 正文可以用[卡片](/docs/shortcodes/cards/)和[选项卡](/docs/shortcodes/tabs/)等 shortcode 排版:

```yaml
---
title: "我的应用"
layout: "landing" # 首页不需要这一行
description: "我的应用让你的笔记保持同步."
hero:
  title: "笔记, *随处可用*"
  description: "在一台设备上写, 在**所有**设备上读."
  image: "images/app.png"
  alt: "笔记本电脑和手机上的应用界面"
  buttons:
    - { text: "开始使用", href: "/docs/", icon: "fas fa-rocket" }
    - { text: "源代码", href: "https://github.com/me/my-app", type: "secondary" }
---

## 特性

{{</* cards */>}}
  {{</* card title="快速" icon="fas fa-bolt" description="瞬间打开." */>}}
  {{</* card title="私密" icon="fas fa-lock" description="笔记只属于你." */>}}
{{</* /cards */>}}
```

`hero` 的所有字段都是可选的:

* **title** 和 **description**: 一行 Markdown. 不设置时显示页面的 `title` 和 `description`; `description: ""` 则不显示描述. 标题中的 `*强调*` 会换一种颜色, 并带有手绘风格的下划线.
* **image** 和 **alt**: 按钮下方的大图及其替代文本, 适合放宽幅截图. 图片可以是页面资源, `assets/` 或 `static/` 下文件的路径 (`static/` 下的文件以斜杠开头, 例如 `/images/app.png`), 或者 URL. 如需在分享页面时也显示它, 请把它写入 [`images`](/docs/content/front-matter/).
* **buttons**: 按钮, 其中 `text` 是文字, `href`, `type` 和 `icon` 与 [button](/docs/shortcodes/button/) shortcode 的参数相同.

首页变成落地页后, 不再显示个人信息和文章列表, `/page/2/` 及之后的分页也不再生成, RSS 不受影响. 栏目页变成落地页后, 不再列出其中的页面.
落地页不显示目录, 评论和日期.
如果你的网站复制了 `baseof.html`, 请按主题的版本更新, 它会在生成 `<head>` 之前渲染落地页.

页面背后的光由 `--hero-accent-color` 和 `--single-link-color` 两种颜色组成, 前者也是强调文字的颜色. 修改方法与[其他颜色](/docs/customization/styles/)相同.
