---
weight: 603
title: "从 0.3.X 升级到 0.4.X"
description: "从 LoveIt 0.3.X 升级到 0.4.X 时的必做事项、行为变化和新增功能。"
---

{{< version 0.4.0 >}}

从 **LoveIt 0.3.X** 升级到 **0.4.X** 时，请逐项检查以下内容。

## 必须处理的事项 {#must-do}

* **将 Hugo 升级到 0.146.0 或更高版本。** LoveIt 0.3.X 支持 Hugo 0.128.0–0.145.0。
* **按需安装 [Dart Sass](https://gohugo.io/functions/css/sass/#dart-sass)。** 主题不再使用 LibSass，仅靠 Hugo extended 版本无法编译样式。自 0.4.3 起，仅自定义样式和 `style` shortcode 需要 Dart Sass；自 1.0.0 起，仅[其中的 Sass 语法](/docs/upgrade/from-0-4/#sass-to-css)需要。构建服务（Netlify、Vercel、GitHub Actions 等）同样需安装。
* **检查自定义样式。** `assets/css/_override.scss` 和 `assets/css/_custom.scss` 用法不变，但现改由 Dart Sass 编译，部分 LibSass 接受的语法可能会触发警告或报错。
* **检查覆盖的模板。** 主题模板已迁至 Hugo [新模板系统](https://gohugo.io/templates/lookup-order/)，位于 `layouts/_partials`、`layouts/_shortcodes` 和 `layouts/_markup`。若网站覆盖了主题模板，请与新版对照更新。

## 行为变化 {#changed}

* **语言配置。** 在 Hugo 0.158.0 及以上版本中，使用 `locale` 和 `label` 代替已弃用的 `languageCode` 和 `languageName`。
* **Polyfill。** 0.4.X 中 `params.compatibility.polyfill` 改为从 `cdnjs.cloudflare.com` 加载，不再使用 `polyfill.io`。LoveIt 0.4.2 移除了 Polyfill 服务，参见[弃用的配置](/docs/upgrade/deprecated-options/)。
* **音乐。** 默认 Meting API 已更换。如需自建服务，可在 `[params.page.music]` 中设置 `api`。
* **Waline。** 内置客户端为 Waline v3，需要 v1.27.1 或更高版本的 Waline 服务端。

## 新增功能 {#new}

* [Fuse.js 和 Pagefind](/docs/configuration/search/) 搜索引擎
* [Content-Security-Policy](/docs/configuration/cdn-and-csp/#csp) meta 标签（`[params.security]`）
* 数学公式服务端渲染、Markdown 表格渲染钩子和引用块提示渲染钩子
* 首页个人信息副标题下方的额外文本（`[params.home.profile]` 中的 `extra`）
