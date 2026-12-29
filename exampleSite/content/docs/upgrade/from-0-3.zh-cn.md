---
weight: 602
title: "从 0.3.X 升级到 0.4.X"
description: "从 LoveIt 0.3.X 升级到 0.4.X 时的必做事项, 行为变化和新增功能."
---

{{< version 0.4.0 >}}

从 **LoveIt 0.3.X** 升级到 **0.4.X** 时, 请检查以下内容.

## 必须处理的事项 {#must-do}

* **将 Hugo 升级到 0.146.0 或更新版本.** LoveIt 0.3.X 支持的是 Hugo 0.128.0 - 0.145.0.
* **如果网站需要, 安装 [Dart Sass](https://gohugo.io/functions/css/sass/#dart-sass).**
  主题不再使用 LibSass 编译, 所以只安装 Hugo extended 版本不足以编译主题样式.
  从 0.4.3 起, 只有自定义样式和 `style` shortcode 需要 Dart Sass; 从 1.0.0 起, 只有 [其中的 Sass 语法](/docs/upgrade/sass-to-css/) 需要;
  你的构建服务 (Netlify, Vercel, GitHub Actions...) 上同样需要安装它.
* **检查自定义样式.** `assets/css/_override.scss` 和 `assets/css/_custom.scss` 的用法不变,
  但它们现在由 Dart Sass 编译, 一些 LibSass 能接受的写法可能会产生警告或被拒绝.
* **检查覆盖的模板.** 主题模板已迁移到 Hugo 的 [新模板系统](https://gohugo.io/templates/lookup-order/),
  位于 `layouts/_partials`, `layouts/_shortcodes` 和 `layouts/_markup`.
  如果你的网站覆盖了主题模板, 请和新的模板对照一遍.

## 行为变化 {#changed}

* **语言配置.** 在 Hugo 0.158.0 或更新版本中, 请使用 `locale` 和 `label` 代替已废弃的 `languageCode` 和 `languageName`.
* **Polyfill.** 在 0.4.X 中 `params.compatibility.polyfill` 改为从 `cdnjs.cloudflare.com` 加载, 不再使用 `polyfill.io`. LoveIt 0.4.2 移除了 Polyfill 服务, 参见 [弃用的配置](/docs/upgrade/deprecated-options/).
* **音乐.** 默认的 Meting API 已更换. 可以在 `[params.page.music]` 中设置 `api` 来使用你自己的服务.
* **Waline.** 内置客户端为 Waline v3, 需要 v1.27.1 及以上的 Waline 服务端.

## 新增功能 {#new}

* [Fuse.js 和 Pagefind](/docs/configuration/search/) 搜索引擎
* [Content-Security-Policy](/docs/configuration/cdn-and-csp/#csp) meta 标签 (`[params.security]`)
* 数学公式的服务端渲染, Markdown 表格和引用块提示 (alert) 的渲染钩子
* 首页个人信息副标题下方的额外文本 (`[params.home.profile]` 中的 `extra`)
