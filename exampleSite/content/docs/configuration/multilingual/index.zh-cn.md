---
weight: 206
title: "多语言和 i18n"
description: "配置多语言网站, hreflang 链接, 分语言菜单和自定义翻译字符串."
lightbox: true
---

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
自定义首页时, 如需沿用主题的显示规则, 请保留 `layouts/_partials/function/paginate.html` 中对 `params.home.posts.enable` 和 `hiddenFromHomePage` 的检查. 使用 `home/posts.html` 模块的[首页模板](/docs/content/home-and-landing/#home-template)不需要这些步骤. 如果文章列表上方有内容读取 `.Paginator`, 请在模板开头写 `{{ $posts := partial "home/posts.html" . }}`, 并在显示文章的位置输出 `{{ $posts }}`.
标签和分类详情页, 以及使用 `archive` [列表样式](/docs/content/sections/) 的栏目, 遍历的是 `.PageGroups`, 因此请在分页前用 `.GroupByDate "2006"` 将集合按年分组. 如果使用未分组的集合, 请在 `content` 块中改为遍历 `.Pages`.

如果你覆盖了 `layouts/baseof.html`, 请保留 `paginate` 块、紧随其后的网址计算逻辑, 以及模板开头和结尾清理分页状态的代码.

![语言切换](language-switch.gif "语言切换")

## 兼容性 {#language-compatibility}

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

## 基本配置 {#language-configuration}

学习了 [Hugo如何处理多语言网站](https://gohugo.io/content-management/multilingual) 之后, 请在 [站点配置](/docs/configuration/reference/) 中定义你的网站语言.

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

## 修改默认的翻译字符串 {#translation-strings}

翻译字符串用于在主题中使用的常见默认值.
目前提供[一些语言](#language-compatibility)的翻译, 但你可能自定义其他语言或覆盖默认值.

要覆盖默认值, 请在你项目的 i18n 目录 `i18n/<languageCode>.toml` 中创建一个新文件，并从主题的 `i18n/en.toml` 中获得提示.

另外, 由于你的翻译可能会帮助到其他人, 请花点时间通过 [:(fas fa-code-branch): 创建一个 PR](https://github.com/dillonzq/LoveIt/pulls) 来贡献主题翻译, 谢谢!
