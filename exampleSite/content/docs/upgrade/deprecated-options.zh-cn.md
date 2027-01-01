---
weight: 604
title: "弃用的配置"
description: "查看已弃用和已移除的主题配置项及对应的替换方式。"
---

{{< version 0.4.2 >}}

当网站配置使用了已弃用的配置项时，`hugo` 每次构建会输出一次如下警告。
弃用的配置项将在下一个次版本（1.x.0）移除。
除非使用 `--panicOnWarning`，否则不会导致构建失败。
迁移期间如需忽略警告，可将警告中的 ID 加入 `ignoreLogs`。

```plain
WARN  LoveIt: "params.old.option" 已于 vX.Y.Z 弃用, 将在 vX.Y.Z 移除. ...
You can suppress this warning by adding the following to your site configuration:
ignoreLogs = ['loveit-deprecated-params-old-option']
```

只有当配置项的值不是 `false` 或空字符串时才视为已使用，因此从主题配置复制的 `false` 默认值不会触发警告。

{{< version 1.0.0 >}} 以下内容已弃用，目前仍可使用：

* `params.page.mapbox` 和 `mapbox` shortcode：改用 [`map`](/docs/shortcodes/map/#mapbox)。网站没有地图，但配置中有 `[params.page.mapbox]` 时，直接删除这一段。
* `params.page.fontawesomeCSS` 和同名前置参数：没有 Font Awesome 图标时直接删除，否则[换成新图标或自行加载](/docs/upgrade/from-0-4/#fontawesome)。
* 媒体类型为 `text/plain` 的 `[outputFormats.MarkDown]`：将它和 `[mediaTypes."text/plain"]` 一起删除，见[说明](/docs/upgrade/from-0-4/#markdown-output)。
* [自定义样式的 Sass 文件](/docs/upgrade/from-0-4/#sass-to-css)和 [`style` shortcode](/docs/shortcodes/style-script-raw/#style) 中的 Sass 语法。

{{< version 1.0.0 deleted >}} 下表中的配置项已移除，不再生效也不再警告。
从 0.4.X 升级前，可先用 0.4.5 构建以查看警告，或在网站配置和前置参数中直接排查。
`ruby`、`fraction` 和 `fontawesome` 见[替换已移除的 Markdown 语法](/docs/upgrade/from-0-4/#markdown-syntax)。

| 配置项 | 弃用于 | 移除于 | 处理方式 |
|:-------|:------:|:------:|:---------|
| `params.compatibility.polyfill` | 0.4.2 | 1.0.0 | 删除。不再加载 Polyfill 服务，主题支持的浏览器无需它。|
| `params.compatibility.objectFit` | 0.4.2 | 1.0.0 | 删除。不再加载 object-fit-images，支持的浏览器原生支持 `object-fit`。|
| `params.cdn.autocompleteJS` | 0.4.2 | 1.0.0 | 删除。搜索不再使用 autocomplete.js。|
| `params.page.comment.<name>.enable`（任一评论系统） | 0.4.3 | 1.0.0 | 改设 `params.page.comment.type = "<name>"` 并删除旧项。前置参数中将 `comment.<name>.enable: true` 改为 `comment.type: <name>`，删除 `comment.<name>.enable: false`（禁用评论设 `comment: false`，切换系统设 `comment.type`）。每页仅显示一个评论系统（见[每页一个评论系统](/docs/configuration/comments/#one-system)）。Valine、Facebook 评论和 Commento 已移除，改用 `type` 指定其他系统（见[关于评论系统](/docs/configuration/comments/#choose)）。|
| `params.page.comment.waline.comment` | 0.4.4 | 1.0.0 | 从网站配置和前置参数中删除。文章元信息不再显示 Waline 评论数（避免每次访问都加载 Waline），评论区仍正常显示。|
| `[params.page.share]` 表（`enable` 与各按钮开关），含前置参数 `share` | 0.4.5 | 1.0.0 | 改为按顺序排列的按钮列表：在 `[params.page]` 中设 `share = ["X", "Weibo"]`，隐藏按钮设 `share = []`。前置参数用 `share: [X, Weibo]`，`share.enable: true` 改为 `share: true`，`share.enable: false` 改为 `share: false`。|
| `params.page.twemoji` | 0.4.5 | 1.0.0 | 从网站配置和前置参数中删除（0.4.5 不会对前置参数发出警告）。主题已移除 Twemoji，emoji 使用系统字体显示。Windows 缺少国旗 emoji，多数浏览器会显示国家代码字母。|
| `params.page.lightgallery`、前置参数 `lightgallery` | 0.4.5 | 1.0.0 | 改名为 `lightbox`。图片改用 PhotoSwipe 打开，不再提供缩略图条和下载按钮。自定义模板中将类名 `lightgallery` 改为 `lightbox-link`，`contentAssets` 标记 `lightgallery` 改为 `lightbox`，去掉 `data-sub-html`，将每个链接单独放在一个 `<figure>` 中，标题写在其中的 `<figcaption>` 里。|
| `params.cookieconsent.palette`、`position`、`theme`、`type` | 0.4.5 | 1.0.0 | 删除。主题已改用内置弹窗并沿用主题配色，不再依赖 Cookie Consent 库。如需调整样式，在 `assets/css/custom.css` 中使用类名 `consent`。`type = "opt-in"` 改为 `mode = "opt-in"`，参见[Cookie 许可](/docs/configuration/analytics-and-consent/#cookie-consent)。|
| `params.search.type = "lunr"` | 0.4.3 | 1.0.0 | 改为 `"fuse"`（Lunr.js 已移除，Fuse.js 共用同一份 `index.json`），或改用 `"algolia"`、`"pagefind"`。若继承的默认类型已是 Fuse.js 也可直接删除；否则删除语言级配置会回退到网站级 `type`。|
| `params.social.Skype`、`params.social.Vine` | 0.4.3 | 1.0.0 | 删除。两项服务已关闭，保留只会显示无图标的链接。|
| `params.app.iconColor` | 0.4.3 | 1.0.0 | 删除该项及 `static/` 中的 `safari-pinned-tab.svg`。主题不再输出 `mask-icon`，Safari 固定标签页直接使用网站图标。|
| `params.app.tileColor` | 0.4.3 | 1.0.0 | 删除该项及 `static/` 中的 `browserconfig.xml` 和 `mstile-*.png`。主题不再输出 `msapplication-TileColor` meta 标签（仅 IE 和旧版 Edge 用于 Windows 磁贴）。|
| `params.page.authorLink`、前置参数 `authorLink` | 0.4.3 | 1.0.0 | 在 `params.authors` 中配置作者及 `link`（如 `params.authors.alice.link`），在前置参数设 `author: alice`。该 `link` 相对 `baseURL` 而非当前页面解析：原相对页面的 `authorLink`（如 `profile/`）需改为不带前导斜杠的站根相对路径（如 `posts/example/profile/`）以保留 `baseURL` 路径，或直接使用完整 URL。|
| `params.page.authorAvatar`、前置参数 `authorAvatar` | 0.4.3 | 1.0.0 | 在 `params.authors` 中配置作者及 `avatar`（如 `params.authors.alice.avatar`），在前置参数设 `author: alice`。该 `avatar` 不查找页面资源：需将页面包中的头像移至 `assets/` 或 `static/` 并填写路径，或使用 URL。|
