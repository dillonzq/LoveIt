---
weight: 202
title: "外观"
description: "设置网站图标, 网页应用清单配色和首页社交链接."
---

设置网站图标, 以及首页的社交链接. 要修改颜色, 字体, 头像尺寸或页面宽度, 请参见 [样式](/docs/customization/styles/).

## 网站图标, 网站清单 {#favicons}

强烈建议你把:

* apple-touch-icon.png (180x180)
* favicon-32x32.png (32x32)
* favicon-16x16.png (16x16)
* android-chrome-192x192.png (192x192)
* android-chrome-512x512.png (512x512)

放在 `/static` 目录. 利用 [https://realfavicongenerator.net/](https://realfavicongenerator.net/) 可以很容易地生成这些文件.

主题会从站点根目录引用 `site.webmanifest`, 可以自定义它来设置网页应用安装后的主题色和背景色.
`theme-color` meta 标签来自 `[params.app]` 中的 `themeColor` (深色主题下为 `themeColorDark`).

{{< version 0.4.3 changed >}} 主题不再引用 `safari-pinned-tab.svg`, `mstile-150x150.png` 和 `browserconfig.xml`, 因此不需要它们.

## 社交链接 {#social-links}

{{< version 0.2.0 >}}

首页的社交链接由 `[params.social]` 配置。Bluesky 有默认的个人主页地址前缀，只需填写账号。
Mastodon 账号分布在不同实例上，请填写完整的个人主页地址。

```toml
[params.social]
  Bluesky = "example.bsky.social"
  Mastodon = "https://mastodon.social/@example"
```

上面的 Bluesky 链接指向 `https://bsky.app/profile/example.bsky.social`。
要自定义提示文字等内容，可将上面的 `Mastodon` 一行替换为以下配置：

```toml
[params.social.Mastodon]
  id = "@example"
  prefix = "https://mastodon.social/"
  title = "Mastodon"
```

{{< version 0.4.5 >}} 要选择显示哪些链接及其顺序，在 `params.home.profile.social` 中列出名称。
没有列出的链接，以及没有在 `[params.social]` 中填写账号的链接，都不会显示。

```toml
[params.home.profile]
  social = ["Mastodon", "Bluesky"]
```

`social = true` 时显示所有链接，按各项配置中的 `weight` 从小到大排列。

默认设置见主题的 `assets/data/social.yml`。文章底部的[分享按钮](/docs/troubleshooting/#sharing-and-files)需要单独配置。
