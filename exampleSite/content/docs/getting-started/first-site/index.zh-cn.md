---
weight: 102
title: "第一个网站"
description: "在 hugo.toml 中完成基础配置，创建第一篇文章并在本地预览网站。"
lightbox: true
---

在 `hugo.toml` 中配置主题，创建第一篇文章，并启动本地预览服务器。

## 基础配置 {#basic-configuration}

在网站根目录编辑 `hugo.toml`。

```toml
baseURL = "http://example.org/"

# 默认主题
# Hugo 模块填模块路径，位于 "themes/LoveIt" 时填 "LoveIt"
theme = "github.com/dillonzq/LoveIt"

# 网站标题
title = "我的全新 Hugo 网站"

defaultContentLanguage = "zh-cn"
# 网站语言 ["en", "zh-CN", "fr", "pl", ...]
locale = "zh-CN"
# 语言名称 ["English", "简体中文", "Français", "Polski", ...]
label = "简体中文"
# 是否包含中日韩文字
hasCJKLanguage = true

# 菜单
[menu]
  [[menu.main]]
    weight = 1
    identifier = "posts"
    # 名称前的附加内容（支持 HTML），如图标
    pre = ""
    # 名称后的附加内容（支持 HTML），如图标
    post = ""
    name = "文章"
    url = "/posts/"
    # 鼠标悬停时的提示文字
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

# Hugo 解析配置
[markup]
  # 语法高亮（https://gohugo.io/content-management/syntax-highlighting）
  [markup.highlight]
    # 必须为 false（https://github.com/dillonzq/LoveIt/issues/158）
    noClasses = false
```

{{< admonition >}}
在 `hugo.toml` 中设置主题后，不必每次执行命令都加 `--theme`。
{{< /admonition >}}

## 创建你的第一篇文章 {#first-post}

文章放在 `content/posts` 目录中。创建一篇：

```bash
hugo new posts/first_post.md
```

打开 `content/posts/first_post.md`，修改 `title`，在前置参数下方写正文。

其他页面（如关于页）放在 `content/posts` 以外，可用 `hugo new about.md` 创建。
目录规范见[内容组织](/docs/content/organization/)。

{{< admonition >}}
新建页面默认是草稿（`draft: true`），构建时不会输出。在前置参数中设为 `draft: false` 即可发布。
{{< /admonition >}}

## 在本地启动网站 {#preview}

启动本地服务器：

```bash
hugo server -D
```

打开 `http://localhost:1313`。`-D`（`--buildDrafts`）参数用于预览草稿。

![基本配置下的预览](basic-configuration-preview.zh-cn.png "基本配置下的预览")

{{< admonition tip >}}
保存文件后，页面会自动刷新。
{{< /admonition >}}

{{< admonition >}}
主题部分功能使用 Hugo 的 `.Scratch`。
编辑时加上 `--disableFastRender`，可获得可靠的实时预览：

```bash
hugo server -D --disableFastRender
```

{{< /admonition >}}
