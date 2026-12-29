---
weight: 205
title: "统计与 Cookie 许可"
description: "配置网站统计服务与 Cookie 许可弹窗。"
---

在 `hugo.toml` 的 `[params.analytics]` 下配置统计服务（Google Analytics、Fathom、Plausible、Yandex Metrica、GoatCounter）。脚本仅在 `production` [运行环境](/docs/getting-started/deployment/#environments)加载，完整选项见[完整配置清单](/docs/configuration/reference/)。

## Cookie 许可 {#cookie-consent}

{{< version 0.4.5 >}}

Cookie 许可默认关闭，统计脚本会立即加载。在 `[params.cookieconsent]` 中设 `enable = true` 启用。

默认模式（`mode = "notice"`）仅提示使用了 Cookies，统计脚本立即加载。
如需先征得同意，再设 `mode = "opt-in"`。读者点击“允许”前，不会运行 `[params.analytics]` 下的脚本：

```toml
[params.cookieconsent]
  enable = true
  mode = "opt-in"
  [params.cookieconsent.content]
    # 自定义文案须为问句；默认文案会列出服务名，如“本网站可以使用 Google Analytics 统计访问量吗？...”
    message = ""
    # 文案后的链接，设置 href 后显示
    href = "/privacy/"
```

* 弹窗仅在 `production` 环境且加载统计脚本的页面显示。“拒绝”与“允许”按钮样式一致，弹窗列出各服务的 Cookies、保存时长和隐私政策。
* 读者同意前，统计脚本放在不执行的 `<template>` 元素内。
* Google Analytics 以 [Consent Mode v2](https://developers.google.com/tag-platform/security/guides/consent) 启动，仅用于统计。广告存储、广告用户数据和广告个性化保持拒绝。
* 页脚的“Cookie 设置”或任意指向 `#cookie-settings` 的链接可再次打开弹窗。关闭主题页脚（`params.footer.enable = false`）时须自行添加此类链接，否则构建警告。
* 点击“拒绝”会清除统计 Cookies；若脚本已运行，页面将重新加载。选择会同步到所有打开的标签页。
* 选择保存在浏览器 `localStorage` 中，`expires` 天后重新询问。新增统计服务后，也会再次询问已同意的读者。

请在隐私页说明服务收集的数据及其去向，主题无法获知。
弹窗不涵盖评论、嵌入视频、地图和自定义脚本。
