---
weight: 601
title: "升级主题"
description: "通过 Hugo 模块、Git 子模块、Git 克隆或发布压缩包升级或回退 LoveIt 主题。"
---

按以下步骤升级主题并核对版本变更。
若跨多个版本升级，请依次按中间每个版本的指南处理。

升级前，先阅读[升级栏目](/docs/upgrade/)中的迁移指南和[更新日志](https://github.com/dillonzq/LoveIt/blob/master/CHANGELOG.md)。
记录当前主题版本，并提交或备份网站的内容、配置和自定义文件。
若直接改过 `themes/LoveIt`，先保存改动，将样式和模板覆盖移至网站自身的 `assets/` 和 `layouts/`。
升级命令仅更新主题，配置变更需按[迁移指南](/docs/upgrade/)手动修改。

按安装方式升级到最新发布版本：

* **Hugo 模块。** 拉取最新版本，再提交 `go.mod` 和 `go.sum`：

  ```bash
  hugo mod get github.com/dillonzq/LoveIt@latest
  ```

* **Git 子模块。** 将子模块切换为跟踪 `release` 分支（未加 `-b release` 添加的子模块默认跟踪 `master`），更新到最新提交，并在网站仓库中提交新版本以便构建服务生效：

  ```bash
  git submodule set-branch --branch release themes/LoveIt
  git submodule update --remote themes/LoveIt
  git add .gitmodules themes/LoveIt
  git commit -m "Upgrade LoveIt"
  ```

* **Git 克隆。** 拉取 `release` 分支并切换到最新提交（未加 `-b release` 克隆时默认在 `master`）：

  ```bash
  git -C themes/LoveIt fetch origin
  git -C themes/LoveIt checkout -B release origin/release
  ```

* **发布压缩包。** 下载[最新发布版本](https://github.com/dillonzq/LoveIt/releases/latest)的 **Source code (zip)**，解压后将 `LoveIt-x.y.z` 重命名为 `LoveIt` 并替换 `themes/LoveIt`。

如需固定到指定版本，改用对应的 tag，例如 `hugo mod get github.com/dillonzq/LoveIt@v0.4.2` 或 `git -C themes/LoveIt checkout v0.4.2`。
使用子模块时，随后需提交 `themes/LoveIt`，构建服务才会使用该版本。
如需回到最新发布版本，重复上述步骤即可。

部署前运行 `hugo`，检查[弃用警告](/docs/upgrade/deprecated-options/)，并用 `hugo server -e production` 预览首页和文章页。
如需回退，恢复备份的配置和主题版本。使用 Git 子模块时，恢复网站仓库中的提交记录后再运行 `git submodule update --init themes/LoveIt`。
