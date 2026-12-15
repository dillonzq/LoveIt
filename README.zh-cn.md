<h1 align="center">
  <img src="exampleSite/assets/images/loveit-animated.svg" alt="LoveIt 主题 | Hugo" width="560">
</h1>

<div align="center">

[English](README.md) | 简体中文

**写下所想，读到所爱。**<br>
一个简洁、优雅且高效的 [Hugo](https://gohugo.io/) 博客主题

[![Release](https://img.shields.io/github/v/release/dillonzq/LoveIt?style=flat&logo=github&logoColor=white&labelColor=334155&label=Release&color=2563eb)](https://github.com/dillonzq/LoveIt/releases)
[![Hugo](https://img.shields.io/badge/Hugo-0.146.0%2B-db2777?style=flat&logo=hugo&logoColor=white&labelColor=334155)](https://gohugo.io/)
[![License](https://img.shields.io/github/license/dillonzq/LoveIt?style=flat&logo=opensourceinitiative&logoColor=white&labelColor=334155&label=License&color=7c3aed)](https://github.com/dillonzq/LoveIt/blob/master/LICENSE)
[![CI](https://img.shields.io/github/actions/workflow/status/dillonzq/LoveIt/ci.yml?style=flat&logo=githubactions&logoColor=white&labelColor=334155&label=CI&branch=master&event=push)](https://github.com/dillonzq/LoveIt/actions/workflows/ci.yml)
[![Nightly](https://img.shields.io/github/actions/workflow/status/dillonzq/LoveIt/nightly.yml?style=flat&logo=githubactions&logoColor=white&labelColor=334155&label=Nightly&branch=master&event=schedule)](https://github.com/dillonzq/LoveIt/actions/workflows/nightly.yml)
[![Netlify](https://img.shields.io/netlify/e60303f2-862c-4342-bf59-7c9adb10812e?style=flat&logo=netlify&logoColor=white&labelColor=334155&label=Netlify)](https://app.netlify.com/sites/hugo-loveit/deploys)
[![Lighthouse](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fmetrics.hugoloveit.com%2Flighthouse%2Fsummary.json&query=%24%5B%27lighthouse%27%2C%27lighthouseDesktop%27%5D%5B0%5D.scores.performance&style=flat&logo=lighthouse&logoColor=white&labelColor=334155&label=Lighthouse&color=16a34a "首页 Lighthouse 性能评分（移动端、桌面端）")](https://metrics.hugoloveit.com/zh-cn/)

[预览](https://hugoloveit.com/zh-cn/) · [亮点](#为什么选择-loveit) · **[快速开始](#快速开始)** · [文档](https://hugoloveit.com/zh-cn/categories/documentation/)

</div>

<p align="center">
  <a href="https://hugoloveit.com/zh-cn/">
    <img src="images/Apple-Devices-Preview.png" alt="LoveIt 在桌面、平板和手机上的显示效果" width="800">
  </a>
</p>

## 为什么选择 LoveIt

* **开箱即用**。支持多语言建站、文章归档、站内搜索、社交分享和多种评论系统。
* **技术写作**。直接在 Markdown 中写代码、列公式、画流程图，读者还能一键复制代码。
* **阅读舒适**。清晰的标题层级和恰当的留白，让文章在手机和桌面上都易读。支持深色模式和代码高亮，目录随阅读进度自动展开。
* **性能优先**。响应式图片和按需加载的脚本让页面打开更快。
* **面向 AI**。支持多语言 [`llms.txt`](https://llmstxt.org/) 和 Markdown 输出，方便 AI 智能体查找和阅读文章。
* **易于扩展**。在自己的网站中自定义样式、覆盖模板或添加短代码，无需修改主题源码。

## 快速开始

安装 [Hugo](https://gohugo.io/installation/) 0.146.0 或更新版本、[Go](https://go.dev/doc/install) 和 [Git](https://git-scm.com/downloads)，
[自定义样式](https://hugoloveit.com/zh-cn/theme-documentation-basics/#style-customization)或使用 [`style` 短代码](https://hugoloveit.com/zh-cn/theme-documentation-extended-shortcodes/#1-style)时还需要安装 [Dart Sass](https://gohugo.io/functions/css/sass/#dart-sass)。
然后创建一个以 [Hugo 模块](https://gohugo.io/hugo-modules/) 方式使用 LoveIt 最新发布版本的网站：

```bash
hugo new site my_website
cd my_website
hugo mod init github.com/username/my_website
hugo mod get github.com/dillonzq/LoveIt
```

在网站的 `hugo.toml` 顶层设置 `theme = "github.com/dillonzq/LoveIt"` 和 `defaultContentLanguage = "zh-cn"`。将原有的 `locale`（Hugo 0.158.0 之前为 `languageCode`）改为 `"zh-CN"`。

创建第一篇文章并在本地预览草稿。

```bash
hugo new posts/hello.md
hugo server -D
```

打开 [http://localhost:1313/](http://localhost:1313/)，编辑 `content/posts/hello.md`，保存后即可看到更新。

如需以 Git 子模块或 `.zip` 文件方式安装主题，以及配置主题，请参阅[安装指南](https://hugoloveit.com/zh-cn/theme-documentation-basics/#2-安装)。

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
* 使用 [lightGallery](https://github.com/sachinchoolur/lightgallery) 展示**图片画廊**
* 随阅读进度自动展开的**文章目录**
* **站内搜索**支持 [Fuse.js](https://fusejs.io/)、[Algolia](https://www.algolia.com/) 或 [Pagefind](https://pagefind.app/)

### 性能与规范

* 针对移动端和桌面端进行了**性能优化**。以下是示例站的 [Lighthouse 性能评分](https://metrics.hugoloveit.com/zh-cn/)。
  * 首页 [![首页移动端性能评分][score-home-mobile]](https://metrics.hugoloveit.com/zh-cn/lighthouse/home-mobile.html) · [![首页桌面端性能评分][score-home-desktop]](https://metrics.hugoloveit.com/zh-cn/lighthouse/home-desktop.html)
  * 文章页 [![文章页移动端性能评分][score-post-mobile]](https://metrics.hugoloveit.com/zh-cn/lighthouse/post-mobile.html) · [![文章页桌面端性能评分][score-post-desktop]](https://metrics.hugoloveit.com/zh-cn/lighthouse/post-desktop.html)
* 支持**响应式图片**、WebP 和浏览器原生懒加载，预留图片空间以减少布局偏移。
* 第三方库默认从**本站**加载，也内置支持切换 **CDN**。
* **无障碍浏览**。可用键盘跳到正文、搜索文章和复制代码，也可跟随系统设置减少动画。
* 支持配置[内容安全策略（CSP）](https://hugoloveit.com/zh-cn/theme-documentation-basics/#csp)和子资源完整性校验（SRI）。
* [完整报告](https://metrics.hugoloveit.com/zh-cn/)还展示无障碍、最佳做法和 SEO 评分，以及智能体浏览通过了多少项检查。

[score-home-mobile]: https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fmetrics.hugoloveit.com%2Flighthouse%2Fsummary.json&query=%24.lighthouse%5B0%5D.scores.performance&suffix=%2F100&style=flat&labelColor=334155&label=%E7%A7%BB%E5%8A%A8%E7%AB%AF&color=16a34a
[score-home-desktop]: https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fmetrics.hugoloveit.com%2Flighthouse%2Fsummary.json&query=%24.lighthouseDesktop%5B0%5D.scores.performance&suffix=%2F100&style=flat&labelColor=334155&label=%E6%A1%8C%E9%9D%A2%E7%AB%AF&color=16a34a
[score-post-mobile]: https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fmetrics.hugoloveit.com%2Flighthouse%2Fsummary.json&query=%24.lighthouse%5B1%5D.scores.performance&suffix=%2F100&style=flat&labelColor=334155&label=%E7%A7%BB%E5%8A%A8%E7%AB%AF&color=16a34a
[score-post-desktop]: https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fmetrics.hugoloveit.com%2Flighthouse%2Fsummary.json&query=%24.lighthouseDesktop%5B1%5D.scores.performance&suffix=%2F100&style=flat&labelColor=334155&label=%E6%A1%8C%E9%9D%A2%E7%AB%AF&color=16a34a

### AI 与 SEO

* 支持为每种语言生成 [`llms.txt`](https://hugoloveit.com/zh-cn/llms.txt)，按栏目列出文章，方便 AI 智能体查找内容。
* 启用 [Markdown 输出](https://hugoloveit.com/zh-cn/theme-documentation-basics/#llms-txt) 后，AI 智能体可直接读取[文章正文](https://hugoloveit.com/zh-cn/theme-documentation-basics/index.md)。
* 通过 **JSON-LD 结构化数据**、规范链接和 `hreflang` 帮助搜索引擎识别文章及其不同语言版本。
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

* 支持 **Twemoji**
* 支持 **[Font Awesome](https://fontawesome.com/) 图标**的扩展 Markdown 语法
* 支持**上标注释**的扩展 Markdown 语法
* 支持**分数**的扩展 Markdown 语法
* 支持基于 [Mapbox GL JS](https://docs.mapbox.com/mapbox-gl-js) 的 **Mapbox** shortcode
* 支持基于 [APlayer](https://github.com/MoePlayer/APlayer) 和 [MetingJS](https://github.com/metowolf/MetingJS) 的**音乐播放器** shortcode
* 支持 **Bilibili 视频** shortcode
* 支持多种**注释**的 shortcode
* 支持**自定义样式**的 shortcode
* 支持**自定义脚本**的 shortcode
* 支持基于 [TypeIt](https://typeitjs.com/) 的**打字动画** shortcode
* 支持基于 [cookieconsent](https://github.com/osano/cookieconsent) 的 **Cookie 许可横幅**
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
| master(不稳定)    |    >= 0.146.0     |
| **0.4.X(推荐)**   |    >= 0.146.0     |
| 0.3.X(过时)       | 0.128.0 - 0.145.0 |
| 0.2.X(过时)       | 0.68.0 - 0.127.0  |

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

MIT 许可协议只适用于主题自身的代码。主题打包的第三方库各自保留原有的许可证，详见 [`assets/lib/VERSION.md`](https://github.com/dillonzq/LoveIt/blob/master/assets/lib/VERSION.md)。其中部分库不是宽松许可证：

* [TypeIt](https://typeitjs.com/) 和 [lightGallery](https://github.com/sachinchoolur/lightgallery) 采用 GPL-3.0 与付费商业许可证的双许可。TypeIt 用于主页副标题的打字动画，默认开启；lightGallery 默认关闭。无法满足 GPL-3.0 要求的商业站点，应购买商业许可证或关闭这些功能。关闭功能只会让生成的站点不包含该库，主题源码中仍然有它，再分发主题源码时仍须遵守该库的许可证。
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

* [modern-normalize](https://github.com/sindresorhus/modern-normalize)
* [Font Awesome](https://fontawesome.com/)
* [Simple Icons](https://github.com/simple-icons/simple-icons)
* [algoliasearch](https://github.com/algolia/algoliasearch-client-javascript)
* [Fuse.js](https://fusejs.io/)
* [Pagefind](https://pagefind.app/)
* [Twemoji](https://github.com/jdecked/twemoji)
* [lightGallery](https://github.com/sachinchoolur/lightgallery)
* [Sharer.js](https://github.com/ellisonleao/sharer.js)
* [TypeIt](https://typeitjs.com/)
* [KaTeX](https://katex.org/)
* [mermaid](https://github.com/mermaid-js/mermaid)
* [Pele](https://github.com/obsidianmd/pele)
* [ECharts](https://echarts.apache.org/)
* [Mapbox GL JS](https://docs.mapbox.com/mapbox-gl-js)
* [APlayer](https://github.com/MoePlayer/APlayer)
* [MetingJS](https://github.com/metowolf/MetingJS)
* [Gitalk](https://github.com/gitalk/gitalk)
* [Waline](https://waline.js.org/)
* [Twikoo](https://twikoo.js.org/)
* [DOMPurify](https://github.com/cure53/DOMPurify)
* [cookieconsent](https://github.com/osano/cookieconsent)

## 作者

[Dillon](https://dillonzq.com)
