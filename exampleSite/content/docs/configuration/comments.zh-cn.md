---
weight: 204
title: "评论"
description: "在 params.page.comment 中启用并选择页面的评论系统."
---

评论系统在 `hugo.toml` 的 `[params.page.comment]` 下配置, 仅在 `production` [运行环境](/docs/getting-started/deployment/#environments)中加载. 各评论系统的完整选项见 [完整配置清单](/docs/configuration/reference/).

## 每个页面一个评论系统 {#one-system}

{{< version 0.4.3 changed >}}

每个页面只显示一个评论系统: `type` 指定的那个, 使用它自己部分中的配置.
其他评论系统的部分可以留在配置中, 它们不会被使用.
页面可以在前置参数中用 `comment.type` 选择其他评论系统,
`comment: false` (或 `comment` 下的 `enable: false`) 隐藏页面的评论.
`comment: true` 即使在网站配置中 `enable = false` 时也会在页面上显示评论.

```toml
[params.page.comment]
  enable = true
  type = "giscus"
  [params.page.comment.giscus]
    repo = "owner/repo"
    # ...
```

{{< version 0.4.4 changed >}} 评论系统在读者接近评论区时才加载, 因此提前离开的访问不会下载它.
打开指向某条评论的链接, 或者从 Gitalk, giscus 或 utterances 登录后返回时, 会立即加载.
如果你自己的脚本使用评论系统的库, 例如 `twikoo` 或 `Waline`, 需要自行加载它.

{{< version 1.0.0 deleted >}} 此前每个评论系统各自的 `enable` [不再有效](/docs/upgrade/deprecated-options/): 请改为设置 `type`.

## 关于评论系统 {#choose}

新网站推荐使用 [giscus](https://giscus.app/zh-CN).
它把评论存储在 GitHub Discussions 中, 网站中不需要放置任何密钥.
以下内容核实于 2026 年 11 月 26 日.

**Gitalk**: 主题内置的是 Gitalk 1.8.0, 它通过 GitHub OAuth App 让访客登录.
你配置的 `clientSecret` 会写入每个启用 Gitalk 评论的页面,
任何人都可以在页面源代码中看到它.
访客登录时, Gitalk 1.x 还会通过第三方运营的 CORS 代理 (`cors-anywhere.azm.workers.dev`)
把登录 code 和这个密钥发送给 GitHub,
而主题没有提供修改该代理的选项.
[Gitalk 仓库](https://github.com/gitalk/gitalk) 现已将 1.x 版本标记为停止维护 (end-of-life).
如果继续使用 Gitalk, 请使用一个仅用于这些评论的 OAuth App.

**Commento**: {{< version 0.4.3 changed >}} 主题不再包含 Commento, `type = "commento"` 不显示评论, 构建时会输出警告.
主题此前从 commento.io 加载它的脚本, 而该网站已不再提供服务.
Commento 的一个仍在维护的分支 [Comentario](https://comentario.app/) ([见下文](#comentario))
和 [Remark42](https://remark42.com/) ([见下文](#remark42)) 可以导入 Commento 的评论.

**Valine**: {{< version 0.4.3 changed >}} 主题不再包含 Valine, `type = "valine"` 不显示评论, 构建时会输出警告.
Valine 把评论存储在 [LeanCloud](https://docs.leancloud.cn/) 应用中,
而 LeanCloud [将于 2027 年 1 月 12 日关闭所有对外服务](https://docs.leancloud.cn/sdk/announcements/sunset-announcement/),
并表示此后会永久销毁留存的用户数据或对其进行匿名化处理.
请在此日期之前导出你的评论并迁移到其他评论系统:
[Twikoo](https://twikoo.js.org/) 和 [Waline](https://waline.js.org/migration/valine.html) 可以导入 Valine 的评论.

**Facebook 评论**: {{< version 0.4.3 changed >}} 主题不再包含 Facebook 评论, `type = "facebook"` 不显示评论, 构建时会输出警告.
Meta 已于 2026 年 2 月 10 日[停用评论插件](https://developers.facebook.com/docs/plugins/comments/),
此后它在其他网站上不再显示任何内容, Meta 也没有提供替代品.
请改用其他评论系统.

## Twikoo 评论 {#twikoo}

{{< version 0.4.3 >}}

[Twikoo](https://twikoo.js.org/) 需要你自己部署的 Twikoo 服务端
(见 [Twikoo 文档](https://twikoo.js.org/backend.html)).
将 `envId` 设置为服务端的地址, 若服务端部署在腾讯云云开发上, 则设置为环境的 ID:

```toml
[params.page.comment]
  enable = true
  type = "twikoo"
  [params.page.comment.twikoo]
    envId = "https://twikoo.example.com"
    pageview = true
```

主题内置了 Twikoo 客户端, 使用 `assets/lib/twikoo/` 中的内置文件, 或从 `params.cdn.data` 配置的 CDN 加载它.
`envId` 不是 `http://` 或 `https://` 链接时, 主题会加载包含腾讯云云开发 SDK 的较大版本.
Twikoo 有页面语言的翻译 (英语, 简体中文, 繁体中文, 日语, 韩语, 越南语或印度尼西亚语) 时,
客户端使用页面的语言, 否则使用英语.
设置 `lang` 可以选择其他翻译, 例如 `zh-HK` 或 `uz-UZ`.
由站点提供的客户端从 `lib/twikoo/locales/` 导入英语和简体中文以外的翻译, 主题会一并部署这些文件.

设置 `pageview = true` 可以在文章末尾显示文章的浏览量.
浏览量由 Twikoo 服务端按页面路径统计, 显示的数字不含本次浏览.
{{< version 0.4.4 changed >}} 读者接近评论区, 评论加载时才计数, 不再在打开页面时计数.
在 `localhost` 上既不统计也不显示浏览量, 请在部署后的站点上查看.
另见[运行环境](/docs/getting-started/deployment/#environments)和[浏览量与 GA4 排查](/docs/troubleshooting/#views-and-analytics)。

## Mastodon 评论 {#mastodon}

{{< version 0.4.2 >}}

设置 `type = "mastodon"` 后, 页面的评论就是 [Mastodon](https://joinmastodon.org/)
或其他支持 Mastodon API 的联邦宇宙服务器上一条帖子的公开回复.
先发布一条介绍该页面的帖子, 再在页面的前置参数中设置它的链接:

```yaml
comment:
  enable: true
  type: mastodon
  mastodon:
    url: https://mastodon.social/@user/113456789012345678
```

访客用自己的联邦宇宙账号回复这条帖子来发表评论, 页面上没有评论框.
评论区进入视野时, 访客的浏览器会从链接所在的服务器读取这条帖子和它的回复
(`/api/v1/statuses/:id` 和 `/api/v1/statuses/:id/context`),
因此该服务器能看到访客的 IP 地址.
只显示该服务器已知的公开和不公开列出的回复,
需要登录才能访问 API 的服务器无法使用.
回复内容经过 [DOMPurify](https://github.com/cure53/DOMPurify) 过滤,
主题使用 `assets/lib/dompurify/` 中的内置文件, 或从 `params.cdn.data` 配置的 CDN 加载它.
设置了 `params.fingerprint` 时, 指向内置版本的 CDN 链接 (`dompurify@<版本>/dist/purify.min.js`, 与主题的 CDN 数据文件相同) 会通过 SRI 与内置文件比对校验.

## Comentario 评论 {#comentario}

{{< version 0.4.3 >}}

[Comentario](https://comentario.app/) 是一个需要你自行部署的开源评论服务器,
可以导入 Commento, Disqus 和 WordPress 的评论.
先在 Comentario 管理界面中登记你的网站域名, 再设置服务器的地址:

```toml
[params.page.comment]
  enable = true
  type = "comentario"
  [params.page.comment.comentario]
    url = "https://comments.example.com"
```

主题从这个地址加载 `comentario.js`, 并在 `<comentario-comments>` 元素中显示评论,
因此每位访客的浏览器都会连接你的 Comentario 服务器.
Comentario 按页面 URL 的路径保存评论, 因此同一页面的不同语言版本各有各的评论.
元素的 `theme` 属性跟随网站的主题.
Comentario 3.18.0 及以上版本会在切换主题时立即重绘评论, 更早版本的服务器需要刷新页面后才显示新的主题.
`lang` 为空时, Comentario 使用页面的语言, 不支持该语言时使用英语.
地址不是服务器的 http(s) 地址 (或带有用户名, 查询参数或片段) 时, 构建时会输出警告, 页面不显示评论.

## Remark42 评论 {#remark42}

{{< version 0.4.3 >}}

[Remark42](https://remark42.com/) 是一个需要你自行部署的开源评论服务器 (1.17.0 及以上版本),
可以导入 Disqus, WordPress 和 Commento 的评论.
设置服务器的地址 (即其 `REMARK_URL`), 以及其 `SITE` (不是默认的 `remark` 时).
服务器设置了 `ALLOWED_HOSTS` 时, 其中须包含你网站的域名.

```toml
[params.page.comment]
  enable = true
  type = "remark42"
  [params.page.comment.remark42]
    host = "https://remark42.example.com"
    siteId = "remark"
```

主题从这个地址加载 `web/embed.mjs`, 它在 iframe 中显示评论,
因此每位访客的浏览器都会连接你的 Remark42 服务器.
Remark42 从 1.17.0 起提供 `web/embed.mjs`; 更早版本的服务器, 或只提供 `web/embed.js` 的代理或 CDN, 不会显示评论.
Remark42 按页面的永久链接保存评论, 因此同一页面的不同语言版本各有各的评论.
评论跟随网站的主题, 切换主题时也会立即切换.
`locale` 为空时, Remark42 使用页面的语言, 不支持该语言时使用英语.
地址不是服务器的 http(s) 地址 (或带有用户名, 查询参数或片段) 时, 构建时会输出警告, 页面不显示评论.
