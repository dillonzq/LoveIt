---
weight: 102
title: "第一个网站"
description: "在 hugo.toml 中完成基础配置, 创建第一篇文章并在本地预览网站."
lightbox: true
---

在 `hugo.toml` 中配置主题, 创建第一篇文章, 并启动本地预览服务器.

## 基础配置 {#basic-configuration}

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

## 创建你的第一篇文章 {#first-post}

文章存放在 `content/posts` 目录中. 创建一篇文章:

```bash
hugo new posts/first_post.md
```

打开 `content/posts/first_post.md`, 修改 `title`, 并在前置参数下方写一些内容.

其他页面 (例如关于页面) 存放在 `content/posts` 以外, 可以用 `hugo new about.md` 创建.
文件的存放位置参见 [内容组织](/docs/content/organization/).

{{< admonition >}}
新建的页面 (包括文章) 都是草稿 (`draft: true`), Hugo 不会把草稿构建到网站中. 要发布页面, 请在前置参数中设置 `draft: false`.
{{< /admonition >}}

## 在本地启动网站 {#preview}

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
