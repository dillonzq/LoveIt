---
weight: 408
title: "video"
description: "使用浏览器原生播放器嵌入本地或远程视频文件，无需额外脚本。"
---

{{< version 1.0.0 >}}

`video` shortcode 使用浏览器原生播放器嵌入视频文件，无需加载脚本。嵌入平台视频请改用 [`bilibili`](/docs/shortcodes/bilibili/) 或 Hugo 内置的 [`youtube`](/docs/shortcodes/built-in/#youtube)、[`vimeo`](/docs/shortcodes/built-in/#vimeo)。

`video` shortcode 支持以下命名参数：

* **src** *[必需]*（**第一个**位置参数）

    视频 URL，完整支持[本地资源引用](/docs/content/organization/)（`static/` 中的文件需以 `/` 开头，例如 `/media/demo.mp4`）。H.264 编码的 MP4 文件兼容所有常见浏览器。

    支持时间片段，例如 `demo.mp4#t=10,20` 表示从第 10 秒播放到第 20 秒。

* **poster** *[可选]*

    播放前显示的封面图 URL 或本地资源。

* **title** *[可选]*

    供屏幕阅读器朗读的视频名称，也是无法显示播放器时的回退链接文字。默认为 **caption**，未设置时取文件名。

* **caption** *[可选]*

    视频下方的说明文字。

    *支持 Markdown 和 HTML。*

* **width** *[可选]*

    视频宽度（像素）。

* **height** *[可选]*

    视频高度（像素）。

为避免加载时页面跳动，请同时设置 **width** 和 **height**，或提供页面包或 `assets/` 中的位图 **poster**（自动取其尺寸补齐缺失值；SVG 无法读取尺寸，需手动设置宽高）。视频宽度不会超过正文宽度。

一个 `video` 示例：

```markdown
{{</* video src="video-demo.mp4" poster="video-demo.jpg" title="深色模式和搜索" caption="切换到**深色模式**并搜索站内内容" */>}}
```

呈现的输出效果如下：

{{< video src="video-demo.mp4" poster="video-demo.jpg" title="深色模式和搜索" caption="切换到**深色模式**并搜索站内内容" >}}

在文章列表、RSS 和 Markdown 中，视频显示为指向文件的链接。
