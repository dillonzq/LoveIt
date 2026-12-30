<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="exampleSite/assets/images/loveit-animated.svg#dark">
    <img src="exampleSite/assets/images/loveit-animated.svg" alt="LoveIt 主题 | Hugo" width="560">
  </picture>
</h1>

<div align="center">

[English](README.md) | 简体中文

**写下所想，读到所爱。**<br>
一个简洁、优雅且高效的 [Hugo](https://gohugo.io/) 主题

[![Release](https://img.shields.io/github/v/release/dillonzq/LoveIt?style=flat&logo=github&logoColor=white&labelColor=334155&label=Release&color=2563eb)](https://github.com/dillonzq/LoveIt/releases)
[![Hugo](https://img.shields.io/badge/Hugo-0.163.0%2B-db2777?style=flat&logo=hugo&logoColor=white&labelColor=334155)](https://gohugo.io/)
[![License](https://img.shields.io/github/license/dillonzq/LoveIt?style=flat&logo=opensourceinitiative&logoColor=white&labelColor=334155&label=License&color=7c3aed)](https://github.com/dillonzq/LoveIt/blob/master/LICENSE)
[![CI](https://img.shields.io/github/actions/workflow/status/dillonzq/LoveIt/ci.yml?style=flat&logo=githubactions&logoColor=white&labelColor=334155&label=CI&branch=master&event=push)](https://github.com/dillonzq/LoveIt/actions/workflows/ci.yml)
[![Nightly](https://img.shields.io/github/actions/workflow/status/dillonzq/LoveIt/nightly.yml?style=flat&logo=githubactions&logoColor=white&labelColor=334155&label=Nightly&branch=master&event=schedule)](https://github.com/dillonzq/LoveIt/actions/workflows/nightly.yml)
[![Netlify](https://img.shields.io/netlify/e60303f2-862c-4342-bf59-7c9adb10812e?style=flat&logo=netlify&logoColor=white&labelColor=334155&label=Netlify)](https://app.netlify.com/sites/hugo-loveit/deploys)
[![Lighthouse](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fmetrics.hugoloveit.com%2Flighthouse%2Fsummary.json&query=%24%5B%27lighthouse%27%2C%27lighthouseDesktop%27%5D%5B0%5D.scores.performance&style=flat&logo=lighthouse&logoColor=white&labelColor=334155&label=Lighthouse&color=16a34a "首页 Lighthouse 性能评分（移动端、桌面端）")](https://metrics.hugoloveit.com/zh-cn/)

[预览](https://hugoloveit.com/zh-cn/) · [亮点](#为什么选择-loveit) · **[快速开始](#快速开始)** · [文档](https://hugoloveit.com/zh-cn/categories/documentation/)

</div>

<p align="center">
  <a href="https://hugoloveit.com/zh-cn/">
    <img src="images/Apple-Devices-Preview.png" alt="LoveIt 在桌面和手机上的显示效果" width="800">
  </a>
</p>

## 为什么选择 LoveIt

* **开箱即用**。支持多语言建站、文章归档、站内搜索、社交分享和多种评论系统。
* **技术写作**。直接在 Markdown 中写代码、列公式、画流程图，读者还能一键复制代码。
* **阅读舒适**。清晰的标题层级和恰当的留白，让文章在手机和桌面上都易读。支持深色模式和代码高亮，目录随阅读进度自动展开。
* **性能优先**。响应式图片和按需加载的脚本让页面打开更快。
* **面向 AI**。支持多语言 [`llms.txt`](https://llmstxt.org/) 和 Markdown 输出，方便 AI 智能体查找和阅读内容。
* **易于扩展**。在自己的网站中自定义样式、覆盖模板或添加短代码，无需修改主题源码。

## 快速开始

安装 [Hugo](https://gohugo.io/installation/) 0.163.0 或更新版本，然后创建网站，并以 [Hugo 模块](https://gohugo.io/hugo-modules/)方式安装 LoveIt：

```bash
hugo new site my_website
cd my_website
hugo mod init github.com/username/my_website
hugo mod get github.com/dillonzq/LoveIt
```

在 `hugo.toml` 顶层设置 `theme = "github.com/dillonzq/LoveIt"` 和 `defaultContentLanguage = "zh-cn"`，并将 `locale` 改为 `"zh-CN"`。然后创建第一篇文章并预览：

```bash
hugo new posts/hello.md
hugo server -D
```

打开 [http://localhost:1313/](http://localhost:1313/)，编辑 `content/posts/hello.md`，保存后即可看到更新。

Hugo 模块会用到 Go 和 Git。不需要它们的 `.zip` 安装方式、其他安装方式和配置方法，请参阅[安装指南](https://hugoloveit.com/zh-cn/theme-documentation-basics/#2-安装)。

## 特性

### 外观与布局

* 适配桌面端和移动端的**响应式布局**
* **浅色与深色模式**
* 全站统一的**设计语言**
* 文章列表**分页**
* 支持**多语言**与国际化
* 支持**从右到左**书写的语言
* **CSS 动画**

### 写作与阅读

* 支持**代码高亮**
* 一键**复制代码**到剪贴板
* 使用 [KaTeX](https://katex.org/) 排版**数学公式**
* 使用 [Pele](https://github.com/obsidianmd/pele) 或 [Mermaid](https://github.com/mermaid-js/mermaid) 绘制**流程图和时序图**
* 使用 [ECharts](https://echarts.apache.org/) 创建**交互式图表**
* 使用 [PhotoSwipe](https://photoswipe.com/) 实现**图片灯箱**
* 随阅读进度自动展开的**目录**
* **站内搜索**支持 [Fuse.js](https://fusejs.io/)、[Algolia](https://www.algolia.com/)、[Pagefind](https://pagefind.app/) 或 [Hugo 内置搜索](https://gohugo.io/configuration/search/)

### 性能与规范

* 针对移动端和桌面端进行了**性能优化**。以下是示例站的 [Lighthouse 性能评分](https://metrics.hugoloveit.com/zh-cn/)。
  * 首页 [![首页移动端性能评分][score-home-mobile]](https://metrics.hugoloveit.com/zh-cn/lighthouse/home-mobile.html) · [![首页桌面端性能评分][score-home-desktop]](https://metrics.hugoloveit.com/zh-cn/lighthouse/home-desktop.html)
  * 文章页 [![文章页移动端性能评分][score-post-mobile]](https://metrics.hugoloveit.com/zh-cn/lighthouse/post-mobile.html) · [![文章页桌面端性能评分][score-post-desktop]](https://metrics.hugoloveit.com/zh-cn/lighthouse/post-desktop.html)
* 支持**响应式图片**、WebP 和浏览器原生懒加载，预留图片空间以减少布局偏移。
* 第三方库默认从**本站**加载，也内置支持切换 **CDN**。
* **无障碍浏览**。可用键盘跳到正文、搜索内容和复制代码，也可跟随系统设置减少动画。
* 支持配置[内容安全策略（CSP）](https://hugoloveit.com/zh-cn/theme-documentation-basics/#csp)和子资源完整性校验（SRI）。
* [完整报告](https://metrics.hugoloveit.com/zh-cn/)还展示无障碍、最佳做法和 SEO 评分，以及智能体浏览通过了多少项检查。

[score-home-mobile]: https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fmetrics.hugoloveit.com%2Flighthouse%2Fsummary.json&query=%24.lighthouse%5B0%5D.scores.performance&suffix=%2F100&style=flat&labelColor=334155&label=%E7%A7%BB%E5%8A%A8%E7%AB%AF&color=16a34a
[score-home-desktop]: https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fmetrics.hugoloveit.com%2Flighthouse%2Fsummary.json&query=%24.lighthouseDesktop%5B0%5D.scores.performance&suffix=%2F100&style=flat&labelColor=334155&label=%E6%A1%8C%E9%9D%A2%E7%AB%AF&color=16a34a
[score-post-mobile]: https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fmetrics.hugoloveit.com%2Flighthouse%2Fsummary.json&query=%24.lighthouse%5B1%5D.scores.performance&suffix=%2F100&style=flat&labelColor=334155&label=%E7%A7%BB%E5%8A%A8%E7%AB%AF&color=16a34a
[score-post-desktop]: https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fmetrics.hugoloveit.com%2Flighthouse%2Fsummary.json&query=%24.lighthouseDesktop%5B1%5D.scores.performance&suffix=%2F100&style=flat&labelColor=334155&label=%E6%A1%8C%E9%9D%A2%E7%AB%AF&color=16a34a

### AI 与 SEO

* 支持为每种语言生成 [`llms.txt`](https://hugoloveit.com/zh-cn/llms.txt)，按栏目列出页面，方便 AI 智能体查找内容。
* 启用 [Markdown 输出](https://hugoloveit.com/zh-cn/theme-documentation-basics/#llms-txt) 后，AI 智能体可读取[每个页面的 Markdown 版本](https://hugoloveit.com/zh-cn/theme-documentation-basics/index.md)（shortcode 已渲染）。还可选生成一个包含所有页面的 `llms-full.txt`。
* 通过 **JSON-LD 结构化数据**、规范链接和 `hreflang` 帮助搜索引擎识别页面及其不同语言版本。
* 支持 **Open Graph** 和 **Twitter Cards**，分享链接时可预览标题、摘要和封面。
* 支持 Google、Bing、Yandex 和百度的**网站验证**。

### 社交与评论

* 支持 **[Gravatar](https://gravatar.com)** 和**本地头像**
* 支持多达 **84** 种社交链接
* 支持多达 **30** 种网站分享
* 支持 **[Disqus](https://disqus.com)** 评论系统
* 支持 **[Gitalk](https://github.com/gitalk/gitalk)** 评论系统
* 支持 **[Telegram](https://comments.app/)** 评论系统
* 支持 **[utterances](https://utteranc.es/)** 评论系统
* 支持 **[giscus](https://giscus.app/)** 评论系统
* 支持 **[Waline](https://waline.js.org/)** 评论系统
* 支持 **[Twikoo](https://twikoo.js.org/)** 评论系统
* 支持 **[Mastodon](https://joinmastodon.org/)** 评论系统
* 支持 **[Comentario](https://comentario.app/)** 评论系统
* 支持 **[Remark42](https://remark42.com/)** 评论系统

### 网站统计

* 支持 **[Google Analytics](https://analytics.google.com/analytics)**
* 支持 **[Fathom Analytics](https://usefathom.com/)**
* 支持 **[Plausible Analytics](https://plausible.io/)**
* 支持 **[Yandex Metrica](https://metrica.yandex.com/)**

### 扩展功能

* 支持 **[Font Awesome](https://fontawesome.com/) 图标**的扩展 Markdown 语法
* 支持**上标注释**的扩展 Markdown 语法
* 支持**分数**的扩展 Markdown 语法
* 支持基于 [Mapbox GL JS](https://docs.mapbox.com/mapbox-gl-js) 的 **Mapbox** shortcode
* 支持**音乐播放器** shortcode, 可以播放本地音乐, 也可以通过 [Meting](https://github.com/metowolf/Meting) API 播放网易云音乐等平台的歌曲
* 支持 **Bilibili 视频** shortcode
* 支持**视频文件** shortcode
* 支持多种**注释**的 shortcode
* 支持**选项卡** shortcode
* 支持**卡片** shortcode
* 支持**步骤** shortcode
* 支持**图标** shortcode
* 支持**引用代码文件** shortcode
* 支持**自定义样式**的 shortcode
* 支持**自定义脚本**的 shortcode
* 支持**打字动画** shortcode
* 支持 **Cookie 许可**弹窗, 可在读者允许后才加载统计脚本
* 支持**人物标签**的 shortcode
* ...

## [文档](https://hugoloveit.com/zh-cn/categories/documentation/)

[基础配置](https://hugoloveit.com/zh-cn/theme-documentation-basics/#basic-configuration) · [常见问题排查](https://hugoloveit.com/zh-cn/theme-documentation-basics/#troubleshooting) · [升级主题](https://hugoloveit.com/zh-cn/theme-documentation-basics/#upgrade-the-theme)

如需在本地预览文档，请在 LoveIt 仓库根目录使用 `.nvmrc` 指定的 Node.js 版本运行以下命令。

```bash
npm ci --ignore-scripts
npm run dev
```

开发环境使用 `.hvm` 锁定 Hugo，并通过 npm 提供 Dart Sass。运行 `npm run build` 生成生产站点；多版本、搜索和测试说明见[开发指南](docs/development.md)。

## 兼容性

| LoveIt 分支或版本 | 支持的 Hugo 版本  |
|:------------------|:-----------------:|
| master(不稳定)    |    >= 0.163.0     |
| **0.4.X(推荐)**   |    >= 0.146.0     |
| 0.3.X(过时)       | 0.128.0 - 0.145.0 |
| 0.2.X(过时)       | 0.68.0 - 0.127.0  |

master 分支支持以下版本及更新的浏览器 (Safari 包括 macOS, iOS 和 iPadOS):

| 浏览器 | 发布日期 |
|:-:|:-:|
| [![Chrome 131+][browser-chrome]](https://developer.mozilla.org/zh-CN/docs/Glossary/Google_Chrome) | 2024-11-12 |
| [![Edge 131+][browser-edge]](https://developer.mozilla.org/zh-CN/docs/Glossary/Microsoft_Edge) | 2024-11-14 |
| [![Firefox 132+][browser-firefox]](https://developer.mozilla.org/zh-CN/docs/Glossary/Mozilla_Firefox) | 2024-10-29 |
| [![Safari 18+][browser-safari]](https://developer.mozilla.org/zh-CN/docs/Glossary/Apple_Safari) | 2024-09-16 |

[browser-chrome]: https://img.shields.io/badge/Chrome-131%2B-4285f4?style=flat&logo=googlechrome&logoColor=white&labelColor=334155
[browser-edge]: https://img.shields.io/badge/Edge-131%2B-0078d7?style=flat&logo=data:image/svg%2bxml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA1MTIgNTEyIj48cGF0aCBmaWxsPSIjZmZmIiBkPSJNMTIwLjEgMzcuNGM0MS0yNS4yIDg3LjYtMzguMiAxMzQuOS0zNy40IDE2OCAwIDI1NyAxMjMuOCAyNTcgMjE5LjUtLjEgMzIuNy0xMyA2My45LTM1LjkgODcuMi0yMi45IDIzLjItNTQgMzYuNS04Ni43IDM3LTc1LjIgMC05MS41LTIzLjEtOTEuNS0zMiAwLTMuOCAxLjItNi4yIDQuOC05LjRsMS0xLjIgLjQtMS42YzEwLjUtMTEuNSAxNS45LTI2LjIgMTUuOS00MS42IDAtNzguNy04Mi4yLTE0Mi43LTE4NC0xNDIuNy0zNy41LS4zLTc0LjUgOC45LTEwNy41IDI2LjkgMjctNTcuNSA4Mi43LTk3LjYgOTEuMy0xMDMuOCAuOC0uNiAuMy0uOCAuMy0uOHptMTUuNiAzMTguMWMtMS40IDMwIDQuNiA2MCAxNi40IDg3LjIgMTMuNiAyNi40IDMyLjcgNTEgNTYuNSA2OS4zLTU5LjUtMTEuNS0xMTEuNS00My45LTE0OS40LTg5LjMtMzguMS00Ni40LTU5LjItMTA0LjMtNTkuMi0xNjQuOCAwLTUxLjIgNjIuNC05NC40IDEzNi05NC40IDM2LjYtLjYgNzIuNCAxMC45IDEwMS44IDMyLjdsLTMuNiAxLjJjLTUxLjUgMTcuNi05OC41IDkwLjctOTguNSAxNTguMXpNNDY5LjggNDAwbC0uNyAuMWMtMTEuOCAxOC44LTI1LjkgMzUuMS00Mi4yIDQ5LjUtMzAuOCAyOC02OC4xIDQ1LjUtMTA4LjggNDkuOS0xOC42IC4zLTM2LjgtMy4yLTUzLjgtMTEuNC0yNS42LTEwLjMtNDcuMS0zMC02MS42LTUzLTE0LjQtMjMuOS0yMS4xLTUxLjctMTktNzkuNi0uNi0yMC4xIDUuNC00MC4zIDE1LTU4LjIgMTMuOSAzMy4xIDM3LjUgNjEuMyA2Ny42IDgwLjhzNjUuNSAyOS41IDEwMS40IDI4LjZjMzEgLjMgNjIuMS02LjcgOTAuMi0yMC41bDEuOS0uOWMzLjktMi4zIDcuNy0zLjkgMTEuNiAwIDQuNSA0LjkgMS44IDkuMi0xLjIgMTQtLjIgLjItLjMgLjUtLjQgLjd6Ii8%2BPC9zdmc%2B&logoColor=white&labelColor=334155
[browser-firefox]: https://img.shields.io/badge/Firefox-132%2B-ff7139?style=flat&logo=firefoxbrowser&logoColor=white&labelColor=334155
[browser-safari]: https://img.shields.io/badge/Safari-18%2B-006cff?style=flat&logo=safari&logoColor=white&labelColor=334155

## 多语言和国际化

LoveIt 支持下列语言:

* 英语
* 简体中文
* 繁体中文
* 法语
* 波兰语
* 葡萄牙语(巴西)
* 意大利语
* 西班牙语
* 德语
* 塞尔维亚语
* 俄语
* 罗马尼亚语
* 越南语
* 阿拉伯语
* 加泰罗尼亚语
* 泰语
* 泰卢固语
* 印尼语
* 土耳其语
* 韩语
* 印地语
* 荷兰语
* 孟加拉语
* 日语
* 瑞典语
* 乌克兰语
* [贡献一种新的语言](https://github.com/dillonzq/LoveIt/pulls)

[语言兼容性](https://hugoloveit.com/zh-cn/theme-documentation-basics/#language-compatibility)

## 提问、建议、错误报告和拉取请求

使用问题和想法请发到[讨论区](https://github.com/dillonzq/LoveIt/discussions)。报告错误前请先搜索[已有议题](https://github.com/dillonzq/LoveIt/issues)。

提交 PR 之前请先阅读[贡献指南](CONTRIBUTING.md)。安全漏洞请按照[安全策略](SECURITY.md)私下报告。各版本的变更记录见[更新日志](CHANGELOG.md)。

## 许可协议

LoveIt 根据 **MIT** 许可协议授权。 更多信息请查看 [LICENSE 文件](https://github.com/dillonzq/LoveIt/blob/master/LICENSE)。

MIT 许可协议只适用于主题自身的代码。主题打包的第三方库各自保留原有的许可证，详见 [`assets/lib/VERSION.md`](https://github.com/dillonzq/LoveIt/blob/master/assets/lib/VERSION.md)。其中有一个库不是宽松许可证：

* [Mapbox GL JS](https://docs.mapbox.com/mapbox-gl-js) 不是开源软件，使用时须遵守 Mapbox 服务条款。

## 星标趋势

<p align="center">
  <a href="https://www.star-history.com/?repos=dillonzq%2FLoveIt&amp;type=date&amp;legend=top-left">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=dillonzq/LoveIt&amp;type=date&amp;theme=dark&amp;legend=top-left">
      <img src="https://api.star-history.com/chart?repos=dillonzq/LoveIt&amp;type=date&amp;legend=top-left" alt="LoveIt 在 GitHub 上的星标增长趋势" width="640">
    </picture>
  </a>
</p>

## 特别感谢

LoveIt 基于 [LeaveIt](https://github.com/liuzc/LeaveIt) 和 [KeepIt](https://github.com/Fastbyte01/KeepIt) 开发。感谢两款主题的作者分享设计与代码，为 LoveIt 奠定了基础。

LoveIt 主题中用到了以下项目，感谢它们的作者：

* [Font Awesome](https://fontawesome.com/)
* [Simple Icons](https://github.com/simple-icons/simple-icons)
* [algoliasearch](https://github.com/algolia/algoliasearch-client-javascript)
* [Fuse.js](https://fusejs.io/)
* [Pagefind](https://pagefind.app/)
* [PhotoSwipe](https://photoswipe.com/)
* [KaTeX](https://katex.org/)
* [mermaid](https://github.com/mermaid-js/mermaid)
* [Pele](https://github.com/obsidianmd/pele)
* [ECharts](https://echarts.apache.org/)
* [Mapbox GL JS](https://docs.mapbox.com/mapbox-gl-js)
* [Meting](https://github.com/metowolf/Meting)
* [Gitalk](https://github.com/gitalk/gitalk)
* [Waline](https://waline.js.org/)
* [Twikoo](https://twikoo.js.org/)
* [DOMPurify](https://github.com/cure53/DOMPurify)

## 作者

[Dillon](https://dillonzq.com)
