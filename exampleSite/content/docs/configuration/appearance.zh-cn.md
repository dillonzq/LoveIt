---
weight: 202
title: "外观"
description: "设置网站图标、网页应用清单配色和首页社交链接。"
---

设置网站图标和首页社交链接。如需修改颜色、字体、头像尺寸或页面宽度，见[样式](/docs/customization/styles/)。

## 网站图标与清单 {#favicons}

建议将以下图标放入 `/static` 目录：

* apple-touch-icon.png (180x180)
* favicon-32x32.png (32x32)
* favicon-16x16.png (16x16)
* android-chrome-192x192.png (192x192)
* android-chrome-512x512.png (512x512)

可用 [https://realfavicongenerator.net/](https://realfavicongenerator.net/) 生成这些文件。

主题从网站根目录引用 `site.webmanifest`，修改它可设置已安装网页应用的主题色和背景色。
`theme-color` meta 标签取自 `[params.app]` 中的 `themeColor`（深色主题下为 `themeColorDark`）。

{{< version 0.4.3 changed >}} 主题不再引用 `safari-pinned-tab.svg`、`mstile-150x150.png` 和 `browserconfig.xml`，无需保留。

## 社交链接 {#social-links}

{{< version 0.2.0 >}}

在 `[params.social]` 中配置首页社交链接。Bluesky 有默认地址前缀，填账号即可。
Mastodon 实例各异，需填完整主页地址。

```toml
[params.social]
  Bluesky = "example.bsky.social"
  Mastodon = "https://mastodon.social/@example"
```

上述 Bluesky 项会指向 `https://bsky.app/profile/example.bsky.social`。
如需自定义提示文字等属性，可将 `Mastodon` 一行改为表配置：

```toml
[params.social.Mastodon]
  id = "@example"
  prefix = "https://mastodon.social/"
  title = "Mastodon"
```

{{< version 1.0.0 >}} 设置 `icon` 可更换图标，也可添加主题没有的链接。可填 Font Awesome 类名，也可使用[其他图标库](/docs/shortcodes/icon/#other-libraries)：

```toml
[params.social.Kofi]
  id = "example"
  prefix = "https://ko-fi.com/"
  title = "Ko-fi"
  icon = "simple-icons:kofi"
```

{{< version 0.4.5 >}} 在 `params.home.profile.social` 中列出名称，可控制显示的链接和顺序。
未列出或未在 `[params.social]` 中填写账号的链接不会显示。

```toml
[params.home.profile]
  social = ["Mastodon", "Bluesky"]
```

设为 `social = true` 时显示全部已配置链接，按各自的 `weight` 从小到大排序。

默认设置见主题的 `assets/data/social.yml`。文章底部的[分享按钮](/docs/troubleshooting/#sharing-and-files)需单独配置。
