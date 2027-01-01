---
weight: 206
title: "多语言和 i18n"
description: "配置多语言网站、hreflang 链接、分语言菜单和自定义翻译字符串。"
lightbox: true
---

**LoveIt** 支持 Hugo 多语言模式及网页端语言切换。

{{< version 0.4.4 >}} 页面发布两种及以上 HTML 语言版本时，每版 `<head>` 均会输出指向全部版本（含自身）的 `hreflang` 链接。
对搜索引擎隐藏或 `canonicalURL` 指向他处的页面不计入其中。
若包含 `defaultContentLanguage` 版本，`x-default` 会指向该版本。

首页、栏目、标签和分类列表分页后，每页各有独立的规范网址和 `og:url`。
由于不同语言的后续页内容可能不同，仅第一页输出 `hreflang` 链接。

仅调整每页篇数时，使用以下设置，可保留主题的筛选与分组规则：

* 首页：`params.home.posts.paginate`
* 栏目：`params.section.paginate`
* 标签和分类列表：`params.list.paginate`

Hugo 会缓存首次 `.Paginate` 调用。覆盖列表模板时，须在渲染 `<head>` 前于 `paginate` 块中分页：

* 用 `{{ .Scratch.Set "loveit.pager" (.Paginate $pages 20) }}` 存入 `$pages` 的分页器，再在 `content` 块中通过 `.Scratch.Get "loveit.pager"` 取出。
* `20` 为每页篇数；省略时改用 `pagination.pagerSize`，不再采用主题设置。
* 自定义首页时，请保留 `layouts/_partials/function/paginate.html` 中对 `params.home.posts.enable` 和 `hiddenFromHomePage` 的检查。使用 `home/posts.html` 的[首页模板](/docs/content/home-and-landing/#home-template)无需手动处理；若文章上方读取 `.Paginator`，请在开头写 `{{ $posts := partial "home/posts.html" . }}`，再在对应位置输出 `{{ $posts }}`。
* 标签、分类页及 `archive` [列表样式](/docs/content/sections/)的栏目遍历 `.PageGroups`：分页前用 `.GroupByDate "2006"` 按年分组；未分组集合则在 `content` 块中遍历 `.Pages`。
* 覆盖 `layouts/baseof.html` 时，保留 `paginate` 块、其后的网址计算及首尾清理逻辑。

![语言切换](language-switch.gif "语言切换")

## 兼容性 {#language-compatibility}

| 语言                       | Hugo 代码 | HTML `lang` 属性 |        主题文档         |
|:---------------------------|:---------:|:----------------:|:-----------------------:|
| 英语                       |   `en`    |       `en`       | {{< icon name="lucide:square-check" label="是" >}} |
| 简体中文                   |  `zh-cn`  |     `zh-CN`      | {{< icon name="lucide:square-check" label="是" >}} |
| 繁体中文                   |  `zh-tw`  |     `zh-TW`      | {{< icon name="lucide:square" label="否" >}} |
| 法语                       |   `fr`    |       `fr`       | {{< icon name="lucide:square" label="否" >}} |
| 波兰语                     |   `pl`    |       `pl`       | {{< icon name="lucide:square" label="否" >}} |
| 葡萄牙语（巴西）             |  `pt-br`  |     `pt-BR`      | {{< icon name="lucide:square" label="否" >}} |
| 意大利语                   |   `it`    |       `it`       | {{< icon name="lucide:square" label="否" >}} |
| 西班牙语                   |   `es`    |       `es`       | {{< icon name="lucide:square" label="否" >}} |
| 德语                       |   `de`    |       `de`       | {{< icon name="lucide:square" label="否" >}} |
| 塞尔维亚语                 |   `sr`    |       `sr`       | {{< icon name="lucide:square" label="否" >}} |
| 俄语                       |   `ru`    |       `ru`       | {{< icon name="lucide:square" label="否" >}} |
| 罗马尼亚语                 |   `ro`    |       `ro`       | {{< icon name="lucide:square" label="否" >}} |
| 越南语                     |   `vi`    |       `vi`       | {{< icon name="lucide:square" label="否" >}} |
| 阿拉伯语                   |   `ar`    |       `ar`       | {{< icon name="lucide:square" label="否" >}} |
| 加泰罗尼亚语               |   `ca`    |       `ca`       | {{< icon name="lucide:square" label="否" >}} |
| 泰语                       |   `th`    |       `th`       | {{< icon name="lucide:square" label="否" >}} |
| 泰卢固语                   |   `te`    |       `te`       | {{< icon name="lucide:square" label="否" >}} |
| 印尼语                     |   `id`    |       `id`       | {{< icon name="lucide:square" label="否" >}} |
| 土耳其语                   |   `tr`    |       `tr`       | {{< icon name="lucide:square" label="否" >}} |
| 韩语                       |   `ko`    |       `ko`       | {{< icon name="lucide:square" label="否" >}} |
| 印地语                     |   `hi`    |       `hi`       | {{< icon name="lucide:square" label="否" >}} |
| 荷兰语                     |   `nl`    |       `nl`       | {{< icon name="lucide:square" label="否" >}} |
| 孟加拉语                   |   `bn`    |       `bn`       | {{< icon name="lucide:square" label="否" >}} |
| 日语 {{< version 0.3.1 >}} |   `ja`    |       `ja`       | {{< icon name="lucide:square" label="否" >}} |
| 瑞典语 {{< version 0.3.1 >}} |   `sv`    |       `sv`       | {{< icon name="lucide:square" label="否" >}} |
| 乌克兰语 {{< version 0.3.0 >}} |   `uk`    |       `uk`       | {{< icon name="lucide:square" label="否" >}} |

## 基本配置 {#language-configuration}

了解 [Hugo 多语言机制](https://gohugo.io/content-management/multilingual)后，在[网站配置](/docs/configuration/reference/)中定义各语言。

英语、中文和法语示例：

```toml
# 默认内容语言 ["en", "zh-cn", "fr", "pl", ...]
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

为每个页面的文件名加上语言后缀。

将 `my-page.md` 拆为三个文件：

* 英语：`my-page.en.md`
* 中文：`my-page.zh-cn.md`
* 法语：`my-page.fr.md`

{{< admonition >}}
菜单只显示已翻译的页面，缺失翻译时不会回退到默认语言。
{{< /admonition >}}

{{< admonition tip >}}
可通过[前置参数](https://gohugo.io/content-management/multilingual#translate-your-content)翻译网址。
{{< /admonition >}}

## 修改默认的翻译字符串 {#translation-strings}

主题为[支持的语言](#language-compatibility)提供默认界面文案。

如需新增语言或覆盖文案，在项目下创建 `i18n/<languageCode>.toml`，参考主题的 `i18n/en.toml` 编写。

欢迎通过 [{{< icon "lucide:git-pull-request" >}} 提交 PR](https://github.com/dillonzq/LoveIt/pulls) 贡献新语言翻译。
