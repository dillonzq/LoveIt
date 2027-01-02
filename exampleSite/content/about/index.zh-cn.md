---
title: "关于 LoveIt"
date: 2019-08-02T11:04:49+08:00
draft: false
description: "写下所想，读到所爱。LoveIt 是一个简洁、优雅且高效的 Hugo 主题。"

lightbox: true

math:
  enable: true
---

{{< style `
text-align: center;
a img { height: 1.25rem; vertical-align: middle; }
img[src*="loveit-animated"] {
  [theme=dark] & { content: url("../images/loveit-animated.svg#dark"); }
  /* Without scripts, the page has no theme attribute and follows the system. */
  @media screen and (prefers-color-scheme: dark) {
    body:not([theme]) & { content: url("../images/loveit-animated.svg#dark"); }
  }
}
` >}}
{{< image src="/images/loveit-animated.svg" alt="LoveIt 主题 | Hugo" width="560" height="174" linked=false >}}

**写下所想，读到所爱。**<br>
一个简洁、优雅且高效的 [Hugo](https://gohugo.io/) 主题

[![Release](https://img.shields.io/github/v/release/dillonzq/LoveIt?style=flat&logo=github&logoColor=white&labelColor=334155&label=Release&color=2563eb)](https://github.com/dillonzq/LoveIt/releases)
[![Hugo](https://img.shields.io/badge/Hugo-0.163.0%2B-db2777?style=flat&logo=hugo&logoColor=white&labelColor=334155)](https://gohugo.io/)
[![License](https://img.shields.io/github/license/dillonzq/LoveIt?style=flat&logo=opensourceinitiative&logoColor=white&labelColor=334155&label=License&color=7c3aed)](https://github.com/dillonzq/LoveIt/blob/master/LICENSE)
[![CI](https://img.shields.io/github/actions/workflow/status/dillonzq/LoveIt/ci.yml?style=flat&logo=githubactions&logoColor=white&labelColor=334155&label=CI&branch=master&event=push)](https://github.com/dillonzq/LoveIt/actions/workflows/ci.yml)
[![Nightly](https://img.shields.io/github/actions/workflow/status/dillonzq/LoveIt/nightly.yml?style=flat&logo=githubactions&logoColor=white&labelColor=334155&label=Nightly&branch=master&event=schedule)](https://github.com/dillonzq/LoveIt/actions/workflows/nightly.yml)
[![Netlify](https://img.shields.io/netlify/e60303f2-862c-4342-bf59-7c9adb10812e?style=flat&logo=netlify&logoColor=white&labelColor=334155&label=Netlify)](https://app.netlify.com/sites/hugo-loveit/deploys)
[![首页 Lighthouse 性能评分（移动端、桌面端）](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fmetrics.hugoloveit.com%2Flighthouse%2Fsummary.json&query=%24%5B%27lighthouse%27%2C%27lighthouseDesktop%27%5D%5B0%5D.scores.performance&style=flat&logo=lighthouse&logoColor=white&labelColor=334155&label=Lighthouse&color=16a34a)](https://metrics.hugoloveit.com/zh-cn/)

[GitHub](https://github.com/dillonzq/LoveIt) · [亮点](#为什么选择-loveit) · **[快速开始](/docs/getting-started/installation/)** · [文档](/docs/)
{{< /style >}}

![LoveIt 在桌面和手机上的显示效果](/images/Apple-Devices-Preview.png "LoveIt 主题预览")

## 为什么选择 LoveIt

* {{< icon "lucide:package-open" >}} **开箱即用**。支持多语言建站、文章归档、站内搜索、社交分享和多种评论系统。
* {{< icon "lucide:notebook-pen" >}} **技术写作**。直接在 Markdown 中写代码、列公式、画流程图，读者还能一键复制代码。
* {{< icon "lucide:book-open" >}} **阅读舒适**。清晰的标题层级和恰当的留白，让文章在手机和桌面上都易读。支持深色模式和代码高亮，目录随阅读进度自动展开。
* {{< icon "lucide:zap" >}} **性能优先**。响应式图片和按需加载的脚本让页面打开更快。
* {{< icon "lucide:brain-circuit" >}} **面向 AI**。支持多语言 [`llms.txt`](https://llmstxt.org/) 和 Markdown 输出，方便 AI 智能体查找和阅读内容。
* {{< icon "lucide:puzzle" >}} **易于扩展**。在自己的网站中自定义样式、覆盖模板或添加短代码，无需修改主题源码。

## 特性

### 外观与布局

* {{< icon "lucide:smartphone" >}} 适配桌面端和移动端的**响应式布局**
* {{< icon "lucide:sun-moon" >}} **浅色与深色模式**
* {{< icon "lucide:layers" >}} 全站统一的**设计语言**
* {{< icon "lucide:ellipsis" >}} 文章列表**分页**
* {{< icon "lucide:languages" >}} 支持**多语言**与国际化
* {{< icon "lucide:pilcrow-left" >}} 支持**从右到左**书写的语言
* {{< icon "lucide:orbit" >}} **CSS 动画**

### 写作与阅读

* {{< icon "lucide:code" >}} 支持**代码高亮**
* {{< icon "lucide:copy" >}} 一键**复制代码**到剪贴板
* {{< icon "lucide:square-radical" >}} 使用 [$\KaTeX$](https://katex.org/ "KaTeX") 排版**数学公式**
* {{< icon "lucide:workflow" >}} 使用 [Pele](https://github.com/obsidianmd/pele) 或 [Mermaid](https://github.com/mermaid-js/mermaid) 绘制**流程图和时序图**
* {{< icon "lucide:chart-pie" >}} 使用 [ECharts](https://echarts.apache.org/) 创建**交互式图表**
* {{< icon "lucide:images" >}} 使用 [PhotoSwipe](https://photoswipe.com/) 实现**图片灯箱**
* {{< icon "lucide:table-of-contents" >}} 随阅读进度自动展开的**目录**
* {{< icon "lucide:search" >}} **站内搜索**支持 [Fuse.js](https://fusejs.io/)、[Algolia](https://www.algolia.com/)、[Pagefind](https://pagefind.app/) 或 [Hugo 内置搜索](https://gohugo.io/configuration/search/)

### 性能与规范

* {{< icon "lucide:rocket" >}} 针对移动端和桌面端进行了**性能优化**。以下是示例站的 [Lighthouse 性能评分](https://metrics.hugoloveit.com/zh-cn/)。
  * 首页 [![首页移动端性能评分][score-home-mobile]](https://metrics.hugoloveit.com/zh-cn/lighthouse/home-mobile.html) · [![首页桌面端性能评分][score-home-desktop]](https://metrics.hugoloveit.com/zh-cn/lighthouse/home-desktop.html)
  * 文章页 [![文章页移动端性能评分][score-post-mobile]](https://metrics.hugoloveit.com/zh-cn/lighthouse/post-mobile.html) · [![文章页桌面端性能评分][score-post-desktop]](https://metrics.hugoloveit.com/zh-cn/lighthouse/post-desktop.html)
* {{< icon "lucide:image-down" >}} 支持**响应式图片**、WebP 和浏览器原生懒加载，预留图片空间以减少布局偏移。
* {{< icon "lucide:server" >}} 第三方库默认从**本站**加载，也内置支持切换 **CDN**。
* {{< icon "lucide:person-arms-spread" >}} **无障碍浏览**。可用键盘跳到正文、搜索内容和复制代码，也可跟随系统设置减少动画。
* {{< icon "lucide:shield-check" >}} 支持配置[内容安全策略（CSP）](/docs/configuration/cdn-and-csp/#csp)和子资源完整性校验（SRI）。
* {{< icon "lucide:list-checks" >}} [完整报告](https://metrics.hugoloveit.com/zh-cn/)还展示无障碍、最佳做法和 SEO 评分，以及智能体浏览通过了多少项检查。

[score-home-mobile]: https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fmetrics.hugoloveit.com%2Flighthouse%2Fsummary.json&query=%24.lighthouse%5B0%5D.scores.performance&suffix=%2F100&style=flat&labelColor=334155&label=%E7%A7%BB%E5%8A%A8%E7%AB%AF&color=16a34a
[score-home-desktop]: https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fmetrics.hugoloveit.com%2Flighthouse%2Fsummary.json&query=%24.lighthouseDesktop%5B0%5D.scores.performance&suffix=%2F100&style=flat&labelColor=334155&label=%E6%A1%8C%E9%9D%A2%E7%AB%AF&color=16a34a
[score-post-mobile]: https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fmetrics.hugoloveit.com%2Flighthouse%2Fsummary.json&query=%24.lighthouse%5B1%5D.scores.performance&suffix=%2F100&style=flat&labelColor=334155&label=%E7%A7%BB%E5%8A%A8%E7%AB%AF&color=16a34a
[score-post-desktop]: https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fmetrics.hugoloveit.com%2Flighthouse%2Fsummary.json&query=%24.lighthouseDesktop%5B1%5D.scores.performance&suffix=%2F100&style=flat&labelColor=334155&label=%E6%A1%8C%E9%9D%A2%E7%AB%AF&color=16a34a

### AI 与 SEO

* {{< icon "lucide:bot" >}} 支持为每种语言生成 [`llms.txt`](https://llmstxt.org/)，按栏目列出页面，方便 AI 智能体查找内容。[查看示例](../llms.txt)
* {{< icon "lucide:file-text" >}} 启用 [Markdown 输出](/docs/configuration/markdown-and-llms/) 后，AI 智能体可直接读取[页面正文](/zh-cn/docs/configuration/markdown-and-llms/index.md)。
* {{< icon "lucide:braces" >}} 通过 **JSON-LD 结构化数据**、规范链接和 `hreflang` 帮助搜索引擎识别页面及其不同语言版本。
* {{< icon "lucide:share-2" >}} 支持 **Open Graph** 和 **Twitter Cards**，分享链接时可预览标题、摘要和封面。
* {{< icon "lucide:badge-check" >}} 支持 Google、Bing、Yandex 和百度的**网站验证**。

### 社交与评论

* {{< icon "simple-icons:gravatar" >}} 支持 **[Gravatar](https://gravatar.com)** 和**本地头像**
* {{< icon "lucide:id-card" >}} 支持多达 **84** 种社交链接
* {{< icon "lucide:share" >}} 支持多达 **30** 种网站分享
* {{< icon "simple-icons:disqus" >}} 支持 **[Disqus](https://disqus.com)** 评论系统
* {{< icon "lucide:message-circle-code" >}} 支持 **[Gitalk](https://github.com/gitalk/gitalk)** 评论系统
* {{< icon "simple-icons:telegram" >}} 支持 **[Telegram](https://comments.app/)** 评论系统
* {{< icon "lucide:speech" >}} 支持 **[utterances](https://utteranc.es/)** 评论系统
* {{< icon "lucide:messages-square" >}} 支持 **[giscus](https://giscus.app/)** 评论系统
* {{< icon "lucide:message-circle-more" >}} 支持 **[Waline](https://waline.js.org/)** 评论系统
* {{< icon "lucide:message-circle-heart" >}} 支持 **[Twikoo](https://twikoo.js.org/)** 评论系统
* {{< icon "simple-icons:mastodon" >}} 支持 **[Mastodon](https://joinmastodon.org/)** 评论系统
* {{< icon "lucide:message-square-text" >}} 支持 **[Comentario](https://comentario.app/)** 评论系统
* {{< icon "lucide:message-square-quote" >}} 支持 **[Remark42](https://remark42.com/)** 评论系统

### 网站统计

* {{< icon "simple-icons:googleanalytics" >}} 支持 **[Google Analytics](https://analytics.google.com/analytics)**
* {{< icon "simple-icons:fathom" >}} 支持 **[Fathom Analytics](https://usefathom.com/)**
* {{< icon "simple-icons:plausibleanalytics" >}} 支持 **[Plausible Analytics](https://plausible.io/)**
* {{< icon "lucide:chart-line" >}} 支持 **[Yandex Metrica](https://metrica.yandex.com/)**

### 扩展功能

* {{< icon "lucide:map-pinned" >}} 支持基于 [MapLibre GL JS](https://maplibre.org/maplibre-gl-js/docs/) 的 **map** shortcode
* {{< icon "lucide:eighth-notes" >}} 支持**音乐播放器** shortcode，可以播放本地音乐，也可以通过 [Meting](https://github.com/metowolf/Meting) API 播放网易云音乐等平台的歌曲
* {{< icon "simple-icons:bilibili" >}} 支持 **Bilibili 视频** shortcode
* {{< icon "lucide:film" >}} 支持**视频文件** shortcode
* {{< icon "lucide:sticky-note" >}} 支持多种**注释**的 shortcode
* {{< icon "lucide:panels-top-left" >}} 支持**选项卡** shortcode
* {{< icon "lucide:layout-grid" >}} 支持**卡片** shortcode
* {{< icon "lucide:list-ordered" >}} 支持**步骤** shortcode
* {{< icon "lucide:shapes" >}} 支持**图标** shortcode
* {{< icon "lucide:whole-word" >}} 支持**注音** shortcode
* {{< icon "lucide:file-code" >}} 支持**引用代码文件** shortcode
* {{< icon "simple-icons:css" >}} 支持**自定义样式**的 shortcode
* {{< icon "simple-icons:javascript" >}} 支持**自定义脚本**的 shortcode
* {{< icon "lucide:text-cursor" >}} 支持**打字动画** shortcode
* {{< icon "lucide:cookie" >}} 支持 **Cookie 许可**弹窗，可在读者允许后才加载统计脚本
* {{< icon "lucide:circle-user-round" >}} 支持**人物标签**的 shortcode
* ...

## 许可协议

LoveIt 根据 **MIT** 许可协议授权。

请查看[主题许可协议](https://github.com/dillonzq/LoveIt/blob/master/LICENSE)和[内置第三方库各自的许可协议](https://github.com/dillonzq/LoveIt/blob/master/assets/lib/VERSION.md)。

## 特别感谢

LoveIt 基于 [LeaveIt](https://github.com/liuzc/LeaveIt) 和 [KeepIt](https://github.com/Fastbyte01/KeepIt) 开发。感谢两款主题的作者分享设计与代码，为 LoveIt 奠定了基础。

LoveIt 主题中用到了以下项目，感谢它们的作者：

* [Lucide](https://lucide.dev/)
* [Simple Icons](https://github.com/simple-icons/simple-icons)
* [algoliasearch](https://github.com/algolia/algoliasearch-client-javascript)
* [Fuse.js](https://fusejs.io/)
* [Pagefind](https://pagefind.app/)
* [PhotoSwipe](https://photoswipe.com/)
* [$\KaTeX$](https://katex.org/ "KaTeX")
* [mermaid](https://github.com/mermaid-js/mermaid)
* [Pele](https://github.com/obsidianmd/pele)
* [ECharts](https://echarts.apache.org/)
* [MapLibre GL JS](https://maplibre.org/maplibre-gl-js/docs/)
* [Meting](https://github.com/metowolf/Meting)
* [Gitalk](https://github.com/gitalk/gitalk)
* [Waline](https://waline.js.org/)
* [Twikoo](https://twikoo.js.org/)
* [DOMPurify](https://github.com/cure53/DOMPurify)

LoveIt 的标志改自 [Font Awesome](https://fontawesome.com/) 的图标，© Fonticons, Inc.，以 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 许可使用。

## 作者

{{< person "https://dillonzq.com/" Dillon "LoveIt 主题的作者" "/Dillon.png" >}}
