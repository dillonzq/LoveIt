---
weight: 205
title: "统计与 Cookie 许可"
description: "配置网站统计服务与 Cookie 许可弹窗."
---

网站统计服务 (Google Analytics, Fathom, Plausible, Yandex Metrica 和 GoatCounter) 在 `hugo.toml` 的 `[params.analytics]` 下配置. 统计脚本仅在 `production` [运行环境](/docs/getting-started/deployment/#environments)中生效, 完整配置项见 [完整配置清单](/docs/configuration/reference/).

## Cookie 许可 {#cookie-consent}

{{< version 0.4.5 >}}

默认情况下 (`mode = "notice"`), 小弹窗只提示读者网站使用 Cookies, 统计脚本会立即加载.
使用 `mode = "opt-in"` 时, 在读者点击 "允许" 之前, `[params.analytics]` 下的统计脚本都不会运行:

```toml
[params.cookieconsent]
  enable = true
  mode = "opt-in"
  [params.cookieconsent.content]
    # 自定义文本也应写成问题: 默认文本会列出服务名称, 例如 "本网站可以使用 Google Analytics 统计访问量吗? ..."
    message = ""
    # 文本后的链接, 设置 href 后显示
    href = "/privacy/"
```

* 弹窗只在加载统计脚本的页面 (production 环境) 显示. "拒绝" 和 "允许" 按钮外观相同, 弹窗还会列出每个服务的 Cookies, 保存时长和隐私政策.
* 在此之前, 统计脚本放在浏览器不会执行的 `<template>` 中.
* Google Analytics 以 [Consent Mode v2](https://developers.google.com/tag-platform/security/guides/consent) 启动, 只用于统计: 广告存储, 广告用户数据和广告个性化保持拒绝.
* 页脚的 "Cookie 设置" 链接以及其他指向 `#cookie-settings` 的链接会再次打开弹窗, 供读者更改选择. 不使用主题的页脚 (`params.footer.enable = false`) 时, 请在页面中添加这样的链接: 构建时会给出警告.
* "拒绝" 会删除统计 Cookies, 如果脚本已经在运行, 页面会重新加载. 选择对所有打开的标签页生效.
* 选择保存在浏览器的 `localStorage` 中. `expires` 天后, 弹窗会再次询问. 你添加了其他统计服务时, 弹窗也会再次询问之前已允许的读者.

请在隐私页面中说明这些服务收集的数据以及数据的去向: 主题无法知道这些.
弹窗不涉及评论, 嵌入的视频, 地图和你自己的脚本.
