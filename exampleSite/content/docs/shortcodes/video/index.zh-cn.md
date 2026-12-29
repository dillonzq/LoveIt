---
weight: 408
title: "video"
description: "使用浏览器原生播放器嵌入本地或远程视频文件, 无需额外脚本."
---

{{< version 1.0.0 >}}

`video` shortcode 用来插入一个视频文件, 由浏览器自带的播放器播放, 不需要脚本. 视频平台上的视频请使用 [`bilibili`](/docs/shortcodes/bilibili/), 或 Hugo 的 [`youtube`](/docs/shortcodes/built-in/#youtube) 和 [`vimeo`](/docs/shortcodes/built-in/#vimeo).

`video` shortcode 有以下命名参数:

* **src** *[必需]* (**第一个**位置参数)

    视频的 URL. 支持[本地资源引用](/docs/content/organization/)的完整用法 (`static/` 中的文件需以 `/` 开头, 例如 `/media/demo.mp4`). 使用 H.264 编码的 MP4 文件可以在所有常见浏览器中播放.

    `demo.mp4#t=10,20` 表示从第 10 秒播放到第 20 秒.

* **poster** *[可选]*

    封面图的 URL, 在视频播放前显示, 也可以是本地资源.

* **title** *[可选]*

    视频的名称, 供屏幕阅读器使用, 在无法显示播放器的地方也是链接的文字. 默认值是 **caption**, 没有时是文件名.

* **caption** *[可选]*

    视频下方的说明.

    *支持 Markdown 或 HTML 格式.*

* **width** *[可选]*

    视频的宽度, 单位是像素.

* **height** *[可选]*

    视频的高度, 单位是像素.

请同时设置 **width** 和 **height**, 或使用页面包或 `assets/` 中的位图 **poster** (缺少的值会取自它的尺寸; SVG 无法读取尺寸, 需手动设置宽高), 这样视频加载时页面不会跳动. 视频不会比正文更宽.

一个 `video` 示例:

```markdown
{{</* video src="video-demo.mp4" poster="video-demo.jpg" title="深色模式和搜索" caption="切换到**深色模式**并搜索站内内容" */>}}
```

呈现的输出效果如下:

{{< video src="video-demo.mp4" poster="video-demo.jpg" title="深色模式和搜索" caption="切换到**深色模式**并搜索站内内容" >}}

在文章列表, RSS 和 Markdown 中, 视频显示为指向文件的链接.
