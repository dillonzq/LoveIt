---
weight: 204
title: "评论"
description: "在 params.page.comment 中启用并选择页面的评论系统。"
---

在 `hugo.toml` 的 `[params.page.comment]` 下配置评论。评论仅在 `production` [运行环境](/docs/getting-started/deployment/#environments)加载，完整选项见[完整配置清单](/docs/configuration/reference/)。

## 每个页面一个评论系统 {#one-system}

{{< version 0.4.3 changed >}}

每个页面只显示 `type` 指定的一个评论系统，并使用对应的子表配置。
未使用的评论系统配置可保留，不会生效。
单页可在前置参数中用 `comment.type` 切换系统，用 `comment: false`（或 `comment` 下 `enable: false`）隐藏评论，或用 `comment: true` 覆盖网站配置中的 `enable = false`。

```toml
[params.page.comment]
  enable = true
  type = "giscus"
  [params.page.comment.giscus]
    repo = "owner/repo"
    # ...
```

{{< version 0.4.4 changed >}} 评论在读者滚动接近评论区时才加载，提前离开不会下载脚本。
打开单条评论链接，或从 Gitalk、giscus、utterances 登录返回时会立即加载。
自定义脚本若需调用 `twikoo`、`Waline` 等评论库，须自行加载。

{{< version 1.0.0 deleted >}} 各评论系统原有的 `enable` [已失效](/docs/upgrade/deprecated-options/)，请改用 `type`。

## 关于评论系统 {#choose}

新网站推荐 [giscus](https://giscus.app/zh-CN)，它使用 GitHub Discussions，无需在网站中配置密钥。
以下信息核实于 2026 年 11 月 26 日。

**Gitalk**：内置 Gitalk 1.8.0，使用 GitHub OAuth App 登录。
`clientSecret` 会写入页面源码，任何人可见。
登录时，Gitalk 1.x 会经由第三方 CORS 代理（`cors-anywhere.azm.workers.dev`）发送登录 code 与密钥，且无法更换代理。
[Gitalk 仓库](https://github.com/gitalk/gitalk)已将 1.x 标为停止维护（end-of-life）。若继续使用，请为其单独创建 OAuth App。

**Commento**：{{< version 0.4.3 changed >}} 已移除；`type = "commento"` 不显示评论并输出警告。
commento.io 已停止服务。[Comentario](https://comentario.app/)（[见下文](#comentario)）和 [Remark42](https://remark42.com/)（[见下文](#remark42)）可导入其数据。

**Valine**：{{< version 0.4.3 changed >}} 已移除；`type = "valine"` 不显示评论并输出警告。
Valine 依赖 [LeanCloud](https://docs.leancloud.cn/)，而 LeanCloud [将于 2027 年 1 月 12 日关闭对外服务](https://docs.leancloud.cn/sdk/announcements/sunset-announcement/)，随后销毁或匿名化留存数据。
请提前导出评论，[Twikoo](https://twikoo.js.org/) 和 [Waline](https://waline.js.org/migration/valine.html) 支持导入。

**Facebook 评论**：{{< version 0.4.3 changed >}} 已移除；`type = "facebook"` 不显示评论并输出警告。
Meta 已于 2026 年 2 月 10 日[停用评论插件](https://developers.facebook.com/docs/plugins/comments/)且无替代品，请换用其他系统。

## Twikoo 评论 {#twikoo}

{{< version 0.4.3 >}}

[Twikoo](https://twikoo.js.org/) 需自行部署服务端（见 [Twikoo 文档](https://twikoo.js.org/backend.html)）。
将 `envId` 设为服务端地址，或在腾讯云云开发上设为环境 ID：

```toml
[params.page.comment]
  enable = true
  type = "twikoo"
  [params.page.comment.twikoo]
    envId = "https://twikoo.example.com"
    pageview = true
```

主题从 `assets/lib/twikoo/` 提供内置客户端，或按 `params.cdn.data` 从 CDN 加载。
当 `envId` 不以 `http://` 或 `https://` 开头时，会加载含腾讯云云开发 SDK 的较大版本。
界面跟随页面语言（支持英语、简体中文、繁体中文、日语、韩语、越南语和印度尼西亚语），不支持时使用英语。
设置 `lang`（如 `zh-HK`、`uz-UZ`）可指定语言。不使用 CDN 时，英语和简体中文以外的语言包从网站的 `lib/twikoo/locales/` 加载，主题会自动部署这些文件。

设为 `pageview = true` 可在文章末尾显示浏览量。
浏览量由服务端按路径统计，不含本次访问。
{{< version 0.4.4 changed >}} 浏览量在评论区懒加载时计数，不再在打开页面时计数。
`localhost` 上不统计也不显示，请在部署后检查。
另见[运行环境](/docs/getting-started/deployment/#environments)和[浏览量与 GA4 排查](/docs/troubleshooting/#views-and-analytics)。

## Mastodon 评论 {#mastodon}

{{< version 0.4.2 >}}

设置 `type = "mastodon"` 后，页面将展示 [Mastodon](https://joinmastodon.org/) 或其他支持 Mastodon API 的联邦宇宙服务器上的公开回复。
先发布一条关联帖子，再将其链接写入前置参数：

```yaml
comment:
  enable: true
  type: mastodon
  mastodon:
    url: https://mastodon.social/@user/113456789012345678
```

访客通过自己的联邦宇宙账号回复该帖，页面无评论输入框。
评论区进入视野时，浏览器会向该服务器请求 `/api/v1/statuses/:id` 和 `/api/v1/statuses/:id/context`，服务器会看到访客的 IP。
仅展示该服务器已知的公开和不公开列出的回复；需登录才能调 API 的服务器不可用。
回复内容经 [DOMPurify](https://github.com/cure53/DOMPurify) 过滤，文件来自 `assets/lib/dompurify/` 或 `params.cdn.data` 配置的 CDN。
启用 `params.fingerprint` 时，内置版本的 CDN 链接（`dompurify@<版本>/dist/purify.min.js`）会通过 SRI 与内置文件校验。

## Comentario 评论 {#comentario}

{{< version 0.4.3 >}}

[Comentario](https://comentario.app/) 是自托管开源评论服务器，支持导入 Commento、Disqus 和 WordPress 评论。
先在 Comentario 后台登记网站域名，再配置服务地址：

```toml
[params.page.comment]
  enable = true
  type = "comentario"
  [params.page.comment.comentario]
    url = "https://comments.example.com"
```

主题加载 `comentario.js` 并渲染 `<comentario-comments>`，访客浏览器会直接连接你的服务器。
评论按 URL 路径区分，不同语言版本互不混淆。
`theme` 属性跟随浅色/深色主题；3.18.0+ 切换时实时重绘，旧版须刷新页面。
`lang` 留空时跟随页面语言（不支持则回退英文）。
地址非有效 http(s) 地址（或含用户名、查询参数、片段）时会警告且不显示评论。

## Remark42 评论 {#remark42}

{{< version 0.4.3 >}}

[Remark42](https://remark42.com/) 是自托管开源评论服务器（需 1.17.0+），支持导入 Disqus、WordPress 和 Commento 评论。
填写服务地址（`REMARK_URL`）及非默认的 `SITE`（默认 `remark`）。若服务端设置了 `ALLOWED_HOSTS`，须包含网站域名。

```toml
[params.page.comment]
  enable = true
  type = "remark42"
  [params.page.comment.remark42]
    host = "https://remark42.example.com"
    siteId = "remark"
```

主题在 iframe 中加载 `web/embed.mjs`，访客浏览器会直接连接你的服务器。
`web/embed.mjs` 需 1.17.0+；更早版本或仅提供 `web/embed.js` 的代理/CDN 无法显示评论。
评论按永久链接区分（各语言独立），并实时跟随浅色/深色切换。
`locale` 留空时跟随页面语言（不支持则回退英文）。
地址非有效 http(s) 地址（或含用户名、查询参数、片段）时会警告且不显示评论。
