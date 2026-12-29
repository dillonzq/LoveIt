---
weight: 604
title: "弃用的配置"
description: "查看已弃用和已移除的主题配置项及对应的替换方式."
---

{{< version 0.4.2 >}}

当网站配置使用了弃用的配置项时, `hugo` 每次构建会打印一次如下警告.
弃用的配置项会在下一个次版本 (1.x.0) 中移除.
除非使用 `--panicOnWarning` 构建, 否则构建不会失败.
迁移期间如需让这类构建通过, 可将警告中的 ID 加入 `ignoreLogs`.

```plain
WARN  LoveIt: "params.old.option" 已于 vX.Y.Z 弃用, 将在 vX.Y.Z 移除. ...
You can suppress this warning by adding the following to your site configuration:
ignoreLogs = ['loveit-deprecated-params-old-option']
```

配置项的值不是 `false` 或空字符串时才算使用, 因此从主题配置中复制的 `false` 默认值不会产生警告.

目前没有弃用的配置项, 只有 [自定义样式的 Sass 文件](/docs/upgrade/sass-to-css/) 和 [`style` shortcode](/docs/shortcodes/style-script-raw/#style) 中的 Sass 语法已弃用. {{< version 1.0.0 deleted >}} 下表中的配置项已移除, 不再有效, 也不再产生警告.
从 0.4.X 升级之前, 请先用仍会对它们发出警告的 0.4.5 构建网站, 或者在配置和前置参数中查找它们.

| 配置项 | 弃用于 | 移除于 | 处理方式 |
|:-------|:------:|:------:|:---------|
| `params.compatibility.polyfill` | 0.4.2 | 1.0.0 | 删除该配置. 它已不起作用: 主题不再加载 Polyfill 服务, 主题支持的浏览器也不需要它. |
| `params.compatibility.objectFit` | 0.4.2 | 1.0.0 | 删除该配置. 它已不起作用: 主题不再加载 object-fit-images, 主题支持的浏览器原生支持 `object-fit`. |
| `params.cdn.autocompleteJS` | 0.4.2 | 1.0.0 | 删除该配置. 搜索不再使用 autocomplete.js. |
| `params.page.comment.<name>.enable` (任一评论系统) | 0.4.3 | 1.0.0 | 改为设置 `params.page.comment.type = "<name>"` 并删除该配置; 前置参数中的 `comment.<name>.enable: true` 改为 `comment.type: <name>`, 删除 `comment.<name>.enable: false` (页面不需要评论时设置 `comment: false`, 要显示其他评论系统时设置 `comment.type`). 每个页面只显示一个评论系统 (见 [每个页面一个评论系统](/docs/configuration/comments/#one-system)). Valine, Facebook 评论和 Commento 已移除, 请将其 `enable` 改为用 `type` 设置其他评论系统 (见 [关于评论系统](/docs/configuration/comments/#choose)). |
| `params.page.comment.waline.comment` | 0.4.4 | 1.0.0 | 删除该配置, 包括前置参数中的. 它已不起作用: 文章元信息不再显示 Waline 的评论数, 因为显示它需要在每次访问时加载 Waline. 评论区仍会显示评论数. |
| `[params.page.share]` 表 (`enable` 和每个按钮的开关), 包括前置参数中的 `share` | 0.4.5 | 1.0.0 | 改为要按顺序显示的按钮列表: 在 `[params.page]` 中设置 `share = ["X", "Weibo"]`, 不显示按钮时设置 `share = []`. 在前置参数中使用 `share: [X, Weibo]` 这样的列表, 将 `share.enable: true` 改为 `share: true`, 将 `share.enable: false` 改为 `share: false`. |
| `params.page.twemoji` | 0.4.5 | 1.0.0 | 删除该配置, 包括前置参数中的 (0.4.5 不会对前置参数中的发出警告). 主题不再包含 Twemoji, emoji 使用读者系统的字体显示. Windows 没有国旗 emoji, 大多数浏览器会显示国家代码的字母. |
| `params.page.lightgallery`, 前置参数中的 `lightgallery` | 0.4.5 | 1.0.0 | 改名为 `lightbox`. 图片改用 PhotoSwipe 打开, 不再使用 lightGallery, 也不再有缩略图条和下载按钮. 在你自己的模板中, 请将类名 `lightgallery` 改为 `lightbox-link`, 将 `contentAssets` 标记 `lightgallery` 改为 `lightbox`, 并去掉 `data-sub-html`, 将每个链接单独放在一个 `<figure>` 中, 标题写在其中的 `<figcaption>` 里. |
| `params.cookieconsent.palette`, `position`, `theme`, `type` | 0.4.5 | 1.0.0 | 删除该配置. 它已不起作用: 主题改用自带的弹窗, 使用主题的颜色, 不再使用 Cookie Consent 库. 可以在 `assets/css/custom.css` 中通过类名 `consent` 设置样式. `type = "opt-in"` 请改为 `mode = "opt-in"`, 参见 [Cookie 许可](/docs/configuration/analytics-and-consent/#cookie-consent). |
| `params.search.type = "lunr"` | 0.4.3 | 1.0.0 | 将其改为 `"fuse"`: Lunr.js 已移除, Fuse.js 搜索同一个 `index.json`. 继承的类型是默认的 Fuse.js 时也可以直接删除; 否则语言级配置删除后会改用网站级的 `type`. 也可以改用 `"algolia"` 或 `"pagefind"`. |
| `params.social.Skype`, `params.social.Vine` | 0.4.3 | 1.0.0 | 删除该配置: 这两个服务都已停止, 保留它会显示一个没有图标的链接. |
| `params.app.iconColor` | 0.4.3 | 1.0.0 | 删除该配置以及 `static/` 中的 `safari-pinned-tab.svg`. 它已不起作用: 主题不再添加 `mask-icon` 链接, 因为 Safari 的固定标签页会显示网站图标. |
| `params.app.tileColor` | 0.4.3 | 1.0.0 | 删除该配置以及 `static/` 中的 `browserconfig.xml` 和 `mstile-*.png`. 它已不起作用: 主题不再添加 `msapplication-TileColor` meta 标签, 因为只有 Internet Explorer 和旧版 Edge 会读取它来显示 Windows 磁贴. |
| `params.page.authorLink`, 前置参数中的 `authorLink` | 0.4.3 | 1.0.0 | 改为在 `params.authors` 中添加该作者及其 `link`, 例如 `params.authors.alice.link`, 并在前置参数中设置 `author: alice`. 该 `link` 相对于 `baseURL` 而不是页面解析: 相对于页面的 `authorLink` (例如 `profile/`) 请改写为相对于网站根目录且不以斜杠开头的路径 (例如 `posts/example/profile/`), 以保留 `baseURL` 的路径, 或者 URL. |
| `params.page.authorAvatar`, 前置参数中的 `authorAvatar` | 0.4.3 | 1.0.0 | 改为在 `params.authors` 中添加该作者及其 `avatar`, 例如 `params.authors.alice.avatar`, 并在前置参数中设置 `author: alice`. 该 `avatar` 不会在页面资源中查找: 请将页面包中的头像移到 `assets/` 或 `static/` 下并写其路径, 或者使用 URL. |
