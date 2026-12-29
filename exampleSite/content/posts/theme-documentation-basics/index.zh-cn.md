---
weight: 1
title: "主题文档 - 基本概念"
date: 2020-03-06T21:40:32+08:00
lastmod: 2020-03-06T21:40:32+08:00
draft: false
author: "Dillon"
description: "安装 LoveIt 主题, 配置和自定义网站, 以及日后升级主题."
images: []
resources:
- name: "featured-image"
  src: "featured-image.jpg"

tags: ["installation", "configuration"]
categories: ["documentation"]

lightbox: true

toc:
  auto: false
---

安装 **LoveIt** 主题, 配置和自定义网站, 以及日后升级主题.

<!--more-->

[常见问题排查](#troubleshooting) · [升级主题](#upgrade-the-theme)

## 1 准备

安装 [:(far fa-file-archive): Hugo](https://gohugo.io/installation/) **0.163.0 或更新版本**.

推荐使用 [Hugo 模块](#hugo-module) 安装主题, 它会用到 [Go](https://go.dev/doc/install) 和 [Git](https://git-scm.com/downloads). [发布版本 .zip 文件](#release-zip) 则不需要它们.

只有仍在使用已弃用的 [Sass 自定义样式](#migrate-from-sass) 时,
才需要安装 [Dart Sass](https://gohugo.io/functions/css/sass/#dart-sass). Hugo extended 版本不能代替它.

如果你从 LoveIt 0.3.X 升级, 请先阅读 [从 0.3.X 升级](#upgrade-from-0-3).

## 2 安装

以下步骤会创建一个使用本主题的新网站. 如果你刚接触 Hugo, 请先阅读它的 [快速入门文档](https://gohugo.io/getting-started/quick-start/).

### 2.1 创建你的项目

使用 `hugo new site` 命令创建网站:

```bash
hugo new site my_website
cd my_website
```

### 2.2 安装主题

**LoveIt** 主题的仓库是: [https://github.com/dillonzq/LoveIt](https://github.com/dillonzq/LoveIt).

请安装主题的发布版本, 下面的每种方式都是这样做的.
`release` 分支始终指向最新发布版本.
`master` 分支是主题的开发分支, 可能包含尚未发布且不稳定的修改.
之后如何升级主题, 参见 [升级主题](#upgrade-the-theme).

#### 2.2.1 Hugo 模块 (推荐) {#hugo-module}

使用 [Hugo 模块](https://gohugo.io/hugo-modules/) 时, Hugo 会自己下载主题并在 `go.mod` 中记录它的版本,
你的网站中不需要保存一份主题的副本. 这需要安装 [Go](https://go.dev/doc/install) 和 [Git](https://git-scm.com/downloads).
用任意模块路径 (例如你的仓库路径) 把网站初始化为 Hugo 模块, 然后获取主题.
Hugo 会选择它的最新发布版本:

```bash
hugo mod init github.com/username/my_website
hugo mod get github.com/dillonzq/LoveIt
```

请把 `go.mod` 和 `go.sum` 随网站一起提交.
下面的 [基础配置](#basic-configuration) 通过 `theme = "github.com/dillonzq/LoveIt"` 使用主题.

下面几种方式则把主题放在 `themes/LoveIt` 目录中.
使用它们时, 请在基础配置中设置 `theme = "LoveIt"`.

#### 2.2.2 Git 子模块

初始化你的网站目录为 Git 仓库, 并把主题的 `release` 分支添加为子模块:

```bash
git init
git submodule add -b release https://github.com/dillonzq/LoveIt.git themes/LoveIt
```

你的网站仓库会记录主题的版本, `-b release` 让你之后可以 [升级](#upgrade-the-theme) 到下一个发布版本.

#### 2.2.3 发布版本 .zip 文件 {#release-zip}

打开主题的 [最新发布版本](https://github.com/dillonzq/LoveIt/releases/latest)
并下载它的 **:(far fa-file-archive): Source code (zip)**.
压缩包解压后是一个 `LoveIt-x.y.z` 目录 (`x.y.z` 是版本号):
把它移动到 `themes` 目录并重命名为 `LoveIt`, 使主题文件直接位于 `themes/LoveIt` 中.

#### 2.2.4 Git 克隆

或者, 把这个主题的 `release` 分支克隆到 `themes` 目录:

```bash
git clone -b release https://github.com/dillonzq/LoveIt.git themes/LoveIt
```

{{< admonition warning "从 Git 仓库部署" >}}
Netlify, Vercel, Cloudflare Pages 和 GitHub Actions 等构建服务从你的网站仓库构建,
所以主题必须如上所示作为 Hugo 模块, 子模块或提交到仓库中的发布版本 .zip 文件存在于仓库中.
使用 Hugo 模块时, 构建服务上还需要安装 Go.
如果你用 `git clone` 把主题克隆到网站仓库的 `themes/` 目录中再提交,
Git 只会记录对这个嵌套仓库的引用, 而不包含它的文件.
这样网站在你的电脑上可以构建, 在构建服务上却会失败,
并报告 `template for shortcode "typeit" not found`
或 `found no layout file for "html" for kind "home"` 之类的错误.
如果已经提交了这样的克隆, 可以把它切换到 `release` 分支并改为子模块
(`git submodule add` 会复用已有的克隆, 并记录它当前检出的提交):

```bash
git -C themes/LoveIt fetch origin
git -C themes/LoveIt checkout -B release origin/release
git rm --cached themes/LoveIt
git submodule add -b release https://github.com/dillonzq/LoveIt.git themes/LoveIt
git commit -m "Add LoveIt as a submodule"
```

如果你在这个克隆中修改过主题, 请把你的提交推送到一个 fork, 并改用 fork 的 URL:
构建服务只能拉取子模块仓库中存在的提交.

使用 GitHub Actions 时, 还需要检出子模块 (为 `actions/checkout` 设置 `submodules: true`).
另外, 把构建服务使用的 Hugo 版本 (例如 Netlify 和 Vercel 上的 `HUGO_VERSION` 环境变量)
设为本主题支持的版本: 旧版本的 Hugo 也会报告同样的 `found no layout file` 警告.
{{< /admonition >}}

{{< admonition note "主题的兼容性" >}}

| LoveIt 分支或版本  |    支持的 Hugo 版本    |
|:--------------|:-----------------:|
| master(不稳定)   |     ≥ 0.163.0     |
| **0.4.X(推荐)** |     ≥ 0.146.0     |
| 0.3.X(过时)     | 0.128.0 - 0.145.0 |
| 0.2.X(过时)     | 0.68.0 - 0.127.0  |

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

{{< /admonition >}}

### 2.3 基础配置 {#basic-configuration}

在网站根目录编辑 `hugo.toml`。

```toml
baseURL = "http://example.org/"

# 更改使用 Hugo 构建网站时使用的默认主题
# 作为 Hugo 模块时为主题的模块路径, 主题位于 "themes/LoveIt" 目录时为 "LoveIt"
theme = "github.com/dillonzq/LoveIt"

# 网站标题
title = "我的全新 Hugo 网站"

defaultContentLanguage = "zh-cn"
# 网站语言 ["en", "zh-CN", "fr", "pl", ...]
locale = "zh-CN"
# 语言名称 ["English", "简体中文", "Français", "Polski", ...]
label = "简体中文"
# 是否包括中日韩文字
hasCJKLanguage = true

# 菜单配置
[menu]
  [[menu.main]]
    weight = 1
    identifier = "posts"
    # 你可以在名称 (允许 HTML 格式) 之前添加其他信息, 例如图标
    pre = ""
    # 你可以在名称 (允许 HTML 格式) 之后添加其他信息, 例如图标
    post = ""
    name = "文章"
    url = "/posts/"
    # 当你将鼠标悬停在此菜单链接上时, 将显示的标题
    title = ""
  [[menu.main]]
    weight = 2
    identifier = "tags"
    pre = ""
    post = ""
    name = "标签"
    url = "/tags/"
    title = ""
  [[menu.main]]
    weight = 3
    identifier = "categories"
    pre = ""
    post = ""
    name = "分类"
    url = "/categories/"
    title = ""

# Hugo 解析文档的配置
[markup]
  # 语法高亮设置 (https://gohugo.io/content-management/syntax-highlighting)
  [markup.highlight]
    # false 是必要的设置 (https://github.com/dillonzq/LoveIt/issues/158)
    noClasses = false
```

{{< admonition >}}
请像上面这样在 `hugo.toml` 中设置主题, 这样就不必为每条命令添加 `--theme` 选项.
{{< /admonition >}}

### 2.4 创建你的第一篇文章

文章存放在 `content/posts` 目录中. 创建一篇文章:

```bash
hugo new posts/first_post.md
```

打开 `content/posts/first_post.md`, 修改 `title`, 并在前置参数下方写一些内容.

其他页面 (例如关于页面) 存放在 `content/posts` 以外, 可以用 `hugo new about.md` 创建.
文件的存放位置参见 [内容组织](../theme-documentation-content#contents-organization).

{{< admonition >}}
新建的页面 (包括文章) 都是草稿 (`draft: true`), Hugo 不会把草稿构建到网站中. 要发布页面, 请在前置参数中设置 `draft: false`.
{{< /admonition >}}

### 2.5 在本地启动网站

启动本地服务器:

```bash
hugo server -D
```

打开 `http://localhost:1313`. `-D` (`--buildDrafts`) 参数使预览包含草稿.

![基本配置下的预览](basic-configuration-preview.zh-cn.png "基本配置下的预览")

{{< admonition tip >}}
保存文件后, 页面会自动刷新.
{{< /admonition >}}

{{< admonition >}}
本主题的一些特性使用了 Hugo 中的 `.Scratch`.
请添加 `--disableFastRender` 参数, 以便可靠地实时预览你正在编辑的页面:

```bash
hugo server -D --disableFastRender
```

{{< /admonition >}}

### 2.6 构建网站

准备好部署时, 构建网站:

```bash
hugo
```

Hugo 会把网站生成到 `public` 目录, 你可以把它部署在任何 Web 服务器上.

{{< admonition tip >}}
网站可以通过 [Netlify](https://gohugo.io/host-and-deploy/deploy-to-netlify/),
[GitHub Pages](https://gohugo.io/host-and-deploy/deploy-to-github-pages/), [AWS Amplify](https://gohugo.io/host-and-deploy/deploy-to-aws-amplify/),
[Render](https://gohugo.io/host-and-deploy/deploy-to-render/) 以及 [更多服务](https://gohugo.io/host-and-deploy/) 自动发布和托管.
使用 Hugo 模块时请按照这些指南在服务上安装 Go, 网站 [需要](#1-准备) Dart Sass 时还需要安装它.
{{< /admonition >}}

## 3 配置

### 3.1 网站配置 {#site-configuration}

下面的 `hugo.toml` 示例包含 [Hugo 全局配置](https://gohugo.io/configuration/)、[菜单配置](#basic-configuration)和主题参数。请按需选用，示例中的 Git、输出格式和固定链接等设置会改变网站行为。

请打开下面的代码块查看完整的示例配置 :(far fa-hand-point-down)::

```toml
baseURL = "http://example.org/"

# 更改使用 Hugo 构建网站时使用的默认主题
# 作为 Hugo 模块时为主题的模块路径, 主题位于 "themes/LoveIt" 目录时为 "LoveIt"
theme = "github.com/dillonzq/LoveIt"

# 网站标题
title = "我的全新 Hugo 网站"

defaultContentLanguage = "zh-cn"
# 网站语言 ["en", "zh-CN", "fr", "pl", ...]
locale = "zh-CN"
# 语言名称 ["English", "简体中文", "Français", "Polski", ...]
label = "简体中文"
# 是否包括中日韩文字
hasCJKLanguage = true

# 版权描述，仅仅用于 SEO
copyright = ""

# 是否使用 robots.txt
enableRobotsTXT = true
# 是否使用 git 信息
enableGitInfo = true
# 是否使用 emoji 代码
enableEmoji = true

# 分页配置
[pagination]
  disableAliases = false
  pagerSize = 10
  path = "page"

# 菜单配置
[menu]
  [[menu.main]]
    weight = 1
    identifier = "posts"
    # 你可以在名称 (允许 HTML 格式) 之前添加其他信息, 例如图标
    pre = ""
    # 你可以在名称 (允许 HTML 格式) 之后添加其他信息, 例如图标
    post = ""
    name = "文章"
    url = "/posts/"
    # 当你将鼠标悬停在此菜单链接上时, 将显示的标题
    title = ""
  [[menu.main]]
    weight = 2
    identifier = "tags"
    pre = ""
    post = ""
    name = "标签"
    url = "/tags/"
    title = ""
  [[menu.main]]
    weight = 3
    identifier = "categories"
    pre = ""
    post = ""
    name = "分类"
    url = "/categories/"
    title = ""

[params]
  # 网站默认主题样式 ["auto", "light", "dark"]
  defaultTheme = "auto"
  # 公共 git 仓库路径，仅在 enableGitInfo 设为 true 时有效
  gitRepo = ""
  # {{< version 0.1.1 >}} 哪种哈希函数用来 SRI, 为空时表示不使用 SRI
  # ["sha256", "sha384", "sha512", "md5"]
  fingerprint = ""
  # {{< version 0.2.0 >}} 日期格式
  dateFormat = "2006-01-02"
  # 网站标题, 用于 Open Graph 和 Twitter Cards, 仅在网站没有标题时使用
  title = ""
  # 网站描述, 用于 RSS, SEO, Open Graph 和 Twitter Cards
  description = "这是我的全新 Hugo 网站"
  # 页面没有图片时用于 Open Graph 和 Twitter Cards 的默认图片 (位于 "static/" 或 "assets/" 下的路径, 或者 URL)
  images = []

  # 作者配置
  [params.author]
    name = "xxxx"
    email = ""
    link = ""
    # {{< version 0.4.2 >}} 文章元信息中代替用户图标显示的作者头像 (位于 "static/" 或 "assets/" 下的路径, 或者 URL)
    avatar = ""
    # {{< version 0.4.3 >}} 结构化数据 (JSON-LD) 中作者的职位
    jobTitle = ""
    # {{< version 0.4.3 >}} 结构化数据 (JSON-LD) 中作者的个人主页 URL, 例如 GitHub, LinkedIn 或 Mastodon
    sameAs = []
    # {{< version 0.4.5 >}} 结构化数据 (JSON-LD) 中作者的其他名字, 例如昵称
    alternateName = ""

  # {{< version 0.4.3 >}} 其他作者, 在前置参数中用其键名引用, 例如 "author: alice" 或 "authors: [alice, bob]"
  # 选项与 params.author 相同 (email 除外)
  [params.authors.alice]
    name = "Alice"
    link = ""
    avatar = ""
    jobTitle = ""
    sameAs = []

  # 页面头部导航栏配置
  [params.header]
    # 桌面端导航栏模式 ["fixed", "normal", "auto"]
    desktopMode = "fixed"
    # 移动端导航栏模式 ["fixed", "normal", "auto"]
    mobileMode = "auto"
    # {{< version 0.2.0 >}} 页面头部导航栏标题配置
    [params.header.title]
      # LOGO 的 URL
      logo = ""
      # {{< version 0.4.5 changed >}} 标题名称, 未设置时使用网站标题; 设为空字符串则不显示
      # name = "我的全新 Hugo 网站"
      # 你可以在名称 (允许 HTML 格式) 之前添加其他信息, 例如图标
      pre = ""
      # 你可以在名称 (允许 HTML 格式) 之后添加其他信息, 例如图标
      post = ""
      # {{< version 0.2.5 >}} 是否为标题显示打字机动画
      typeit = false

  # 页面底部信息配置
  [params.footer]
    enable = true
    # {{< version 0.2.0 >}} 自定义内容 (支持 HTML 格式)
    custom = ''
    # {{< version 0.2.0 >}} 是否显示 Hugo 和主题信息
    hugo = true
    # {{< version 0.2.0 >}} 是否显示版权信息
    copyright = true
    # {{< version 0.2.0 >}} 是否显示作者
    author = true
    # 网站创立年份
    since = 2022
    # ICP 备案信息，仅在中国使用 (支持 HTML 格式)
    icp = ""
    # 许可协议信息 (支持 HTML 格式)
    license = ""

  # {{< version 0.2.0 >}} Section 页面配置
  [params.section]
    # {{< version 0.5.0 >}} section 页面列出页面的样式 ("archive", "summary", "simple", "cards" 或 "none")
    listStyle = "archive"
    # section 页面每页列出的页面数量
    paginate = 20
    # 日期格式 (月和日)
    dateFormat = "01-02"
    # RSS 条目数量
    rss = 10

  # {{< version 0.2.0 >}} List (目录或标签) 页面配置
  [params.list]
    # list 页面每页列出的页面数量
    paginate = 20
    # 日期格式 (月和日)
    dateFormat = "01-02"
    # RSS 条目数量
    rss = 10

  # {{< version 0.2.0 >}} 应用图标配置
  [params.app]
    # 当添加到 iOS 主屏幕或者 Android 启动器时的标题, 覆盖默认标题, 为空时使用网站标题
    title = ""
    # 是否隐藏网站图标资源链接
    noFavicon = false
    # 更现代的 SVG 网站图标, 可替代旧的 .png 和 .ico 文件
    svgFavicon = ""
    # 浅色主题下的浏览器主题色
    themeColor = "#ffffff"
    # {{< version 0.4.3 >}} 深色主题下的浏览器主题色
    themeColorDark = "#1b1c20"

  # {{< version 0.2.0 >}} 搜索配置
  [params.search]
    enable = false
    # {{< version 0.4.3 changed >}} 搜索引擎的类型 ["fuse", "algolia", "pagefind", "hugo"]
    type = "fuse"
    # 页面内容最长索引长度
    contentLength = 4000
    # 搜索框的占位提示语
    placeholder = ""
    # {{< version 0.2.1 >}} 最大结果数目
    maxResultLength = 10
    # {{< version 0.2.3 >}} 结果内容片段长度
    snippetLength = 30
    # {{< version 0.2.1 >}} 搜索结果中高亮部分的 HTML 标签
    highlightTag = "em"
    # {{< version 0.2.4 >}} 是否在搜索索引中使用基于 baseURL 的绝对路径
    absoluteURL = false
    [params.search.algolia]
      index = ""
      appID = ""
      searchKey = ""
    # {{< version 0.4.0 >}} {{< link "https://fusejs.io/api/options.html" "Fuse.js" >}} 选项
    [params.search.fuse]
      isCaseSensitive = false
      minMatchCharLength = 2
      findAllMatches = false
      location = 0
      threshold = 0.3
      distance = 100
      ignoreLocation = true # {{< version 0.4.3 changed >}} 在内容的任意位置匹配
    # {{< version 0.4.0 >}} {{< link "https://pagefind.app/" "Pagefind" >}} 配置
    [params.search.pagefind]
      # Pagefind 索引所在目录, 相对于 baseURL
      basePath = "/_pagefind/"

  # 首页配置
  [params.home]
    # {{< version 0.5.0 >}} {{< link "../theme-documentation-content#home-template" "首页模板" >}}:
    # "profile", "landing" 或你自己的模板名
    template = "profile"
    # {{< version 0.2.0 >}} RSS 条目数量
    rss = 10
    # 首页个人信息
    [params.home.profile]
      enable = true
      # Gravatar 邮箱，用于优先在首页显示的头像
      gravatarEmail = ""
      # 首页显示头像的 URL
      avatarURL = ""
      # {{< version 0.2.7 changed >}} 首页显示的网站标题 (支持 HTML 格式)
      title = ""
      # 首页显示的网站副标题 (允许 HTML 格式)
      subtitle = "这是我的全新 Hugo 网站"
      # 是否为副标题显示打字机动画
      typeit = true
      # {{< version 0.4.0 >}} 副标题下方显示的额外文本, 例如引用或简短介绍 (支持 HTML 格式)
      extra = ""
      # {{< version 0.4.0 >}} 是否以斜体显示额外文本
      extraItalic = true
      # {{< version 0.4.5 changed >}} 是否显示社交账号,
      # 也可以是要按顺序显示的账号列表, 例如 ["GitHub", "Email", "RSS"]
      social = true
      # {{< version 0.2.0 >}} 免责声明 (支持 HTML 格式)
      disclaimer = ""
    # 首页文章列表
    [params.home.posts]
      enable = true
      # {{< version 0.5.0 >}} 首页和首页 RSS 列出的栏目
      sections = ["posts"]
      # 首页每页显示文章数量
      paginate = 6

  # 作者的社交信息设置
  [params.social]
    GitHub = ""
    Linkedin = ""
    X = "" # {{< version 0.3.1 >}}
    Twitter = "" # {{< version 0.3.1 deprecated >}}
    Instagram = ""
    Facebook = ""
    Telegram = ""
    Medium = ""
    Gitlab = ""
    Youtubelegacy = ""
    Youtubecustom = ""
    Youtubechannel = ""
    Tumblr = ""
    Quora = ""
    Keybase = ""
    Pinterest = ""
    Reddit = ""
    Codepen = ""
    FreeCodeCamp = ""
    Bitbucket = ""
    Stackoverflow = ""
    Weibo = ""
    Odnoklassniki = ""
    VK = ""
    Flickr = ""
    Xing = ""
    Snapchat = ""
    Soundcloud = ""
    Spotify = ""
    Bandcamp = ""
    Paypal = ""
    Fivehundredpx = ""
    Mix = ""
    Goodreads = ""
    Lastfm = ""
    Foursquare = ""
    Hackernews = ""
    Kickstarter = ""
    Patreon = ""
    Steam = ""
    Twitch = ""
    Strava = ""
    Skype = "" # {{< version 0.4.3 deleted >}}
    Whatsapp = ""
    Zhihu = ""
    Douban = ""
    Wellfound = "" # {{< version 0.4.3 changed >}} 原名 Angellist, 原名仍然可用
    Slideshare = ""
    Jsfiddle = ""
    Deviantart = ""
    Behance = ""
    Dribbble = ""
    Wordpress = ""
    Vine = "" # {{< version 0.4.3 deleted >}}
    Googlescholar = ""
    Researchgate = ""
    Mastodon = ""
    Thingiverse = ""
    Devto = ""
    Gitea = ""
    XMPP = ""
    Matrix = ""
    Bilibili = ""
    Discord = ""
    DiscordInvite = ""
    Lichess = ""
    ORCID = ""
    Pleroma = ""
    Kaggle = ""
    MediaWiki = ""
    Plume = ""
    HackTheBox = ""
    RootMe = ""
    Malt = "" # {{< version 0.3.0 >}}
    TikTok = "" # {{< version 0.3.0 >}}
    TryHackMe = "" # {{< version 0.3.0 >}}
    Codeberg = "" # {{< version 0.3.0 >}}
    HuggingFace = "" # {{< version 0.3.1 >}}
    Threads = "" # {{< version 0.3.1 >}}
    LeetCode = "" # {{< version 0.3.1 >}}
    LeetCodeCN = ""
    Bluesky = "" # {{< version 0.3.1 >}}
    Email = ""
    Phone = ""
    RSS = "" # {{< version 0.2.0 >}}

  # {{< version 0.4.3 >}} 图片配置
  [params.image]
    # 内容图片 (Markdown 图片, image shortcode, 特色图片) srcset 中 WebP 副本的宽度 (像素), 从小到大;
    # 不小于图片宽度的值会合并为一个原始宽度的副本, 最大的宽度是副本宽度的上限;
    # src 使用不超过 1024 像素的最宽副本 (没有时使用最窄的副本); [] 关闭副本
    widths = [480, 768, 1024, 1440, 1920]
    # 这些图片的 sizes 属性, 告诉浏览器图片显示的宽度 ("" 使用主题内容栏的宽度)
    sizes = ""

  # {{< version 0.2.0 changed >}} 页面全局配置
  [params.page]
    # {{< version 0.2.0 >}} 是否在首页隐藏一篇文章
    hiddenFromHomePage = false
    # {{< version 0.2.0 >}} 是否在搜索结果中隐藏一个页面
    hiddenFromSearch = false
    # {{< version 0.4.3 >}} 是否要求搜索引擎不收录一个页面, 参考下面的 "搜索引擎和 robots.txt"
    hiddenFromSearchEngines = false
    # {{< version 0.4.5 >}} 是否在灯箱中打开内容中带链接的图片 (例如有标题的图片)
    lightbox = false
    # {{< version 0.2.0 >}} 是否使用 ruby 扩展语法
    ruby = true
    # {{< version 0.2.0 >}} 是否使用 fraction 扩展语法
    fraction = true
    # {{< version 0.2.0 >}} 是否使用 fontawesome 扩展语法
    fontawesome = true
    # {{< version 0.4.2 >}} 何时加载 Font Awesome 样式和字体 ["auto", true, false]
    # "auto": 仅在含有无法内联为 SVG 的图标 (例如 "fas fa-spinner fa-spin") 的页面加载;
    # true: 总是加载, 例如你自己的布局或脚本添加了 Font Awesome 类; false: 从不加载
    fontawesomeCSS = "auto"
    # 是否在文章页面显示原始 Markdown 文档链接
    linkToMarkdown = true
    # {{< version 0.5.0 >}} 编辑文章或文档源文件的链接, 例如 "https://github.com/me/site/edit/main/{path}",
    # 其中 {path} 是文件在网站中的路径, 例如 "content/posts/hello.md"; "" 表示不显示
    editURL = ""
    # {{< version 0.4.3 >}} 是否在文章中显示 "原文发布于" 及指向前置参数 canonicalURL 的链接
    linkToCanonical = true
    # {{< version 0.2.4 >}} 是否在 RSS 中显示全文内容
    rssFullText = false
    # {{< version 0.4.5 changed >}} 文章页面的分享按钮, 按顺序显示; [] 表示不显示. 可用的名称:
    # X, Threads, Facebook, Linkedin, Whatsapp, Viber, Pinterest, Tumblr, HackerNews, Reddit,
    # VK, Buffer, Xing, Line, Instapaper, Flipboard, Weibo, Blogger, Odnoklassniki, Evernote,
    # Trello, Diaspora, Mix, Telegram, Bluesky, Email, Douban, Qzone, Pinboard, WordPress
    share = ["X", "Threads", "Facebook", "HackerNews", "Line", "Weibo", "Diaspora", "Telegram"]
    # {{< version 0.2.0 >}} 目录配置
    [params.page.toc]
      # 是否使用文章和文档的目录, 其他页面需要在前置参数中设置 `toc: true`
      enable = true
      # {{< version 0.2.9 >}} 是否保持使用正文前面的静态目录
      keepStatic = false
      # 是否使侧边目录自动折叠展开
      auto = true
    # {{< version 0.2.0 >}} 代码配置
    [params.page.code]
      # 是否显示代码块的复制按钮
      copy = true
      # {{< version 0.5.0 >}} 是否在代码块的标题栏中显示语言图标
      icon = true
      # 代码行数超过此值时，默认折叠整个代码块
      maxShownLines = 50
      # {{< version 0.4.2 >}} 是否默认显示代码块的行号
      # 读者可以通过代码块标题栏中的按钮切换
      lineNos = false
      # {{< version 0.4.2 >}} 是否默认对代码块的长行自动换行
      # 读者可以通过代码块标题栏中的按钮切换
      wrap = false
    [params.page.code.render]
      # 是否渲染代码块中的 goat 图表
      goat = true
      # 是否渲染代码块中的 mermaid 图表
      mermaid = true
      # {{< version 0.5.0 >}} 是否将 echarts 代码块渲染为图表
      echarts = true
    # {{< version 0.4.2 >}} Mermaid 图表配置
    [params.page.mermaid]
      # mermaid 代码块和 shortcode 的渲染器 ["pele", "mermaid"]
      # "pele": 轻量的 {{< link "https://pele.run" Pele >}} 渲染器, 切换主题时只更新颜色而不重新渲染,
      # 但它的布局与 Mermaid 不同, 并且不支持 HTML 标签和点击回调
      # "mermaid": {{< link "https://mermaid.js.org" Mermaid >}} 库
      renderer = "pele"
    # {{< version 0.2.0 changed >}} {{< link "https://katex.org/" KaTeX >}} 数学公式
    [params.page.math]
      enable = false
      # {{< version 0.2.11 changed >}} 默认行内定界符是 $ ... $ 和 \( ... \)
      inlineLeftDelimiter = ""
      inlineRightDelimiter = ""
      # {{< version 0.2.11 changed >}} 默认块定界符是 $$ ... $$, \[ ... \],  \begin{equation} ... \end{equation} 和一些其它的函数
      blockLeftDelimiter = ""
      blockRightDelimiter = ""
      # KaTeX 插件 copy_tex
      copyTex = true
      # KaTeX 插件 mhchem
      mhchem = true
    # {{< version 0.2.0 >}} {{< link "https://docs.mapbox.com/mapbox-gl-js" "Mapbox GL JS" >}} 配置
    [params.page.mapbox]
      # Mapbox GL JS 的 access token
      accessToken = ""
      # 浅色主题的地图样式
      lightStyle = "mapbox://styles/mapbox/light-v11?optimize=true"
      # 深色主题的地图样式
      darkStyle = "mapbox://styles/mapbox/dark-v11?optimize=true"
      # 是否添加 {{< link "https://docs.mapbox.com/mapbox-gl-js/api#navigationcontrol" NavigationControl >}}
      navigation = true
      # 是否添加 {{< link "https://docs.mapbox.com/mapbox-gl-js/api#geolocatecontrol" GeolocateControl >}}
      geolocate = true
      # 是否添加 {{< link "https://docs.mapbox.com/mapbox-gl-js/api#scalecontrol" ScaleControl >}}
      scale = true
      # 是否添加 {{< link "https://docs.mapbox.com/mapbox-gl-js/api#fullscreencontrol" FullscreenControl >}}
      fullscreen = true
    # {{< version 0.4.0 >}} music shortcode 的配置, 平台歌曲通过 {{< link "https://github.com/metowolf/Meting" "Meting" >}} API 获取
    [params.page.music]
      # Meting API 地址, 支持 :server, :type, :id, :auth 和 :r 占位符
      api = "https://api.injahow.cn/meting/?server=:server&type=:type&id=:id&r=:r"
    # {{< version 0.2.0 changed >}} 评论系统设置
    [params.page.comment]
      enable = false
      # {{< version 0.4.3 >}} 页面使用的评论系统, 见下文 "每个页面一个评论系统"
      # 可选 "disqus", "gitalk", "telegram", "utterances",
      # "giscus", "waline", "twikoo", "mastodon", "comentario" 和 "remark42"; 为空时不显示评论
      type = ""
      # {{< link "https://disqus.com/" Disqus >}} 评论系统设置
      [params.page.comment.disqus]
        # Disqus 的 shortname，用来在页面中启用 Disqus 评论系统
        shortname = ""
      # {{< link "https://github.com/gitalk/gitalk" Gitalk >}} 评论系统设置
      # clientSecret 会公开在启用 Gitalk 的页面中, 参见下文的 "关于评论系统"
      [params.page.comment.gitalk]
        owner = ""
        repo = ""
        clientId = ""
        clientSecret = ""
      # {{< version 0.2.0 >}} {{< link "https://comments.app/" "Telegram Comments" >}} 评论系统设置
      [params.page.comment.telegram]
        siteID = ""
        limit = 5
        height = ""
        color = ""
        colorful = true
        dislikes = false
        outlined = false
      # {{< version 0.2.5 >}} {{< link "https://utteranc.es/" "utterances" >}} 评论系统设置
      [params.page.comment.utterances]
        # owner/repo
        repo = ""
        issueTerm = "pathname"
        label = ""
        lightTheme = "github-light"
        darkTheme = "github-dark"
      # giscus comment 评论系统设置 (https://giscus.app/zh-CN)
      [params.page.comment.giscus]
        # 你可以参考官方文档来使用下列配置
        repo = ""
        repoId = ""
        category = "Announcements"
        categoryId = ""
        # 为空时自动适配当前主题 i18n 配置
        lang = ""
        mapping = "pathname"
        reactionsEnabled = "1"
        emitMetadata = "0"
        inputPosition = "bottom"
        lazyLoading = false
        lightTheme = "light"
        darkTheme = "dark"
      # {{< version 0.3.1 >}} {{< link "https://waline.js.org/" "Waline" >}} 评论系统设置
      # {{< version 0.4.0 changed >}} 内置客户端为 Waline v3, 需要 v1.27.1 及以上的 Waline 服务端
      [params.page.comment.waline]
        serverURL = ""
        # 为空时自动适配当前主题 i18n 配置
        lang = ""
        # 表情预设, 为空时使用 Waline 的默认值
        emoji = []
        # {{< version 0.4.3 >}} {{< version 0.4.4 changed >}} 在文章末尾显示文章的浏览量, 读者接近评论区时由 Waline 服务端统计
        # 浏览量按解码后的页面路径查找, 与 Valine 的存储方式相同, 因此 Waline 服务端保留 Valine 的 Counter 表
        # (仍在 LeanCloud 中, 或与评论一起迁移) 时, 存储的 URL 与这些路径一致的页面会接着原来的计数;
        # 通过 ".../index.html" 访问的页面按这个路径计数, 而 Valine 会去掉 "index.html"
        pageview = false
      # {{< version 0.4.3 >}} {{< link "https://twikoo.js.org/" "Twikoo" >}} 评论系统设置, 见下文 "Twikoo 评论"
      [params.page.comment.twikoo]
        # Twikoo 服务端地址, 或腾讯云云开发环境的 ID
        envId = ""
        # 腾讯云云开发环境的地域, 例如 "ap-guangzhou", 为空时使用 Twikoo 的默认值
        region = ""
        # 为空时自动适配当前主题 i18n 配置
        lang = ""
        # {{< version 0.4.4 changed >}} 在文章末尾显示文章的浏览量, 由 Twikoo 服务端统计, 见下文 "Twikoo 评论"
        pageview = false
      # {{< version 0.4.2 >}} Mastodon (联邦宇宙) 评论系统设置, 见下文 "Mastodon 评论"
      [params.page.comment.mastodon]
        # 评论来源的帖子链接, 在每个页面的前置参数中设置
        url = ""
      # {{< version 0.4.3 >}} {{< link "https://comentario.app/" "Comentario" >}} 评论系统设置, 见下文 "Comentario 评论"
      [params.page.comment.comentario]
        # Comentario 服务器的地址, 它提供 "/comentario.js"
        url = ""
        # 为空时使用页面的语言
        lang = ""
        # 嵌套回复的最大层级, 1 表示不嵌套, 为 0 时使用 Comentario 的默认值 (10)
        maxLevel = 0
        # 实时显示新发表的评论
        liveUpdate = true
        # 使用主题的字体, 而不是 Comentario 的字体
        noFonts = true
        # 覆盖 Comentario 样式的样式表地址, 或设为 "false" 不加载 Comentario 的样式
        cssOverride = ""
      # {{< version 0.4.3 >}} {{< link "https://remark42.com/" "Remark42" >}} 评论系统设置, 见下文 "Remark42 评论"
      [params.page.comment.remark42]
        # Remark42 服务器的地址 (即其 REMARK_URL), 它提供 "/web/embed.mjs"
        host = ""
        # 站点 ID, 即服务器的 SITE, 为空时使用 Remark42 的默认值 "remark"
        siteId = ""
        # 为空时使用页面的语言
        locale = ""
        # 初始显示的顶层评论数, 为 0 时使用 Remark42 的默认值
        maxShownComments = 0
        # 允许读者通过邮件订阅回复
        showEmailSubscription = true
        # 允许读者通过 RSS 订阅评论
        showRssSubscription = true
        # 隐藏格式工具栏和预览按钮
        simpleView = false
        # 隐藏带有 Remark42 链接的页脚
        noFooter = false
    # {{< version 0.2.7 >}} 第三方库配置
    [params.page.library]
      [params.page.library.css]
        # someCSS = "some.css"
        # 位于 "assets/"
        # 或者
        # someCSS = "https://cdn.example.com/some.css"
      [params.page.library.js]
        # someJavascript = "some.js"
        # 位于 "assets/"
        # 或者
        # someJavascript = "https://cdn.example.com/some.js"
    # {{< version 0.2.10 changed >}} 页面 SEO 配置
    [params.page.seo]
      # 图片 URL
      images = []
      # 出版者信息
      [params.page.seo.publisher]
        name = ""
        logoUrl = ""

  # {{< version 0.2.5 >}} 打字动画配置
  [params.typeit]
    # 每一步的打字速度 (单位是毫秒)
    speed = 100
    # 光标的闪烁速度 (单位是毫秒)
    cursorSpeed = 1000
    # 光标的字符 (支持 HTML 格式)
    cursorChar = "|"
    # 打字结束之后光标的持续时间 (单位是毫秒, "-1" 代表无限大)
    duration = -1

  # 网站验证代码，用于 Google/Bing/Yandex/Pinterest/Baidu
  [params.verification]
    google = ""
    bing = ""
    yandex = ""
    pinterest = ""
    baidu = ""

  # {{< version 0.4.0 >}} 安全配置
  [params.security]
    # 当无法设置 HTTP 响应头时使用的 Content-Security-Policy meta 标签
    # https://content-security-policy.com/examples/meta/
    # {{< version 0.4.4 changed >}} 一条策略字符串, 或者页面可以扩展的指令表, 见下文 "Content-Security-Policy"
    contentSecurityPolicy = ""
    # {{< version 0.4.2 >}} <meta name="referrer"> 标签的引荐来源策略
    # 设置为 "no-referrer" 则完全不发送 Referer 请求头
    referrerPolicy = "strict-origin-when-cross-origin"
    # {{< version 0.4.2 >}} Mermaid 安全级别 ["strict", "loose"], 在 params.page.mermaid.renderer 为 "mermaid" 时使用
    # "loose" 允许图表中的点击事件和 HTML 标签
    mermaidSecurityLevel = "strict"

  # {{< version 0.2.10 >}} 网站 SEO 配置
  [params.seo]
    # 图片 URL
    image = ""
    # 缩略图 URL
    thumbnailUrl = ""

  # {{< version 0.2.0 >}} 网站分析配置
  [params.analytics]
    # 是否在文章页脚显示 GoatCounter 浏览量 (仅在设置了 goatCounter.code 时有效), 默认不设置
    enable = false
    # Google Analytics
    [params.analytics.google]
      id = ""
      # {{< version 0.3.1 >}} 是否遵循浏览器的 “Do Not Track” 设置
      respectDoNotTrack = false
    # Fathom Analytics
    [params.analytics.fathom]
      id = ""
      # 自行托管追踪器时的主机路径
      server = ""
    # Plausible Analytics
    [params.analytics.plausible]
      dataDomain = ""
    # Yandex Metrica
    [params.analytics.yandexMetrica]
      id = ""
    # {{< version 0.3.1 >}} GoatCounter Analytics
    [params.analytics.goatCounter]
      # 你的站点代码, 即 https://<code>.goatcounter.com 中的 code
      code = ""

  # {{< version 0.2.7 >}} Cookie 许可配置
  [params.cookieconsent]
    enable = false
    # {{< version 0.4.5 >}} "notice" 或 "opt-in", 参见 {{< link "#cookie-consent" "Cookie 许可" >}}
    mode = "notice"
    # {{< version 0.4.5 >}} 多少天后弹窗再次出现, 0 表示永不
    expires = 365
    # 弹窗的文本, 默认文本已翻译
    [params.cookieconsent.content]
      # 对于 "opt-in", 请像默认文本一样写成问题并列出服务名称
      message = ""
      # {{< version 0.4.5 changed >}} 文本后的链接文字及其 URL (例如隐私页面), 未设置 URL 时不显示
      link = ""
      href = ""
      # "notice" 的按钮
      dismiss = ""
      # {{< version 0.4.5 >}} "opt-in" 的按钮
      allow = ""
      deny = ""

  # {{< version 0.4.3 changed >}} 第三方库文件的 CDN 设置
  [params.cdn]
    # CDN 数据文件名称, 默认是 "" (使用主题自带的库文件)
    # ["jsdelivr.yml", "jsdelivr.fastly.yml", "jsdelivr.cloudflare.yml", "unpkg.yml"]
    # 位于主题的 "assets/data/cdn/" 目录
    # 可以在你的项目下相同路径存放你自己的数据文件:
    # "assets/data/cdn/"
    data = ""

# Hugo 解析文档的配置
[markup]
  # {{< link "https://gohugo.io/content-management/syntax-highlighting" "语法高亮设置" >}}
  [markup.highlight]
    codeFences = true
    guessSyntax = true
    lineNos = true
    lineNumbersInTable = true
    # false 是必要的设置
    # ({{< link "https://github.com/dillonzq/LoveIt/issues/158" >}})
    noClasses = false
  # Goldmark 是 Hugo 0.60 以来的默认 Markdown 解析库
  [markup.goldmark]
    [markup.goldmark.extensions]
      definitionList = true
      footnote = true
      linkify = true
      strikethrough = true
      table = true
      taskList = true
      typographer = true
    [markup.goldmark.renderer]
      # 是否在文档中直接使用 HTML 标签
      unsafe = true
  # 目录设置
  [markup.tableOfContents]
    startLevel = 2
    endLevel = 6

# 网站地图配置
[sitemap]
  changefreq = "weekly"
  filename = "sitemap.xml"
  priority = 0.5

# {{< link "https://gohugo.io/content-management/urls#permalinks" "Permalinks 配置" >}}
[Permalinks]
  # posts = ":year/:month/:contentbasename"
  posts = ":contentbasename"

# {{< link "https://gohugo.io/configuration/privacy/" "隐私信息配置" >}}
[privacy]
  # {{< version 0.3.1 changed >}} Google Analytics 相关隐私设置 (也能在 params.analytics.google 配置)
  [privacy.googleAnalytics]
    # ...
  [privacy.twitter]
    # ...
  [privacy.youtube]
    # ...

# {{< version 0.4.2 >}} llms.txt 的输出格式, 参见 [Markdown 输出和 llms.txt](#llms-txt)
[outputFormats.llms]
  baseName = "llms"
  mediaType = "text/plain"
  isPlainText = true
  notAlternative = true

# {{< version 0.4.5 >}} llms-full.txt 的输出格式, 参见 [Markdown 输出和 llms.txt](#llms-txt)
[outputFormats.llmsfull]
  baseName = "llms-full"
  mediaType = "text/plain"
  isPlainText = true
  notAlternative = true

# 用于 Hugo 输出文档的设置
[outputs]
  # {{< version 0.4.2 changed >}}
  home = ["HTML", "RSS", "JSON", "llms"]
  # "markdown" 是 Hugo 内置的输出格式, 用于生成页面的 .md 版本
  page = ["HTML", "markdown"]
  section = ["HTML", "RSS"]
  taxonomy = ["HTML", "RSS"]
```

{{< admonition >}}
请注意, 本文档其他部分将详细解释其中一些参数.
{{< /admonition >}}

#### 二级菜单 {#submenus}

{{< version 0.5.0 >}}

用 `parent` 把菜单项放到另一个菜单项下面, 它的值是上级菜单项的 `identifier`:

```toml
[[menu.main]]
  identifier = "docs"
  name = "文档"
  pageRef = "/docs"

[[menu.main]]
  parent = "docs"
  name = "安装"
  pageRef = "/docs/install"

[[menu.main]]
  identifier = "more"
  name = "更多"

[[menu.main]]
  parent = "more"
  name = "友链"
  pageRef = "/friends"
```

上级菜单项有链接时, 点击名称会打开链接, 点击旁边的箭头会展开子菜单. 没有链接时, 点击名称就会展开.
手机上的菜单会默认展开当前页面所在的子菜单.

菜单最多三级, 第三级直接列在它的上级下面, 更深的菜单项不会显示.
如果菜单中多出一个以 `parent` 的值命名的菜单项, 说明没有菜单项使用这个 `identifier`.

#### Hugo 的运行环境 {#environments}

`hugo server` 默认使用 `development`，`hugo` 默认使用 `production`。
主题只在 `production` 环境中启用评论系统、CDN、资源指纹和 `[params.analytics]` 下的配置。
{{< version 0.4.3 >}} 其他环境（包括 `staging`）下的页面会要求搜索引擎[不要收录](#robots)。

可以用 `hugo server -e production` 本地预览。另见[浏览量与 GA4 排查](#views-and-analytics)。

#### 编辑链接 {#edit-link}

{{< version 0.5.0 >}}

`params.page.editURL` 在文章和[文档](../theme-documentation-content#documentation)的页脚显示 "编辑此页" 链接:

```toml
[params.page]
  editURL = "https://github.com/me/site/edit/main/{path}"
```

`{path}` 是源文件相对于网站根目录的路径, 已包含 `content/` 和语言目录. 如果网站位于仓库的子目录中, 把子目录写在 `{path}` 前面.
其他托管平台的写法:

* GitLab: `https://gitlab.com/me/site/-/edit/main/{path}`
* Gitea 和 Forgejo: `https://codeberg.org/me/site/_edit/main/{path}`
* Bitbucket: `https://bitbucket.org/me/site/src/main/{path}?mode=edit`

大多数平台要求读者登录后才能编辑.

在文章的前置参数中设置 `editURL` 可以使用其他链接, 设为 `false` 则不显示.
源文件在网站目录之外的文章 (例如来自 Hugo Module 的文章) 不显示含 `{path}` 的链接, 可以在其前置参数中写完整链接.
对于 [内容适配器](https://gohugo.io/content-management/content-adapters/) 生成的文章, `{path}` 是适配器的 `_content.gotmpl` 文件的路径. 适配器可以在文章的 `params` 中设置 `editURL`.

#### 评论系统 {#comment-systems}

{{< admonition tip "每个页面一个评论系统" >}}
{{< version 0.4.3 changed >}}

每个页面只显示一个评论系统: `type` 指定的那个, 使用它自己部分中的配置.
其他评论系统的部分可以留在配置中, 它们不会被使用.
页面可以在前置参数中用 `comment.type` 选择其他评论系统,
`comment: false` (或 `comment` 下的 `enable: false`) 隐藏页面的评论.
`comment: true` 即使在网站配置中 `enable = false` 时也会在页面上显示评论.

```toml
[params.page.comment]
  enable = true
  type = "giscus"
  [params.page.comment.giscus]
    repo = "owner/repo"
    # ...
```

{{< version 0.4.4 changed >}} 评论系统在读者接近评论区时才加载, 因此提前离开的访问不会下载它.
打开指向某条评论的链接, 或者从 Gitalk, giscus 或 utterances 登录后返回时, 会立即加载.
如果你自己的脚本使用评论系统的库, 例如 `twikoo` 或 `Waline`, 需要自行加载它.

{{< version 0.5.0 deleted >}} 此前每个评论系统各自的 `enable` [不再有效](#deprecated-options): 请改为设置 `type`.
{{< /admonition >}}

{{< admonition warning "关于评论系统" >}}
新网站推荐使用 [giscus](https://giscus.app/zh-CN).
它把评论存储在 GitHub Discussions 中, 网站中不需要放置任何密钥.
以下内容核实于 2026 年 11 月 26 日.

**Gitalk**: 主题内置的是 Gitalk 1.8.0, 它通过 GitHub OAuth App 让访客登录.
你配置的 `clientSecret` 会写入每个启用 Gitalk 评论的页面,
任何人都可以在页面源代码中看到它.
访客登录时, Gitalk 1.x 还会通过第三方运营的 CORS 代理 (`cors-anywhere.azm.workers.dev`)
把登录 code 和这个密钥发送给 GitHub,
而主题没有提供修改该代理的选项.
[Gitalk 仓库](https://github.com/gitalk/gitalk) 现已将 1.x 版本标记为停止维护 (end-of-life).
如果继续使用 Gitalk, 请使用一个仅用于这些评论的 OAuth App.

**Commento**: {{< version 0.4.3 changed >}} 主题不再包含 Commento, `type = "commento"` 不显示评论, 构建时会输出警告.
主题此前从 commento.io 加载它的脚本, 而该网站已不再提供服务.
Commento 的一个仍在维护的分支 [Comentario](https://comentario.app/) (见下文 "Comentario 评论")
和 [Remark42](https://remark42.com/) (见下文 "Remark42 评论") 可以导入 Commento 的评论.

**Valine**: {{< version 0.4.3 changed >}} 主题不再包含 Valine, `type = "valine"` 不显示评论, 构建时会输出警告.
Valine 把评论存储在 [LeanCloud](https://docs.leancloud.cn/) 应用中,
而 LeanCloud [将于 2027 年 1 月 12 日关闭所有对外服务](https://docs.leancloud.cn/sdk/announcements/sunset-announcement/),
并表示此后会永久销毁留存的用户数据或对其进行匿名化处理.
请在此日期之前导出你的评论并迁移到其他评论系统:
[Twikoo](https://twikoo.js.org/) 和 [Waline](https://waline.js.org/migration/valine.html) 可以导入 Valine 的评论.

**Facebook 评论**: {{< version 0.4.3 changed >}} 主题不再包含 Facebook 评论, `type = "facebook"` 不显示评论, 构建时会输出警告.
Meta 已于 2026 年 2 月 10 日[停用评论插件](https://developers.facebook.com/docs/plugins/comments/),
此后它在其他网站上不再显示任何内容, Meta 也没有提供替代品.
请改用其他评论系统.
{{< /admonition >}}

{{< admonition tip "Twikoo 评论" >}}
{{< version 0.4.3 >}}

[Twikoo](https://twikoo.js.org/) 需要你自己部署的 Twikoo 服务端
(见 [Twikoo 文档](https://twikoo.js.org/backend.html)).
将 `envId` 设置为服务端的地址, 若服务端部署在腾讯云云开发上, 则设置为环境的 ID:

```toml
[params.page.comment]
  enable = true
  type = "twikoo"
  [params.page.comment.twikoo]
    envId = "https://twikoo.example.com"
    pageview = true
```

主题内置了 Twikoo 客户端, 使用 `assets/lib/twikoo/` 中的内置文件, 或从 `params.cdn.data` 配置的 CDN 加载它.
`envId` 不是 `http://` 或 `https://` 链接时, 主题会加载包含腾讯云云开发 SDK 的较大版本.
Twikoo 有页面语言的翻译 (英语, 简体中文, 繁体中文, 日语, 韩语, 越南语或印度尼西亚语) 时,
客户端使用页面的语言, 否则使用英语.
设置 `lang` 可以选择其他翻译, 例如 `zh-HK` 或 `uz-UZ`.
由站点提供的客户端从 `lib/twikoo/locales/` 导入英语和简体中文以外的翻译, 主题会一并部署这些文件.

设置 `pageview = true` 可以在文章末尾显示文章的浏览量.
浏览量由 Twikoo 服务端按页面路径统计, 显示的数字不含本次浏览.
{{< version 0.4.4 changed >}} 读者接近评论区, 评论加载时才计数, 不再在打开页面时计数.
在 `localhost` 上既不统计也不显示浏览量, 请在部署后的站点上查看.
另见[运行环境](#environments)和[浏览量与 GA4 排查](#views-and-analytics)。
{{< /admonition >}}

{{< admonition tip "Mastodon 评论" >}}
{{< version 0.4.2 >}}

设置 `type = "mastodon"` 后, 页面的评论就是 [Mastodon](https://joinmastodon.org/)
或其他支持 Mastodon API 的联邦宇宙服务器上一条帖子的公开回复.
先发布一条介绍该页面的帖子, 再在页面的前置参数中设置它的链接:

```yaml
comment:
  enable: true
  type: mastodon
  mastodon:
    url: https://mastodon.social/@user/113456789012345678
```

访客用自己的联邦宇宙账号回复这条帖子来发表评论, 页面上没有评论框.
评论区进入视野时, 访客的浏览器会从链接所在的服务器读取这条帖子和它的回复
(`/api/v1/statuses/:id` 和 `/api/v1/statuses/:id/context`),
因此该服务器能看到访客的 IP 地址.
只显示该服务器已知的公开和不公开列出的回复,
需要登录才能访问 API 的服务器无法使用.
回复内容经过 [DOMPurify](https://github.com/cure53/DOMPurify) 过滤,
主题使用 `assets/lib/dompurify/` 中的内置文件, 或从 `params.cdn.data` 配置的 CDN 加载它.
设置了 `params.fingerprint` 时, 指向内置版本的 CDN 链接 (`dompurify@<版本>/dist/purify.min.js`, 与主题的 CDN 数据文件相同) 会通过 SRI 与内置文件比对校验.
{{< /admonition >}}

{{< admonition tip "Comentario 评论" >}}
{{< version 0.4.3 >}}

[Comentario](https://comentario.app/) 是一个需要你自行部署的开源评论服务器,
可以导入 Commento, Disqus 和 WordPress 的评论.
先在 Comentario 管理界面中登记你的网站域名, 再设置服务器的地址:

```toml
[params.page.comment]
  enable = true
  type = "comentario"
  [params.page.comment.comentario]
    url = "https://comments.example.com"
```

主题从这个地址加载 `comentario.js`, 并在 `<comentario-comments>` 元素中显示评论,
因此每位访客的浏览器都会连接你的 Comentario 服务器.
Comentario 按页面 URL 的路径保存评论, 因此同一页面的不同语言版本各有各的评论.
元素的 `theme` 属性跟随网站的主题.
Comentario 3.18.0 及以上版本会在切换主题时立即重绘评论, 更早版本的服务器需要刷新页面后才显示新的主题.
`lang` 为空时, Comentario 使用页面的语言, 不支持该语言时使用英语.
地址不是服务器的 http(s) 地址 (或带有用户名, 查询参数或片段) 时, 构建时会输出警告, 页面不显示评论.
{{< /admonition >}}

{{< admonition tip "Remark42 评论" >}}
{{< version 0.4.3 >}}

[Remark42](https://remark42.com/) 是一个需要你自行部署的开源评论服务器 (1.17.0 及以上版本),
可以导入 Disqus, WordPress 和 Commento 的评论.
设置服务器的地址 (即其 `REMARK_URL`), 以及其 `SITE` (不是默认的 `remark` 时).
服务器设置了 `ALLOWED_HOSTS` 时, 其中须包含你网站的域名.

```toml
[params.page.comment]
  enable = true
  type = "remark42"
  [params.page.comment.remark42]
    host = "https://remark42.example.com"
    siteId = "remark"
```

主题从这个地址加载 `web/embed.mjs`, 它在 iframe 中显示评论,
因此每位访客的浏览器都会连接你的 Remark42 服务器.
Remark42 从 1.17.0 起提供 `web/embed.mjs`; 更早版本的服务器, 或只提供 `web/embed.js` 的代理或 CDN, 不会显示评论.
Remark42 按页面的永久链接保存评论, 因此同一页面的不同语言版本各有各的评论.
评论跟随网站的主题, 切换主题时也会立即切换.
`locale` 为空时, Remark42 使用页面的语言, 不支持该语言时使用英语.
地址不是服务器的 http(s) 地址 (或带有用户名, 查询参数或片段) 时, 构建时会输出警告, 页面不显示评论.
{{< /admonition >}}

#### Cookie 许可 {#cookie-consent}

{{< admonition tip "在统计脚本加载前征求同意" >}}
{{< version 0.4.5 >}}

默认情况下 (`mode = "notice"`), 小弹窗只提示读者网站使用 Cookies, 统计脚本会立即加载.
使用 `mode = "opt-in"` 时, 在读者点击 "允许" 之前, `[params.analytics]` 下的统计脚本都不会运行:

```toml
[params.cookieconsent]
  enable = true
  mode = "opt-in"
  [params.cookieconsent.content]
    # 自定义文本也应写成问题: 默认文本会列出服务名称, 例如 "本网站可以使用 Google Analytics 统计访问量吗? ..."
    message = ""
    # 文本后的链接, 设置 href 后显示
    href = "/privacy/"
```

* 弹窗只在加载统计脚本的页面 (production 环境) 显示. "拒绝" 和 "允许" 按钮外观相同, 弹窗还会列出每个服务的 Cookies, 保存时长和隐私政策.
* 在此之前, 统计脚本放在浏览器不会执行的 `<template>` 中.
* Google Analytics 以 [Consent Mode v2](https://developers.google.com/tag-platform/security/guides/consent) 启动, 只用于统计: 广告存储, 广告用户数据和广告个性化保持拒绝.
* 页脚的 "Cookie 设置" 链接以及其他指向 `#cookie-settings` 的链接会再次打开弹窗, 供读者更改选择. 不使用主题的页脚 (`params.footer.enable = false`) 时, 请在页面中添加这样的链接: 构建时会给出警告.
* "拒绝" 会删除统计 Cookies, 如果脚本已经在运行, 页面会重新加载. 选择对所有打开的标签页生效.
* 选择保存在浏览器的 `localStorage` 中. `expires` 天后, 弹窗会再次询问. 你添加了其他统计服务时, 弹窗也会再次询问之前已允许的读者.

请在隐私页面中说明这些服务收集的数据以及数据的去向: 主题无法知道这些.
弹窗不涉及评论, 嵌入的视频, 地图和你自己的脚本.
{{< /admonition >}}

#### CDN 和社交链接 {#cdn-and-social}

{{< admonition tip "关于 CDN 配置的技巧" >}}
{{< version 0.4.3 changed >}}

```toml
[params.cdn]
  # CDN 数据文件名称, 默认是 "" (使用主题自带的库文件)
  # ["jsdelivr.yml", "jsdelivr.fastly.yml", "jsdelivr.cloudflare.yml", "unpkg.yml"]
  data = ""
```

主题默认从你的网站提供主题自带的第三方库文件, 页面不会从 CDN 加载任何库.
将 `data` 设置为 `"jsdelivr.yml"` (或其他 CDN 数据文件) 可改为从 CDN 加载.
只有 `production` 环境会使用 CDN, 其他环境始终使用主题自带的库文件.
默认的 CDN 数据文件位于主题的 `assets/data/cdn/` 目录.
可以在你的项目下相同路径存放你自己的数据文件: `assets/data/cdn/`.
如果 `data` 指定的文件不存在, 构建时会输出警告, 并使用主题自带的本地文件.
{{< /admonition >}}

{{< admonition tip "关于社交链接配置的技巧" >}}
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

默认设置见主题的 `assets/data/social.yml`。文章底部的[分享按钮](#sharing-and-files)需要单独配置。
{{< /admonition >}}

![完整配置下的预览](complete-configuration-preview.zh-cn.png "完整配置下的预览")

### 3.2 网站图标, 网站清单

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

### 3.3 自定义样式 {#style-customization}

{{< version 0.5.0 changed >}}

把你的样式写在 **你的项目根目录** 的 `assets/css/custom.css` 中. 它们位于主题样式之后, 除了 Hugo 不需要其他工具.

主题的颜色, 字体和部分尺寸都是 CSS 变量, 完整列表见主题的 `assets/css/_core/_variables.css`. 只需设置要修改的变量, 深色主题的颜色写在 `[theme=dark]` 中:

```css
@import url("https://fonts.googleapis.com/css2?family=Fira+Mono:wght@400;700&display=swap");

:root {
  --code-font-family: "Fira Mono", "Source Code Pro", Menlo, Consolas, Monaco, monospace;
  --single-link-color: #a3425b;
}

[theme=dark] {
  --single-link-color: #ff9fb5;
}
```

{{< version 0.4.5 >}} 这些变量会随主题切换, 所以在你自己的样式中使用它们时, 不需要再为深色主题单独写规则:

```css
.my-note {
  color: var(--global-font-secondary-color);
  border: 1px solid var(--global-border-color);
}
```

固定的颜色会同时用于两种主题. 如果深色主题需要另一种颜色, 请添加 `[theme=dark]` 规则:

```css
.my-note {
  border-inline-start: 4px solid #c62f6c;

  [theme=dark] & {
    border-inline-start-color: #ff7aa8;
  }
}
```

* 请检查你设置的颜色的对比度. `--code-header-background-color` 这样的派生颜色不会跟随 `--code-background-color` 改变, 需要一起设置.
* 在禁用 JavaScript 的 `auto` 模式下, 页面会跟随系统, 但 `[theme=dark]` 规则不会生效. 如果要覆盖这种情况, 请在 `@media screen and (prefers-color-scheme: dark) { body:not([theme]) { ... } }` 中重复这些变量.
* Hugo 会展开嵌套规则并添加浏览器前缀, 所以旧浏览器也能识别你的样式.
* 对于 `assets/` 中的图片和字体, `url()` 使用相对于该文件的路径, 例如 `url("../images/background.png")`; 对于 `static/` 中的, 使用从域名根目录开始的路径, 例如 `url("/images/background.png")`; 如果网站位于 `/blog/`, 则是 `url("/blog/images/background.png")`.
* 如果要替换主题的某一部分样式, 请把对应的 `.css` 文件复制到网站的相同路径.

{{< admonition warning "已弃用: _override.scss 和 _custom.scss" >}}
{{< version 0.5.0 deprecated >}} `assets/css/_override.scss` 和 `assets/css/_custom.scss` 仍然有效, 但需要 [Dart Sass](https://gohugo.io/functions/css/sass/#dart-sass) 并会产生警告, 0.6.0 将移除它们.
参见 [把样式从 Sass 迁移到 CSS](#migrate-from-sass).
{{< /admonition >}}

#### 首页头像和文章宽度 {#avatar-and-width}

把头像放在网站的 `assets/avatar.jpg`，并在 `hugo.toml` 中设置以下选项。`gravatarEmail` 优先于本地头像，请留空。

```toml
[params.home.profile]
  enable = true
  gravatarEmail = ""
  avatarURL = "avatar.jpg"
```

再把下面的样式写入**网站**的 `assets/css/custom.css`。
首页显示文章列表时，头像默认宽 `6rem`，关闭列表时为 `8rem`。下面的规则同时覆盖这两种布局。

```css
.home .home-profile .home-avatar img {
  width: 7rem;
  height: 7rem;
  object-fit: cover;
  border-radius: 1rem;
}

.page.single:not(.landing) {
  --page-width: 70%;
  --page-max-width: 1200px;
}
```

把 `border-radius` 改为 `0` 可显示方形头像，改为 `50%` 则显示圆形头像。
{{< version 0.5.0 >}} `--page-width` 和 `--page-max-width` 设置页面的宽度。上面的例子只改变文章和其他单页的宽度，要改变所有页面，请在 `:root` 上设置。落地页有自己的宽度，请在 `.page.landing` 上设置。
`--page-width` 只用于宽度超过 960px 的屏幕，页面旁边需要给目录留出位置。更窄的屏幕仍使用主题的响应式宽度。

### 3.4 自定义模板 {#template-customization}

{{< version 0.5.0 >}}

要在页面中加入自己的 HTML, 不需要复制主题的模板. 在 **你的项目根目录** 的 `layouts/_partials/custom/` 中创建下面的任意文件即可:

| 文件 | 内容出现的位置 | 生效页面 | 适用场景 |
|:---- |:-------------- |:-------- |:-------- |
| `head-end.html` | `<head>` 的末尾 | 除重定向页外的所有页面 | 主题没有内置的统计或聊天脚本, 额外的 `<meta>` 标签 |
| `content-begin.html` | 目录之后, 紧挨正文之前 | 文章, 其他单页和[落地页](../theme-documentation-content#landing-pages) | 过期提醒, 公告, 系列文章说明 |
| `content-end.html` | 紧接正文之后, 在文章的许可协议和标签之前 | 同上 | 赞赏按钮, 公众号二维码, 相关文章 |
| `footer-begin.html` | 页脚的开头, 在 `params.footer.custom` 之前 | 显示页脚的页面 | 友情链接, 徽章, 随页面变化的内容. 只有一行固定内容时, 用 `params.footer.custom` 即可 |

下图中的蓝色部分是它们在文章页中的位置:

{{< style `
display: grid;
gap: 0.75rem;
max-width: 30rem;
margin: 1rem 0;
color: var(--global-font-secondary-color);
font-size: 0.875rem;
div { display: grid; gap: 0.5rem; padding: 0.75rem; background-color: var(--code-background-color); border-radius: 0.5rem; }
div div, p, span { margin: 0; padding: 0.375rem 0.75rem; background-color: var(--global-background-color); border-radius: 0.375rem; }
div div { padding-bottom: 0.75rem; }
div div span { padding: 0; }
p::after { content: ""; display: block; height: 3.5rem; margin: 0.5rem 0; background: repeating-linear-gradient(var(--table-thead-color) 0 0.5rem, transparent 0.5rem 1rem); }
b { padding: 0.375rem 0.75rem; color: var(--single-link-color); font-family: var(--code-font-family); background-color: var(--admonition-note-background-color); border: 1px dashed; border-radius: 0.375rem; }
` >}}
<div>&lt;head&gt;
  <span>标题, meta 标签</span>
  <b>head-end.html</b>
</div>
<div>&lt;body&gt;
  <span>页面头部</span>
  <span>文章标题, 目录</span>
  <b>content-begin.html</b>
  <p>正文</p>
  <b>content-end.html</b>
  <span>许可协议, 标签, 评论</span>
  <div>页脚
    <b>footer-begin.html</b>
    <span>params.footer.custom, 版权</span>
  </div>
</div>
{{< /style >}}

这些文件是 [Hugo 模板](https://gohugo.io/templates/introduction/), 其中的 `.` 是当前页面. 例如, 这个 `content-begin.html` 会在发布超过一年的文章中显示提醒:

```go-html-template
{{ if and (eq .Type "posts") .PublishDate (lt .PublishDate (now.AddDate -1 0 0)) }}
  <div class="content">
    {{ .RenderString (dict "display" "block") "> [!WARNING]\n> 本文发布已超过一年, 内容可能已经过时." }}
  </div>
{{ end }}
```

这个 `head-end.html` 加载一个脚本, `defer` 让它在页面解析完成后运行:

```html
<script defer src="https://example.com/widget.js" data-id="my-site"></script>
```

* `<div class="content">` 让你的 HTML 使用正文的样式, 提示框需要它. 按钮等有自己样式的元素不要放在里面.
* 除落地页外, 首页和栏目页没有 `content-begin.html` 和 `content-end.html`: 请直接写在它们的 `_index.md` 中. 只显示正文的栏目可以使用单页的布局: 在它的 `_index.md` 中设置 `layout: single`, 写在 `cascade` 下则对其子栏目和页面同样生效.
* 除 `head-end.html` 外, `<i class="fas fa-heart"></i>` 这样的 Font Awesome 图标会转为内联 SVG. 带有 `fa-spin` 等修饰或 `title` 等属性的图标需要在 `[params.page]` 中设置 `fontawesomeCSS = true`.
* 灯箱只能打开正文中的图片, Mermaid 图表和数学公式等在 `footer-begin.html` 中可能无法显示. 标题的 ID 不要与正文中的重复.
* 搜索, RSS 和 Markdown 输出不包含这些内容.
* [Cookie 许可](#cookie-consent) 不会控制你在这里添加的脚本. 如果设置了 [Content-Security-Policy](#csp), 请允许它们的来源.
* 如果你的网站复制了 `baseof.html`, `single.html`, `posts/single.html` 或 `_partials/footer.html`, 请从主题的版本中补上对这些文件的调用.

### 3.5 Markdown 输出和 llms.txt {#llms-txt}

{{< version 0.4.2 >}}

使用 Hugo 内置的 `markdown` 输出格式, 每个页面在 `index.html` 旁边还会生成一个 `index.md`:

```toml
[outputs]
  page = ["HTML", "markdown"]
```

有这个输出的每个页面都会在 `<head>` 中用 `<link rel="alternate" type="text/markdown">` 链接它的 Markdown 版本, 工具和 LLM 爬虫无需解析页面就能找到它.
`[params.page]` 中的 `linkToMarkdown` 还会在文章底部显示指向它的链接.

主题还提供了一个默认的 [llms.txt](https://llmstxt.org/) 模板 `layouts/home.llms.txt`.
要生成 `/llms.txt`, 在你的 [网站配置](#site-configuration) 中定义 `llms` 输出格式, 并把它加入 `home` 的 outputs:

```toml
[outputFormats.llms]
  baseName = "llms"
  mediaType = "text/plain"
  isPlainText = true
  notAlternative = true

[outputs]
  home = ["HTML", "RSS", "JSON", "llms"]
  page = ["HTML", "markdown"]
```

`llms.txt` 以网站标题和 `[params]` 中的 `description` 开头.
它先在以网站语言显示的 "页面" 标题下列出不属于任何章节的页面, 再在以章节标题为标题的小节下列出每个顶级章节的页面, 包括嵌套章节中的页面.
每个页面有 Markdown 版本时链接到 Markdown 版本, 否则链接到 HTML 页面, 并附上其前置参数中的 `description`.
对搜索隐藏的页面 (`hiddenFromSearch`), {{< version 0.4.5 >}} 对搜索引擎隐藏的页面 (`hiddenFromSearchEngines`) 以及两者都不生成的页面不会列出.
多语言网站的每种语言各有一个 `llms.txt`, 位于该语言的根目录, 例如 `/zh-cn/llms.txt`.
每个页面都会用 `<link rel="describedby">` 链接其语言的 `llms.txt`.

要修改内容, 把主题的 `layouts/home.llms.txt` 复制到你项目的 `layouts/home.llms.txt` 再编辑.

{{< version 0.4.5 changed >}} 页面的 Markdown 版本以标题, `description`, `URL` (HTML 页面, 否则为 Markdown 版本本身), 不同时的 `canonicalURL` 和日期开头, 然后是页面内容.
内容中的链接保持原样: 相对链接相对于页面的 `URL` 解析.
主题的 shortcode 会渲染为 Markdown:
`admonition` 变为以粗体标题开头的引用,
{{< version 0.5.0 >}} `tabs` 变为各选项卡的粗体标题和内容,
{{< version 0.5.0 >}} `cards` 变为带说明的链接列表,
{{< version 0.5.0 >}} `steps` 变为其中的内容,
{{< version 0.5.0 >}} `code` 变为带标题的围栏代码块,
{{< version 0.5.0 >}} `icon` 变为它的 label, 没有时不输出,
`image` 变为 Markdown 图片, 标题 (caption) 在其后,
`link` 和 `person` 变为 Markdown 链接,
`highlight`, `mermaid`, {{< version 0.5.0 changed >}} `echarts` 和带 `code` 的 `typeit` 变为围栏代码块,
`bilibili`, `gist`, `mapbox`, `music` 和 `version` 变为链接,
`raw`, `style` 和 `typeit` 保留其内容,
`script` 不输出任何内容.
shortcode 中的链接和图片使用绝对 URL.
没有 Markdown 模板的 shortcode, 例如 Hugo 内置的 `figure` 和 `youtube` 或你自己的 shortcode, 会渲染为 HTML.
要把你自己的 shortcode 渲染为 Markdown, 在它的 HTML 模板旁边添加 `layouts/_shortcodes/<name>.md`, 并为 `llms-full.txt` 添加 `<name>.llmsfull.txt`.

{{< version 0.4.5 >}} `llms-full.txt` 按相同顺序包含 `llms.txt` 列出的每个页面的 Markdown 版本, 供只读取一个文件的工具使用.
要生成 `/llms-full.txt`, 定义 `llmsfull` 输出格式, 并把它加入 `home` 的 outputs:

```toml
[outputFormats.llmsfull]
  baseName = "llms-full"
  mediaType = "text/plain"
  isPlainText = true
  notAlternative = true

[outputs]
  home = ["HTML", "RSS", "JSON", "llms", "llmsfull"]
```

其中每个页面以其 `URL` 开头, 页面的相对链接相对于它解析.
`llms.txt` 会在 "Full content" 标题下链接它.
要修改它, 把主题的 `layouts/home.llmsfull.txt` 复制到你的项目中.
两个文件都列出 `layouts/_partials/function/llms-pages.html` 中的页面: 要在两者中都排除某些页面, 请覆盖该 partial, 而不是 `home.llms.txt`.

{{< admonition warning "删除旧的 Markdown 输出设置" >}}
基于早期版本示例的网站配置用下面的设置生成 `.md` 文件:

```toml
[mediaTypes]
  [mediaTypes."text/plain"]
    suffixes = ["md"]

[outputFormats.MarkDown]
  mediaType = "text/plain"
  isPlainText = true
  isHTML = false
```

在加入 `llms` 输出格式之前删除这两项, 并在 `page` 的 outputs 中使用 `markdown`.
否则 `text/plain` 文件会以 `.md` 结尾: Hugo 会查找 `home.llms.md` 而不生成 `llms.txt`, 并且再也找不到页面的 Markdown 模板.
{{< /admonition >}}

### 3.6 搜索引擎和 robots.txt {#robots}

{{< version 0.4.3 >}}

在 `production` 以外的[运行环境](https://gohugo.io/methods/hugo/environment/)中, 例如使用 `hugo --environment staging` 构建的预发布网站,
每个页面和别名重定向页面都有 `<meta name="robots" content="noindex, nofollow">`,
这样抓取了预览部署的搜索引擎会把它排除在搜索结果之外.
只把 `production` 环境的构建结果部署为公开网站. Hugo 默认在 `production` 环境中构建.

{{< admonition warning "搜索引擎必须能够抓取页面" >}}
搜索引擎只有在可以抓取一个页面时才能看到它的 `noindex` meta 标签.
主题的 `robots.txt` 允许爬虫抓取所有页面, 在 `production` 以外的环境中也是如此; 对一个页面使用 `Disallow` 规则反而可能让它的 URL 留在搜索结果中.
必须保密的预览需要在托管平台上使用密码或其他身份验证: `noindex` 只能把公开的页面排除在搜索结果之外.
这个 meta 标签也不覆盖图片和 PDF 等文件; 对于必须排除在搜索结果之外的公开文件, 请让托管平台发送 `X-Robots-Tag: noindex` 响应头.
{{< /admonition >}}

在 `production` 环境中, front matter 中设置了 `hiddenFromSearchEngines: true` 的页面会有 `<meta name="robots" content="noindex">`, 并且不会出现在 `sitemap.xml` 中, 包括其翻译页面的 `hreflang` 备用链接.
在 `[params.page]` 中设置 `hiddenFromSearchEngines = true` 可以默认隐藏所有页面, 然后在页面的 front matter 中设置 `hiddenFromSearchEngines: false` 重新显示这个页面.
front matter 中设置了 `sitemap.disable: true` 的页面在 `sitemap.xml` 中没有自己的条目, 但和 Hugo 一样, 仍然可能作为其翻译页面的备用链接出现.

在 `enableRobotsTXT = true` 时, `robots.txt` 允许所有爬虫.
在 `production` 环境中, 它还会链接 `baseURL` 下以[站点地图配置](https://gohugo.io/configuration/sitemap/)中的 `filename` (默认为 `sitemap.xml`) 命名的站点地图.
爬虫只读取主机根目录下的 `robots.txt`: 如果 `baseURL` 带有路径, 例如 `https://example.org/project/`, 请把规则和 `Sitemap` 行放到主机根目录的 `robots.txt` 中.
如果要添加你自己的规则, 或者在关闭站点地图后删除 `Sitemap` 行, 把主题的 `layouts/robots.txt` 复制到你项目的 `layouts/robots.txt` 并编辑它.

### 3.7 Content-Security-Policy {#csp}

{{< version 0.4.4 >}}

当你的托管服务无法发送 `Content-Security-Policy` 响应头时, 主题可以把策略写入每个页面的 [meta 标签](https://content-security-policy.com/examples/meta/).
`[params.security]` 中字符串形式的 `contentSecurityPolicy` 是整个网站的一条策略.
有些页面需要的比其他页面多, 例如需要 `'wasm-unsafe-eval'` 的 WebAssembly 演示页面, 或者调用某个 API 的页面.
为了只在这些页面上允许, 可以把 `contentSecurityPolicy` 设为一个指令表, 并在页面的前置参数中为指令添加来源:

```toml
[params.security.contentSecurityPolicy]
  default-src = ["'self'"]
  script-src = ["'self'", "'unsafe-inline'"]
  upgrade-insecure-requests = true
```

```yaml
security:
  contentSecurityPolicy:
    script-src: ["'wasm-unsafe-eval'"]
    connect-src: ["'self'", "https://api.example.com"]
```

这个页面的策略就是 `connect-src 'self' https://api.example.com; default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'; upgrade-insecure-requests`, 其他页面使用网站的策略.

* 一条指令是一个来源列表, 每项一个来源, 或者 `true` 表示没有来源的指令, 例如 `upgrade-insecure-requests`. `false` 去掉一条指令, 例如在某个语言的配置中, Hugo 会把它与网站的指令表合并. 去掉一条指令可能会放开更多内容: 没有 `object-src 'none'` 时, 浏览器对它使用 `default-src`.
* 页面只能添加来源和指令, 不能去掉指令或代替策略. 前置参数中用字符串或 `false` 代替指令表, 或者某条指令为 `false` 或无效时, 会给出警告并被忽略: 页面保持网站的策略以及其他有效的添加.
* `webrtc` 和 `report-to` 只接受一个值. 网站没有设置时页面可以设置它们, 但与网站不同的值会给出警告并被忽略.
* 页面添加了网站没有设置的指令时, 和任何策略一样, 它在这个页面上代替回退的指令: 没有 `connect-src` 时, 浏览器对它使用 `default-src`, 有了它, 就只使用它自己的来源. 请列出页面需要的所有来源, 例如上面例子中的 `'self'`. 一条指令有了其他来源后会去掉 `'none'`.
* 网站配置中名称未知的指令 (例如 `default_src`) 或格式错误的来源 (例如一项中有两个来源) 会使构建失败: 忽略一条指令可能会允许超出你预期的内容. 主题不检查值本身: 浏览器会忽略拼写错误的值, 例如 `'selff'`, 并在控制台中报告.
* meta 标签不能设置 `frame-ancestors`, `report-uri` 和 `sandbox`, 浏览器会忽略它们. 主题会给出警告并从指令表中去掉它们, 策略字符串则保持原样; 如果需要, 请通过响应头发送.
* `hugo server` 会把实时重载的 WebSocket 添加到 `connect-src`, 允许任意端口 (例如 `ws://localhost:*`), 因此 `--liveReloadPort` 也能使用. 没有 `connect-src` 时, 它会添加一条包含 `default-src` 的来源和该 WebSocket 的 `connect-src`. 这需要指令表: 策略字符串会原样使用, 如果浏览器需要, 请自行在其中允许该 WebSocket.

meta 标签只能让策略更严格. 如果托管服务同时发送 `Content-Security-Policy` 响应头, 浏览器会同时执行两者, 页面不能放开响应头阻止的内容.
策略必须允许主题和你的配置加载的内容, 例如 CDN 的脚本和样式, 网站分析和评论系统.

## 4 多语言和 i18n

**LoveIt** 主题完全兼容 Hugo 的多语言模式, 并且支持在网页上切换语言.

{{< version 0.4.4 >}} 如果一个页面发布了至少两种语言的 HTML 版本, 每个版本的 `<head>` 都会包含指向所有语言版本的 `hreflang` 链接, 包括自身.
对搜索引擎隐藏的页面和 `canonicalURL` 指向其他地址的副本不计入版本数, 也不会出现在这些链接中.
如果其中有 `defaultContentLanguage` 指定的默认语言版本, `x-default` 链接会指向该版本.

首页、栏目、标签和分类列表分页后, 每一页的规范网址和 `og:url` 都指向当前页.
不同语言的同一页码可能列出不同的页面, 因此仅第一页包含 `hreflang` 链接.

如果只想调整每页篇数, 首页请设置 `params.home.posts.paginate`, 栏目请设置 `params.section.paginate`, 标签和分类列表请设置 `params.list.paginate`.
这些设置会保留主题的筛选和分组规则.

Hugo 会缓存首次调用 `.Paginate` 的结果. 如果你覆盖了列表模板, 请在 `paginate` 块中对自定义集合分页, 以便 Hugo 在渲染 `<head>` 时获取当前页码.
假设集合名为 `$pages`, 用 `{{ .Scratch.Set "loveit.pager" (.Paginate $pages 20) }}` 保存分页器, 在 `content` 块中用 `.Scratch.Get "loveit.pager"` 取出并复用.
其中 `20` 是每页篇数. 如果省略, Hugo 会使用 `pagination.pagerSize`, 而不是上述主题设置.
自定义首页时, 如需沿用主题的显示规则, 请保留 `layouts/_partials/function/paginate.html` 中对 `params.home.posts.enable` 和 `hiddenFromHomePage` 的检查. 使用 `home/posts.html` 模块的[首页模板](../theme-documentation-content#home-template)不需要这些步骤. 如果文章列表上方有内容读取 `.Paginator`, 请在模板开头写 `{{ $posts := partial "home/posts.html" . }}`, 并在显示文章的位置输出 `{{ $posts }}`.
标签和分类详情页, 以及使用 `archive` [列表样式](../theme-documentation-content#section-pages) 的栏目, 遍历的是 `.PageGroups`, 因此请在分页前用 `.GroupByDate "2006"` 将集合按年分组. 如果使用未分组的集合, 请在 `content` 块中改为遍历 `.Pages`.

如果你覆盖了 `layouts/baseof.html`, 请保留 `paginate` 块、紧随其后的网址计算逻辑, 以及模板开头和结尾清理分页状态的代码.

![语言切换](language-switch.gif "语言切换")

### 4.1 兼容性 {#language-compatibility}

| 语言                       | Hugo 代码 | HTML `lang` 属性 |        主题文档         |
|:---------------------------|:---------:|:----------------:|:-----------------------:|
| 英语                       |   `en`    |       `en`       | :(far fa-check-square): |
| 简体中文                   |  `zh-cn`  |     `zh-CN`      | :(far fa-check-square): |
| 繁体中文                   |  `zh-tw`  |     `zh-TW`      |    :(far fa-square):    |
| 法语                       |   `fr`    |       `fr`       |    :(far fa-square):    |
| 波兰语                     |   `pl`    |       `pl`       |    :(far fa-square):    |
| 葡萄牙语(巴西)             |  `pt-br`  |     `pt-BR`      |    :(far fa-square):    |
| 意大利语                   |   `it`    |       `it`       |    :(far fa-square):    |
| 西班牙语                   |   `es`    |       `es`       |    :(far fa-square):    |
| 德语                       |   `de`    |       `de`       |    :(far fa-square):    |
| 塞尔维亚语                 |   `sr`    |       `sr`       |    :(far fa-square):    |
| 俄语                       |   `ru`    |       `ru`       |    :(far fa-square):    |
| 罗马尼亚语                 |   `ro`    |       `ro`       |    :(far fa-square):    |
| 越南语                     |   `vi`    |       `vi`       |    :(far fa-square):    |
| 阿拉伯语                   |   `ar`    |       `ar`       |    :(far fa-square):    |
| 加泰罗尼亚语               |   `ca`    |       `ca`       |    :(far fa-square):    |
| 泰语                       |   `th`    |       `th`       |    :(far fa-square):    |
| 泰卢固语                   |   `te`    |       `te`       |    :(far fa-square):    |
| 印尼语                     |   `id`    |       `id`       |    :(far fa-square):    |
| 土耳其语                   |   `tr`    |       `tr`       |    :(far fa-square):    |
| 韩语                       |   `ko`    |       `ko`       |    :(far fa-square):    |
| 印地语                     |   `hi`    |       `hi`       |    :(far fa-square):    |
| 荷兰语                     |   `nl`    |       `nl`       |    :(far fa-square):    |
| 孟加拉语                   |   `bn`    |       `bn`       |    :(far fa-square):    |
| 日语 {{< version 0.3.1 >}} |   `ja`    |       `ja`       |    :(far fa-square):    |
| 瑞典语 {{< version 0.3.1 >}} |   `sv`    |       `sv`       |    :(far fa-square):    |
| 乌克兰语 {{< version 0.3.0 >}} |   `uk`    |       `uk`       |    :(far fa-square):    |

### 4.2 基本配置

学习了 [Hugo如何处理多语言网站](https://gohugo.io/content-management/multilingual) 之后, 请在 [站点配置](#site-configuration) 中定义你的网站语言.

例如, 一个支持英语, 中文和法语的网站配置:

```toml
# 设置默认的语言 ["en", "zh-cn", "fr", "pl", ...]
defaultContentLanguage = "zh-cn"

[languages]
  [languages.en]
    weight = 1
    title = "My New Hugo Site"
    locale = "en"
    label = "English"
    [[languages.en.menu.main]]
      weight = 1
      identifier = "posts"
      pre = ""
      post = ""
      name = "Posts"
      url = "/posts/"
      title = ""
    [[languages.en.menu.main]]
      weight = 2
      identifier = "tags"
      pre = ""
      post = ""
      name = "Tags"
      url = "/tags/"
      title = ""
    [[languages.en.menu.main]]
      weight = 3
      identifier = "categories"
      pre = ""
      post = ""
      name = "Categories"
      url = "/categories/"
      title = ""

  [languages.zh-cn]
    weight = 2
    title = "我的全新 Hugo 网站"
    locale = "zh-CN"
    label = "简体中文"
    hasCJKLanguage = true
    [[languages.zh-cn.menu.main]]
      weight = 1
      identifier = "posts"
      pre = ""
      post = ""
      name = "文章"
      url = "/posts/"
      title = ""
    [[languages.zh-cn.menu.main]]
      weight = 2
      identifier = "tags"
      pre = ""
      post = ""
      name = "标签"
      url = "/tags/"
      title = ""
    [[languages.zh-cn.menu.main]]
      weight = 3
      identifier = "categories"
      pre = ""
      post = ""
      name = "分类"
      url = "/categories/"
      title = ""

  [languages.fr]
    weight = 3
    title = "Mon nouveau site Hugo"
    locale = "fr"
    label = "Français"
    [[languages.fr.menu.main]]
      weight = 1
      identifier = "posts"
      pre = ""
      post = ""
      name = "Postes"
      url = "/posts/"
      title = ""
    [[languages.fr.menu.main]]
      weight = 2
      identifier = "tags"
      pre = ""
      post = ""
      name = "Balises"
      url = "/tags/"
      title = ""
    [[languages.fr.menu.main]]
      weight = 3
      identifier = "categories"
      pre = ""
      post = ""
      name = "Catégories"
      url = "/categories/"
      title = ""
```

然后, 对于每个新页面, 将语言代码附加到文件名中.

单个文件 `my-page.md` 需要分为三个文件:

* 英语: `my-page.en.md`
* 中文: `my-page.zh-cn.md`
* 法语: `my-page.fr.md`

{{< admonition >}}
请注意, 菜单中仅显示翻译的页面. 它不会替换为默认语言内容.
{{< /admonition >}}

{{< admonition tip >}}
也可以使用 [前置参数](https://gohugo.io/content-management/multilingual#translate-your-content) 来翻译网址.
{{< /admonition >}}

### 4.3 修改默认的翻译字符串

翻译字符串用于在主题中使用的常见默认值.
目前提供[一些语言](#language-compatibility)的翻译, 但你可能自定义其他语言或覆盖默认值.

要覆盖默认值, 请在你项目的 i18n 目录 `i18n/<languageCode>.toml` 中创建一个新文件，并从主题的 `i18n/en.toml` 中获得提示.

另外, 由于你的翻译可能会帮助到其他人, 请花点时间通过 [:(fas fa-code-branch): 创建一个 PR](https://github.com/dillonzq/LoveIt/pulls) 来贡献主题翻译, 谢谢!

## 5 搜索

{{< version 0.2.0 >}}

基于 [Fuse.js](https://fusejs.io/), [algolia](https://www.algolia.com/), [Pagefind](https://pagefind.app/) 或 [Hugo 的内置搜索](https://gohugo.io/configuration/search/), **LoveIt** 主题支持搜索功能.
{{< version 0.4.3 changed >}} Lunr.js 已移除; {{< version 0.5.0 deleted >}} `type = "lunr"` 不再有效.

### 5.1 输出配置

为了生成搜索功能所需要的 `index.json`, 请在你的 [网站配置](#site-configuration) 中添加 `JSON` 输出文件类型到 `outputs` 部分的 `home` 字段中.
`fuse` 和 `algolia` 需要这个文件; `pagefind` 和 `hugo` 有自己的索引, 不需要它.
{{< version 0.5.0 changed >}} 使用 `fuse` 时, 没有这个文件会使构建失败.
{{< version 0.4.3 changed >}} 只有 `params.search.enable` 为 `true` 且 `type` 为 `"fuse"` 或 `"algolia"` 时, 这个文件才会列出页面; 否则它是一个空数组 `[]`.

```toml
[outputs]
  home = ["HTML", "RSS", "JSON"]
```

### 5.2 搜索配置

基于 Hugo 生成的 `index.json` 文件, 你可以激活搜索功能.

这是你的 [网站配置](#site-configuration) 中的搜索部分:

```toml
[params.search]
  enable = true
  # {{< version 0.4.3 changed >}} 搜索引擎的类型 ["fuse", "algolia", "pagefind", "hugo"]
  type = "fuse"
  # 页面内容最长索引长度
  contentLength = 4000
  # 搜索框的占位提示语
  placeholder = ""
  # {{< version 0.2.1 >}} 最大结果数目
  maxResultLength = 10
  # {{< version 0.2.3 >}} 结果内容片段长度
  snippetLength = 30
  # {{< version 0.2.1 >}} 搜索结果中高亮部分的 HTML 标签
  highlightTag = "em"
  # {{< version 0.2.4 >}} 是否在搜索索引中使用基于 baseURL 的绝对路径
  absoluteURL = false
  [params.search.algolia]
    index = ""
    appID = ""
    searchKey = ""
  # {{< version 0.4.0 >}} {{< link "https://fusejs.io/api/options.html" "Fuse.js" >}} 选项
  [params.search.fuse]
    isCaseSensitive = false
    minMatchCharLength = 2
    findAllMatches = false
    location = 0
    threshold = 0.3
    distance = 100
    ignoreLocation = true # {{< version 0.4.3 changed >}} 在内容的任意位置匹配
  # {{< version 0.4.0 >}} {{< link "https://pagefind.app/" "Pagefind" >}} 配置
  [params.search.pagefind]
    # Pagefind 索引所在目录, 相对于 baseURL
    basePath = "/_pagefind/"
```

{{< admonition note "怎样选择搜索引擎?" >}}
以下是几种搜索引擎的对比:

* `fuse` {{< version 0.4.0 >}} (默认 {{< version 0.4.3 >}}): 在浏览器中基于 `index.json` 做模糊搜索, 无需同步到任何服务, 也不需要语言库, 但首次搜索时要下载完整的 `index.json`
* `algolia`: 高性能并且占用带宽低, 但需要同步 `index.json` 且有 `contentLength` 的限制
* `pagefind` {{< version 0.4.0 >}}: 静态索引被切分成小块按需加载, 大型网站占用带宽也低, 无需同步到任何服务, 但每次构建后都要重新生成索引
* `hugo` {{< version 0.5.0 >}} (实验性): 同样是切分成小块的静态索引, 由 Hugo 0.173.0 或更高版本自行生成, 但结果不显示匹配处的上下文. 在小型网站上, `fuse` 的下载量并不比它大

{{< version 0.2.3 >}} 使用 `fuse` 和 `algolia` 时, 页面内容按 `h2` 到 `h6` {{< version 0.5.0 changed >}} 标题切分来提高查询效果并且基本实现全文搜索.
`contentLength` 用来限制每个部分的最大长度. 它和 `absoluteURL` 只对这两个引擎有效.

{{< version 0.5.0 >}} 打开搜索结果会定位到匹配的小节. 如果文章标题包含查询内容而小节标题不包含, 或只有标签或分类匹配, 则打开页首.
同一个页面最多有三条结果.

{{< version 0.5.0 >}} 设置了 `hiddenFromSearch` 的页面, 以及 Hugo 不列出的页面 (front matter 中的 `build.list`), 使用任何搜索引擎都搜不到.
{{< /admonition >}}

{{< admonition tip "关于 algolia 的使用技巧" >}}
你需要上传 `index.json` 到 algolia 来激活搜索功能. 你可以使用浏览器来上传 `index.json` 文件但是一个自动化的脚本可能效果更好.
官方提供的 [Algolia CLI](https://github.com/algolia/algolia-cli) 是一个不错的选择.
为了兼容 Hugo 的多语言模式, 你需要上传不同语言的 `index.json` 文件到对应的 algolia index, 例如 `zh-cn/index.json` 或 `fr/index.json`...

页面的每个小节都是一条单独的记录, 因此较长的页面可能会把其他页面挤出搜索结果.
要避免这种情况, 请在 Algolia 索引的设置中将 `attributeForDistinct` 设为 `"uri"`, 并将 [`distinct`](https://www.algolia.com/doc/api-reference/api-parameters/distinct) 设为 `3`.
{{< /admonition >}}

{{< admonition tip "关于 Pagefind 的使用技巧" >}}
{{< version 0.4.0 >}}

Pagefind 索引的是 Hugo 已经发布的 HTML 文件, 所以每次构建后都要生成索引:

```bash
hugo
npx pagefind --site public --output-subdir _pagefind
```

Hugo 不会从 `public` 中删除已删除或改名的页面, Pagefind 会再次索引它们.
删除或改名页面后, 请先删除 `public` 再运行 `hugo`.
关闭搜索或改用其他搜索引擎后也要删除它: 旧的索引会留在 `public` 中并被发布. 不是由 Hugo 生成的文件请放在 `static` 中.
`npx` 随 [Node.js](https://nodejs.org/) 一起安装; 如果没有 Node.js, 可以使用 [Pagefind 独立可执行文件](https://pagefind.app/docs/installation/), 参数相同.

`--output-subdir` 必须和 `[params.search.pagefind]` 中的 `basePath` 是同一个目录.
设置了 `hiddenFromSearch` 的页面, 以及关闭了搜索或使用其他搜索引擎的语言的页面, 都不会被索引. 单主机站点运行一次即可索引所有语言.
[多主机](https://gohugo.io/configuration/languages/#multihost) 站点的每种语言会生成到单独的目录中, 例如 `public/en`.
请对每种使用 Pagefind 搜索的语言的目录分别运行一次命令, 例如 `npx pagefind --site public/en --output-subdir _pagefind`, 使每个主机都有自己的索引.
请跳过其他语言的目录; 没有语言使用 Pagefind 搜索时也不要运行这个命令: Pagefind 找不到可索引的页面时会报错.

`hugo server` 不会生成索引. 要预览搜索效果, 请先构建网站, 再启动 Pagefind 自带的服务:

```bash
npx pagefind --site public --output-subdir _pagefind --serve
```

预览时 `public` 目录位于根路径. 如果你的 `baseURL` 带有子路径, 请用 `hugo --baseURL /` 构建后再预览.
多主机站点需要逐个语言预览, 例如 `npx pagefind --site public/en --output-subdir _pagefind --serve`.
{{< /admonition >}}

{{< admonition tip "关于 Hugo 内置搜索的使用技巧" >}}
{{< version 0.5.0 >}}

[Hugo 的内置搜索](https://gohugo.io/configuration/search/) 是实验性功能, 它的配置可能会在之后的 Hugo 版本中改变.
它需要 Hugo 0.173.0 或更高版本. Hugo 负责生成索引, 主题负责显示结果, 所以要在两处启用:

```toml
[params.search]
  enable = true
  type = "hugo"

[search]
  enable = true
  # 让搜索结果定位到匹配的小节
  fragments = true
  # 搜索哪些内容, 以及它们的权重
  [search.fields]
    title = 5
    headings = 2
    description = 1
    content = 1
    "params.tags" = 2
    "params.categories" = 2
    # 落地页的大标题和描述
    "params.hero.title" = 5
    "params.hero.description" = 1
```

`[search]` 决定索引的内容, 参考 [Hugo 的选项](https://gohugo.io/configuration/search/). `[params.search]` 决定怎样显示结果:
`maxResultLength`, `snippetLength`, `highlightTag` 和 `placeholder` 对这个引擎同样有效.
搜索结果只能显示小节前 160 个字符中的内容, 所以往往不是匹配处的上下文.

设置了 `hiddenFromSearch` 的页面不会显示在搜索结果中, **但它们的文字仍然在公开的索引文件里**.
要让页面也不进入索引, 请按路径排除它. Hugo 无法根据 front matter 排除页面:

```toml
[[search.excludes]]
  path = "/posts/private"
```

`[languages.<code>.search]` 会替换网站的整个 `[search]`, 包括 `excludes`, 所以请在其中重复该语言需要的配置.
为某种语言关闭 `[params.search]` 并不会让 Hugo 停止发布它的索引. 请同时关闭两处:

```toml
[languages.fr.params.search]
  enable = false
[languages.fr.search]
  enable = false
```

Hugo 不会删除旧的索引文件. 排除页面或关闭搜索时, 请先删除 `public` 再构建.
{{< /admonition >}}

## 6 版本迁移 {#migration}

本节介绍如何升级主题, 以及升级到新版本时需要检查的内容.
如果跳过了若干版本, 请依次按照从你的版本到新版本之间每个版本的指南处理.

### 6.1 升级主题 {#upgrade-the-theme}

升级之前, 请阅读下面的指南和 [更新日志](https://github.com/dillonzq/LoveIt/blob/master/CHANGELOG.md).
记录当前主题版本，提交或备份网站的内容、配置和自定义文件。
如果直接修改过 `themes/LoveIt`，请先保存这些改动，把样式和模板覆盖文件移到网站自己的 `assets/` 和 `layouts/` 中。
升级命令只更新主题，配置变更需要按[迁移指南](#migration)手动处理。

然后按照安装方式切换到最新发布版本：

* **Hugo 模块.** 获取最新发布版本, 然后提交 `go.mod` 和 `go.sum`:

  ```bash
  hugo mod get github.com/dillonzq/LoveIt@latest
  ```

* **Git 子模块.** 让子模块跟随 `release` 分支 (没有使用 `-b release` 添加的子模块跟随 `master`),
  把它更新到该分支的最新提交,
  然后在你的网站仓库中提交新的版本, 构建服务才会使用它构建:

  ```bash
  git submodule set-branch --branch release themes/LoveIt
  git submodule update --remote themes/LoveIt
  git add .gitmodules themes/LoveIt
  git commit -m "Upgrade LoveIt"
  ```

* **Git 克隆.** 获取 `release` 分支并切换到它的最新提交 (没有使用 `-b release` 的克隆位于 `master`):

  ```bash
  git -C themes/LoveIt fetch origin
  git -C themes/LoveIt checkout -B release origin/release
  ```

* **发布版本 .zip 文件.** 下载 [最新发布版本](https://github.com/dillonzq/LoveIt/releases/latest) 的 **Source code (zip)**,
  用解压出的 `LoveIt-x.y.z` 目录替换 `themes/LoveIt` 目录, 并将其重命名为 `LoveIt`.

如需使用指定的版本, 请改用它的 tag,
例如 `hugo mod get github.com/dillonzq/LoveIt@v0.4.2` 或 `git -C themes/LoveIt checkout v0.4.2`.
使用子模块时, 随后要提交 `themes/LoveIt`, 构建服务才会使用那个版本构建.
如需回到最新发布版本, 再次按照上面的步骤操作即可.

部署前运行 `hugo`，检查[弃用警告](#deprecated-options)，并用 `hugo server -e production` 预览首页和一篇文章。
如需回退，恢复备份的配置和主题版本。使用 Git 子模块时，恢复网站仓库中的版本记录后再运行 `git submodule update --init themes/LoveIt`。

### 6.2 从 0.3.X 升级到 0.4.X {#upgrade-from-0-3}

{{< version 0.4.0 >}}

从 **LoveIt 0.3.X** 升级到 **0.4.X** 时, 请检查以下内容.

#### 6.2.1 必须处理的事项

* **将 Hugo 升级到 0.146.0 或更新版本.** LoveIt 0.3.X 支持的是 Hugo 0.128.0 - 0.145.0.
* **如果网站需要, 安装 [Dart Sass](https://gohugo.io/functions/css/sass/#dart-sass).**
  主题不再使用 LibSass 编译, 所以只安装 Hugo extended 版本不足以编译主题样式.
  从 0.4.3 起, 只有自定义样式和 `style` shortcode 需要 Dart Sass; 从 0.5.0 起, 只有 [其中的 Sass 语法](#migrate-from-sass) 需要;
  你的构建服务 (Netlify, Vercel, GitHub Actions...) 上同样需要安装它.
* **检查自定义样式.** `assets/css/_override.scss` 和 `assets/css/_custom.scss` 的用法不变,
  但它们现在由 Dart Sass 编译, 一些 LibSass 能接受的写法可能会产生警告或被拒绝.
* **检查覆盖的模板.** 主题模板已迁移到 Hugo 的 [新模板系统](https://gohugo.io/templates/lookup-order/),
  位于 `layouts/_partials`, `layouts/_shortcodes` 和 `layouts/_markup`.
  如果你的网站覆盖了主题模板, 请和新的模板对照一遍.

#### 6.2.2 行为变化

* **语言配置.** 在 Hugo 0.158.0 或更新版本中, 请使用 `locale` 和 `label` 代替已废弃的 `languageCode` 和 `languageName`.
* **Polyfill.** 在 0.4.X 中 `params.compatibility.polyfill` 改为从 `cdnjs.cloudflare.com` 加载, 不再使用 `polyfill.io`. LoveIt 0.4.2 移除了 Polyfill 服务, 参见 [弃用的配置](#deprecated-options).
* **音乐.** 默认的 Meting API 已更换. 可以在 `[params.page.music]` 中设置 `api` 来使用你自己的服务.
* **Waline.** 内置客户端为 Waline v3, 需要 v1.27.1 及以上的 Waline 服务端.

#### 6.2.3 新增功能

* [Fuse.js 和 Pagefind](#5-搜索) 搜索引擎
* [Content-Security-Policy](#site-configuration) meta 标签 (`[params.security]`)
* 数学公式的服务端渲染, Markdown 表格和引用块提示 (alert) 的渲染钩子
* 首页个人信息副标题下方的额外文本 (`[params.home.profile]` 中的 `extra`)

### 6.3 把样式从 Sass 迁移到 CSS {#migrate-from-sass}

{{< version 0.5.0 >}}

从 LoveIt 0.5.0 起, 主题的样式是 CSS. 网站的 `assets/css/_override.scss`, `assets/css/_custom.scss` 以及复制到网站的 `assets/css/_variables.scss` 仍然有效, 但需要 Dart Sass, 并将在 0.6.0 失效.

**快捷方法.** 主题已经把这些文件编译成了 CSS:

1. 使用 LoveIt 0.5.X 和 Dart Sass 运行 `hugo -e production` 构建网站.
2. 把 `public/css/style.sass.min.css` 的内容复制到 `assets/css/custom.css`, 放在该文件已有的内容之前. 设置了 `params.fingerprint` 时, 文件名中还有一段哈希. 它包含你的 Sass 变量所改变的 CSS 变量 (包括派生的颜色), 然后是你的样式.
3. 把所有 `@import` 规则移到 `custom.css` 的开头, 因为浏览器会忽略其他规则之后的 `@import`. 把 `url()` 相对路径所指的文件从 `static/` 移到 `assets/`, 例如从 `static/images/` 移到 `assets/images/`.
4. 删除 `_override.scss`, `_custom.scss` 和 `_variables.scss`. 如果 [`style` shortcode](../theme-documentation-extended-shortcodes#1-style) 中没有 Sass 语法, 也可以卸载 Dart Sass.

**手动迁移.** 把 `_custom.scss` 中的样式改写成 CSS, 它同样支持嵌套规则. 把主题的 mixin 换成它们设置的属性, 不需要写浏览器前缀. 把 Sass 变量换成同名的 CSS 变量:
`$single-link-color` 对应 `:root` 上的 `--single-link-color`, `$single-link-color-dark` 对应 `[theme=dark]` 上的同一个变量. 以下变量有所不同:

| Sass 变量 | CSS 变量 |
|:----------|:---------|
| `$global-background-color` | 如果 admonition 的标题不易阅读, 还要为两种主题设置 `--admonition-<类型>-title-color` |
| `$code-background-color` | 还要设置 `--code-header-background-color`, `--code-header-open-background-color`, `--code-hl-background-color`, `--toc-title-background-color`, `--toc-title-open-background-color`, `--search-active-background-color` 和 `--gist-meta-background-color` |
| `$table-thead-color` | 还要设置 `--table-border-color` |
| `$blockquote-color` | 还要设置 `--blockquote-background-color` |
| `$selection-color-dark` | 还要在 `[theme=dark]` 上设置 `--footnote-target-background-color` |
| `$scrollbar-color-dark`, `$scrollbar-hover-color-dark` | `:root:has(> body[theme=dark])` 上的 `--scrollbar-color` 和 `--scrollbar-hover-color` |
| `$code-highlight-color-map` | `--code-highlight-*`, 例如所有关键字共用 `--code-highlight-k` |
| `$admonition-color-list` | `--admonition-<类型>-color`, `--admonition-<类型>-background-color`, `--admonition-<类型>-title-background-color` 和 `--admonition-<类型>-title-color`, 最后一个还要在 `[theme=dark]` 上设置 |
| 使用 Waline 时的背景, 文字, 链接和边框颜色 | 还要在 `#waline` 和 `[theme=dark] #waline` 上设置 `--waline-*` 变量 |
| `$pagination-link-color` | 无, 它原本就不起作用 |

对应的 `-dark` 变量也是如此, 在 `[theme=dark]` 上设置. 复制到网站中的其他主题 `.scss` 文件不再有效, 构建时会发出警告.

### 6.4 弃用的配置 {#deprecated-options}

{{< version 0.4.2 >}}

当网站配置使用了弃用的配置项时, `hugo` 每次构建会打印一次如下警告.
弃用的配置项会在下一个次版本 (0.x.0) 中移除，LoveIt 只在提高支持的 Hugo 最低版本时发布次版本。
除非使用 `--panicOnWarning` 构建, 否则构建不会失败.
迁移期间如需让这类构建通过, 可将警告中的 ID 加入 `ignoreLogs`.

```plain
WARN  LoveIt: "params.old.option" 已于 vX.Y.Z 弃用, 将在 vX.Y.Z 移除. ...
You can suppress this warning by adding the following to your site configuration:
ignoreLogs = ['loveit-deprecated-params-old-option']
```

配置项的值不是 `false` 或空字符串时才算使用, 因此从主题配置中复制的 `false` 默认值不会产生警告.

目前没有弃用的配置项, 只有 [自定义样式的 Sass 文件](#migrate-from-sass) 和 [`style` shortcode](../theme-documentation-extended-shortcodes#1-style) 中的 Sass 语法已弃用. {{< version 0.5.0 deleted >}} 下表中的配置项已移除, 不再有效, 也不再产生警告.
从 0.4.X 升级之前, 请先用仍会对它们发出警告的 0.4.5 构建网站, 或者在配置和前置参数中查找它们.

| 配置项 | 弃用于 | 移除于 | 处理方式 |
|:-------|:------:|:------:|:---------|
| `params.compatibility.polyfill` | 0.4.2 | 0.5.0 | 删除该配置. 它已不起作用: 主题不再加载 Polyfill 服务, 主题支持的浏览器也不需要它. |
| `params.compatibility.objectFit` | 0.4.2 | 0.5.0 | 删除该配置. 它已不起作用: 主题不再加载 object-fit-images, 主题支持的浏览器原生支持 `object-fit`. |
| `params.cdn.autocompleteJS` | 0.4.2 | 0.5.0 | 删除该配置. 搜索不再使用 autocomplete.js. |
| `params.page.comment.<name>.enable` (任一评论系统) | 0.4.3 | 0.5.0 | 改为设置 `params.page.comment.type = "<name>"` 并删除该配置; 前置参数中的 `comment.<name>.enable: true` 改为 `comment.type: <name>`, 删除 `comment.<name>.enable: false` (页面不需要评论时设置 `comment: false`, 要显示其他评论系统时设置 `comment.type`). 每个页面只显示一个评论系统 (见 "每个页面一个评论系统"). Valine, Facebook 评论和 Commento 已移除, 请将其 `enable` 改为用 `type` 设置其他评论系统 (见 "关于评论系统"). |
| `params.page.comment.waline.comment` | 0.4.4 | 0.5.0 | 删除该配置, 包括前置参数中的. 它已不起作用: 文章元信息不再显示 Waline 的评论数, 因为显示它需要在每次访问时加载 Waline. 评论区仍会显示评论数. |
| `[params.page.share]` 表 (`enable` 和每个按钮的开关), 包括前置参数中的 `share` | 0.4.5 | 0.5.0 | 改为要按顺序显示的按钮列表: 在 `[params.page]` 中设置 `share = ["X", "Weibo"]`, 不显示按钮时设置 `share = []`. 在前置参数中使用 `share: [X, Weibo]` 这样的列表, 将 `share.enable: true` 改为 `share: true`, 将 `share.enable: false` 改为 `share: false`. |
| `params.page.twemoji` | 0.4.5 | 0.5.0 | 删除该配置, 包括前置参数中的 (0.4.5 不会对前置参数中的发出警告). 主题不再包含 Twemoji, emoji 使用读者系统的字体显示. Windows 没有国旗 emoji, 大多数浏览器会显示国家代码的字母. |
| `params.page.lightgallery`, 前置参数中的 `lightgallery` | 0.4.5 | 0.5.0 | 改名为 `lightbox`. 图片改用 PhotoSwipe 打开, 不再使用 lightGallery, 也不再有缩略图条和下载按钮. 在你自己的模板中, 请将类名 `lightgallery` 改为 `lightbox-link`, 将 `contentAssets` 标记 `lightgallery` 改为 `lightbox`, 并去掉 `data-sub-html`, 将每个链接单独放在一个 `<figure>` 中, 标题写在其中的 `<figcaption>` 里. |
| `params.cookieconsent.palette`, `position`, `theme`, `type` | 0.4.5 | 0.5.0 | 删除该配置. 它已不起作用: 主题改用自带的弹窗, 使用主题的颜色, 不再使用 Cookie Consent 库. 可以在 `assets/css/custom.css` 中通过类名 `consent` 设置样式. `type = "opt-in"` 请改为 `mode = "opt-in"`, 参见 [Cookie 许可](#cookie-consent). |
| `params.search.type = "lunr"` | 0.4.3 | 0.5.0 | 将其改为 `"fuse"`: Lunr.js 已移除, Fuse.js 搜索同一个 `index.json`. 继承的类型是默认的 Fuse.js 时也可以直接删除; 否则语言级配置删除后会改用网站级的 `type`. 也可以改用 `"algolia"` 或 `"pagefind"`. |
| `params.social.Skype`, `params.social.Vine` | 0.4.3 | 0.5.0 | 删除该配置: 这两个服务都已停止, 保留它会显示一个没有图标的链接. |
| `params.app.iconColor` | 0.4.3 | 0.5.0 | 删除该配置以及 `static/` 中的 `safari-pinned-tab.svg`. 它已不起作用: 主题不再添加 `mask-icon` 链接, 因为 Safari 的固定标签页会显示网站图标. |
| `params.app.tileColor` | 0.4.3 | 0.5.0 | 删除该配置以及 `static/` 中的 `browserconfig.xml` 和 `mstile-*.png`. 它已不起作用: 主题不再添加 `msapplication-TileColor` meta 标签, 因为只有 Internet Explorer 和旧版 Edge 会读取它来显示 Windows 磁贴. |
| `params.page.authorLink`, 前置参数中的 `authorLink` | 0.4.3 | 0.5.0 | 改为在 `params.authors` 中添加该作者及其 `link`, 例如 `params.authors.alice.link`, 并在前置参数中设置 `author: alice`. 该 `link` 相对于 `baseURL` 而不是页面解析: 相对于页面的 `authorLink` (例如 `profile/`) 请改写为相对于网站根目录且不以斜杠开头的路径 (例如 `posts/example/profile/`), 以保留 `baseURL` 的路径, 或者 URL. |
| `params.page.authorAvatar`, 前置参数中的 `authorAvatar` | 0.4.3 | 0.5.0 | 改为在 `params.authors` 中添加该作者及其 `avatar`, 例如 `params.authors.alice.avatar`, 并在前置参数中设置 `author: alice`. 该 `avatar` 不会在页面资源中查找: 请将页面包中的头像移到 `assets/` 或 `static/` 下并写其路径, 或者使用 URL. |

## 7 常见问题排查 {#troubleshooting}

* [语言不对、菜单缺失或看不到提交链接](#language-menu-git)
* [调整首页头像和文章宽度](#avatar-and-width)
* [代码块没有复制按钮](../theme-documentation-content/#copy-code)
* [看不到评论、浏览量或 Google Analytics 统计](#views-and-analytics)
* [分享图或 Bluesky 按钮缺失、PDF 打不开](#sharing-and-files)
* [升级或回退主题](#upgrade-the-theme)

### 语言不对、菜单缺失或看不到提交链接 {#language-menu-git}

从空站开始时，先[安装 LoveIt](#hugo-module)，再把下面的配置写入**你自己网站**的 `hugo.toml`。
如果主题位于 `themes/LoveIt`，请改用 `theme = "LoveIt"`。已有网站请把配置合并到对应的表中，把 `defaultContentLanguage` 和 `enableGitInfo` 等顶层选项放在所有表头之前。

```toml
baseURL = "https://example.org/"
title = "My Blog"
theme = "github.com/dillonzq/LoveIt"
defaultContentLanguage = "zh-cn"
enableGitInfo = true

[params]
  gitRepo = "https://github.com/username/my_website"

[[menu.main]]
  name = "文章"
  pageRef = "/posts"
```

把 `gitRepo` 换成网站仓库的地址，末尾不要加 `.git` 或斜杠。
创建 `content/posts/hello/index.md`，写入以下内容并提交到网站仓库。新仓库先运行 `git init`。

```markdown
---
title: Hello
---

Hello, LoveIt!
```

运行 `hugo server`，依次检查三处：

1. 主题的界面文字应为简体中文。`defaultContentLanguage` 指定没有语言后缀的内容所属的语言。
   [多语言网站](#42-基本配置)请使用 `[languages]` 下对应的键名，例如 `zh-cn`。
2. 点击菜单中的「文章」应打开文章列表。菜单名称由网站配置决定。
   要为不同语言设置不同名称，分别在 `[[languages.zh-cn.menu.main]]` 和 `[[languages.en.menu.main]]` 下配置菜单项。
3. 打开 **Hello**，文章底部的更新日期旁应有提交哈希的缩写。
   如果没有，运行 `git log -1 -- content/posts/hello/index.md` 确认能查到提交。构建环境也需要这段历史。
   使用 GitHub Actions 时，为 `actions/checkout` 设置 `fetch-depth: 0`。

### 看不到评论、浏览量或 Google Analytics 统计 {#views-and-analytics}

运行 `hugo server -e production` 预览[生产环境功能](#environments)。
要在文章末尾显示浏览量，请在[评论系统](#comment-systems)中选择 Twikoo，设置 `params.page.comment.twikoo.pageview = true`。
如果仍看不到计数，请检查文章前置参数是否设置了 `comment: false` 或用 `comment.type` 选择了其他评论系统。
即使使用生产环境，Twikoo 也会跳过 `localhost` 上的浏览量统计。请打开部署后的文章，滚动到评论区并等待评论加载。刷新后再次滚动到评论区，查看上次访问的计数。

使用 Google Analytics 4 (GA4) 时，请在 `hugo.toml` 中填入自己的衡量 ID：

```toml
[params.analytics.google]
  id = "G-XXXXXXXXXX"
```

运行 `hugo`，在生成的文章 HTML 中搜索 `gtag/js?id=G-`，核对后面的 ID。
使用 Cookie 许可的 [opt-in 模式](#cookie-consent) 时，在弹窗中点击 "允许" 之前不会发送任何数据。
GA4 的流量数据在 Google Analytics 中查看。`params.analytics.enable` 另有用途，它在设置了 `params.analytics.goatCounter.code` 时控制文章底部的计数器。

### 分享图或 Bluesky 按钮缺失、PDF 打不开 {#sharing-and-files}

把 `card.jpg` 和 `guide.pdf` 放在 `content/posts/hello/index.md` 旁边。
在 YAML 前置参数中添加 `images: ["card.jpg"]`，在正文中添加 `[下载 PDF](guide.pdf)`。

* 将 `baseURL` 设为网站的公开地址，包含部署子目录，然后运行 `hugo`。
  查看文章 HTML 中的 `og:image` 和 `twitter:image`，两者都应包含 `card.jpg` 的绝对地址。
  如果出现其他图片，检查[图片选取顺序](../theme-documentation-content/#social-images)，尤其是 `seo.images`。
* 要显示 Bluesky 分享按钮，请在 `hugo.toml` 中添加以下配置。首页的[个人资料链接](#cdn-and-social)由 `params.social.Bluesky` 单独设置。

  ```toml
  [params.page]
    share = ["X", "Bluesky"]
  ```

  {{< version 0.4.5 changed >}} 按钮按列表的顺序显示。{{< version 0.5.0 deleted >}} 旧版本的 `[params.page.share]` 表[不再有效](#deprecated-options)。

* 部署后，用无痕窗口分别打开图片地址和 PDF 链接，确认无需登录即可获取文件，且返回的内容不是 HTML 错误页。
  如果打不开，请检查文件名大小写和部署路径。求助时请附上公开地址、HTTP 状态码和报错信息。
