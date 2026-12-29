---
weight: 601
title: "升级主题"
description: "通过 Hugo 模块, Git 子模块, Git 克隆或发布压缩包升级或回退 LoveIt 主题."
---

按以下步骤升级主题, 并检查新版本的变更.
如果跳过了若干版本, 请依次按照从你的版本到新版本之间每个版本的指南处理.

升级之前, 请阅读[升级栏目](/docs/upgrade/)中的迁移指南和[更新日志](https://github.com/dillonzq/LoveIt/blob/master/CHANGELOG.md).
记录当前主题版本，提交或备份网站的内容、配置和自定义文件。
如果直接修改过 `themes/LoveIt`，请先保存这些改动，把样式和模板覆盖文件移到网站自己的 `assets/` 和 `layouts/` 中。
升级命令只更新主题，配置变更需要按[迁移指南](/docs/upgrade/)手动处理。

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

部署前运行 `hugo`，检查[弃用警告](/docs/upgrade/deprecated-options/)，并用 `hugo server -e production` 预览首页和一篇文章。
如需回退，恢复备份的配置和主题版本。使用 Git 子模块时，恢复网站仓库中的版本记录后再运行 `git submodule update --init themes/LoveIt`。
