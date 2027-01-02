---
weight: 4
title: "Shortcode"
description: "Hugo 内置的 shortcode，以及 LoveIt 为布局、媒体、图表、代码和文本提供的扩展 shortcode。"
listStyle: none
---

除了 Hugo 内置的 shortcode，LoveIt 还提供了多个扩展 shortcode。

## 基础与内置

* [用法与内置 Shortcode](/docs/shortcodes/built-in/)：使用 Hugo 内置 shortcode（`details`、`figure`、`highlight`、`qr`、媒体嵌入、`ref`）以及在标题中使用 shortcode。

## 布局与组件

* [`admonition`](/docs/shortcodes/admonition/)：插入 13 种样式的提示横幅。
* [`details`](/docs/shortcodes/built-in/#details)：把内容折叠在标题下（Hugo 内置）。
* [`button`](/docs/shortcodes/button/)：插入主要或次要按钮样式的链接。
* [`cards`](/docs/shortcodes/cards/)：以响应式卡片网格展示链接。
* [`tabs`](/docs/shortcodes/tabs/)：用可切换的选项卡展示同一内容的不同版本。
* [`steps`](/docs/shortcodes/steps/)：为块内的标题自动编号以展示步骤流程。

## 媒体与地图

* [`image`](/docs/shortcodes/image/)：嵌入经过处理、支持懒加载、标题和灯箱的图片。
* [`figure`](/docs/shortcodes/built-in/#figure)：插入带标题或链接的图片，参数与 `image` 相同。
* [`video`](/docs/shortcodes/video/)：使用浏览器原生播放器嵌入本地或远程视频文件。
* [`music`](/docs/shortcodes/music/)：播放本地音频文件，或通过 Meting API 播放音乐平台歌曲。
* [`bilibili`](/docs/shortcodes/bilibili/)：嵌入响应式的哔哩哔哩视频播放器。
* [`youtube`](/docs/shortcodes/built-in/#youtube)：嵌入 YouTube 视频（Hugo 内置）。
* [`vimeo`](/docs/shortcodes/built-in/#vimeo)：嵌入 Vimeo 视频（Hugo 内置）。
* [`map`](/docs/shortcodes/map/)：使用 MapLibre GL JS 渲染交互式地图。
* [`qr`](/docs/shortcodes/built-in/#qr)：将文本或链接转换为二维码（Hugo 内置）。

## 图表

* [`mermaid`](/docs/content/mermaid/)：绘制流程图、时序图等 Mermaid 图表。
* [`echarts`](/docs/content/echarts/)：通过 JSON、YAML 或 TOML 配置渲染交互式 ECharts 图表。

## 文本、代码与原始内容

* [`code`](/docs/shortcodes/code/)：把网站中的文件或其中几行显示为代码块。
* [`highlight`](/docs/shortcodes/built-in/#highlight)：用 shortcode 编写代码块（Hugo 内置，由主题渲染）。
* [`gist`](/docs/shortcodes/built-in/#gist)：嵌入 GitHub Gist（Hugo 已移除，现由主题自带）。
* [`link`](/docs/shortcodes/link/)：插入支持附加属性和本地资源引用的链接，也可用于代码块内。
* [`icon`](/docs/shortcodes/icon/)：在文字中插入 Lucide、Simple Icons 或其他图标库的图标。
* [`ruby`](/docs/shortcodes/ruby/)：在文字上方标注读音或注释。
* [`person`](/docs/shortcodes/person/)：以 h-card 微格式插入个人主页链接。
* [`typeit`](/docs/shortcodes/typeit/)：为文字或代码添加打字机动画效果。
* [`style, script, raw`](/docs/shortcodes/style-script-raw/)：插入局部 CSS 样式、页面级 JavaScript 或不经转义的原始 HTML 与 Markdown。
