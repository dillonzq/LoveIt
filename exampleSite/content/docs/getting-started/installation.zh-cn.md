---
weight: 101
title: "安装"
description: "查看环境要求，创建 Hugo 项目并安装 LoveIt 主题。"
---

按以下步骤用 LoveIt 创建新网站。如果你刚接触 Hugo，请先阅读其[快速入门文档](https://gohugo.io/getting-started/quick-start/)。

## 准备 {#requirements}

安装 [{{< icon "far fa-file-archive" >}} Hugo](https://gohugo.io/installation/) **0.163.0 或更新版本**。

推荐使用 [Hugo 模块](#hugo-module)安装，需提前安装 [Go](https://go.dev/doc/install) 和 [Git](https://git-scm.com/downloads)。[发布版本 .zip 文件](#release-zip)不需要它们。

仅当仍在使用已弃用的 [Sass 自定义样式](/docs/upgrade/from-0-4/#sass-to-css)时，才需要安装 [Dart Sass](https://gohugo.io/functions/css/sass/#dart-sass)。Hugo extended 不能代替它。

如果从 LoveIt 的旧版本升级，请先阅读[升级指南](/docs/upgrade/)。

{{< admonition note "主题的兼容性" >}}

| LoveIt 分支或版本  |    支持的 Hugo 版本    |
|:--------------|:-----------------:|
| master（不稳定）   |     ≥ 0.163.0     |
| **0.4.X（推荐）** |     ≥ 0.146.0     |
| 0.3.X（过时）     | 0.128.0 - 0.145.0 |
| 0.2.X（过时）     | 0.68.0 - 0.127.0  |

master 分支支持以下版本及更新的浏览器（Safari 包括 macOS、iOS 和 iPadOS）：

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

## 创建你的项目 {#create-your-project}

使用 `hugo new site` 命令创建网站：

```bash
hugo new site my_website
cd my_website
```

## 安装主题 {#install-the-theme}

仓库地址：[https://github.com/dillonzq/LoveIt](https://github.com/dillonzq/LoveIt)。

以下方式均安装发布版本。
`release` 分支始终指向最新发布版本。
`master` 分支用于开发，可能包含未发布改动。
后续更新见[升级主题](/docs/upgrade/upgrade-the-theme/)。

### Hugo 模块（推荐）{#hugo-module}

[Hugo 模块](https://gohugo.io/hugo-modules/)会自动下载主题并在 `go.mod` 中记录版本，网站内无需保留主题副本。此方式需要 [Go](https://go.dev/doc/install) 和 [Git](https://git-scm.com/downloads)。

用任意模块路径（如仓库路径）初始化网站，再获取主题。Hugo 会选择最新发布版本：

```bash
hugo mod init github.com/username/my_website
hugo mod get github.com/dillonzq/LoveIt
```

将 `go.mod` 和 `go.sum` 随网站一起提交。
[基础配置](/docs/getting-started/first-site/#basic-configuration)使用 `theme = "github.com/dillonzq/LoveIt"`。

其余方式会将主题放入 `themes/LoveIt` 目录。
使用它们时，在基础配置中设置 `theme = "LoveIt"`。

### Git 子模块 {#git-submodule}

初始化 Git 仓库，并将主题的 `release` 分支添加为子模块：

```bash
git init
git submodule add -b release https://github.com/dillonzq/LoveIt.git themes/LoveIt
```

网站仓库会记录主题版本。`-b release` 方便日后[升级](/docs/upgrade/upgrade-the-theme/)到新版本。

### 发布版本 .zip 文件 {#release-zip}

打开[最新发布版本](https://github.com/dillonzq/LoveIt/releases/latest)，下载 {{< icon "far fa-file-archive" >}} **Source code (zip)**。
解压后将 `LoveIt-x.y.z`（`x.y.z` 为版本号）移入 `themes` 目录，并重命名为 `LoveIt`。
确保主题文件直接位于 `themes/LoveIt` 中。

### Git 克隆 {#git-clone}

将 `release` 分支克隆到 `themes` 目录：

```bash
git clone -b release https://github.com/dillonzq/LoveIt.git themes/LoveIt
```

{{< admonition warning "从 Git 仓库部署" >}}
Netlify、Vercel、Cloudflare Pages 和 GitHub Actions 均从你的 Git 仓库构建。
请以 Hugo 模块、子模块或已提交的发布版本 .zip 文件引入主题。
使用 Hugo 模块时，构建服务还需安装 Go。

如果在仓库内用 `git clone` 克隆到 `themes/` 再提交，Git 只会记录嵌套仓库的引用，不含其文件。
此时本地能构建，构建服务却会报错，例如 `template for shortcode "typeit" not found` 或 `found no layout file for "html" for kind "home"`。

若已提交此类克隆，可将其切到 `release` 分支并转为子模块（`git submodule add` 会复用现有克隆并记录当前提交）：

```bash
git -C themes/LoveIt fetch origin
git -C themes/LoveIt checkout -B release origin/release
git rm --cached themes/LoveIt
git submodule add -b release https://github.com/dillonzq/LoveIt.git themes/LoveIt
git commit -m "Add LoveIt as a submodule"
```

若在该克隆中修改过主题，请将提交推送到 fork 并改用 fork 地址。构建服务只能拉取子模块仓库中存在的提交。

使用子模块并通过 GitHub Actions 构建时，为 `actions/checkout` 设置 `submodules: true`。
同时将构建服务的 Hugo 版本（如 Netlify、Vercel 的 `HUGO_VERSION`）设为本主题支持的版本。旧版 Hugo 也会报同样的 `found no layout file` 警告。
{{< /admonition >}}
