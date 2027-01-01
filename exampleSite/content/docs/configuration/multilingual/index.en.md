---
weight: 206
title: "Multilingual and i18n"
description: "Set up multiple languages, hreflang links, language-specific menus, and custom translation strings."
lightbox: true
---

**LoveIt** supports Hugo's multilingual mode and in-browser language switching.

{{< version 0.4.4 >}} Pages with two or more published HTML translations output `hreflang` links in `<head>` for every translation, including themselves.
Pages hidden from search engines or using an external `canonicalURL` are excluded.
If a `defaultContentLanguage` version exists in the set, `x-default` points to it.

Paginated lists (home, section, tag, and category) give each page its own canonical URL and `og:url`.
Only page 1 includes `hreflang` links, since later pages may list different items across languages.

To adjust page sizes while keeping theme filters and grouping, use these settings:

* Home page: `params.home.posts.paginate`
* Sections: `params.section.paginate`
* Tag and category lists: `params.list.paginate`

Hugo caches the first `.Paginate` call. When overriding a list layout, paginate inside the `paginate` block before `<head>` renders:

* Store the pager for `$pages` with `{{ .Scratch.Set "loveit.pager" (.Paginate $pages 20) }}` and read it in `content` via `.Scratch.Get "loveit.pager"`.
* `20` sets the page size; omitting it falls back to `pagination.pagerSize` instead of the theme settings.
* For custom home pages, keep the `params.home.posts.enable` and `hiddenFromHomePage` checks from `layouts/_partials/function/paginate.html`. A [home page template](/docs/content/home-and-landing/#home-template) using `home/posts.html` handles this automatically; if anything above the posts reads `.Paginator`, start with `{{ $posts := partial "home/posts.html" . }}` and render `{{ $posts }}` where needed.
* Term layouts and `archive` [sections](/docs/content/sections/) iterate `.PageGroups`: group by year with `.GroupByDate "2006"` before paginating, or iterate `.Pages` for ungrouped lists.
* If overriding `layouts/baseof.html`, preserve the `paginate` block, the URL calculation below it, and the cleanup at both ends.

![Language Switch](language-switch.gif "Language Switch")

## Compatibility {#language-compatibility}

| Language                       | Hugo Code | HTML `lang` Attribute |       Theme Docs        |
|:-------------------------------|:---------:|:---------------------:|:-----------------------:|
| English                        |   `en`    |         `en`          | {{< icon name="lucide:square-check" label="Yes" >}} |
| Simplified Chinese             |  `zh-cn`  |        `zh-CN`        | {{< icon name="lucide:square-check" label="Yes" >}} |
| Traditional Chinese            |  `zh-tw`  |        `zh-TW`        | {{< icon name="lucide:square" label="No" >}} |
| French                         |   `fr`    |         `fr`          | {{< icon name="lucide:square" label="No" >}} |
| Polish                         |   `pl`    |         `pl`          | {{< icon name="lucide:square" label="No" >}} |
| Portuguese (Brazil)            |  `pt-br`  |        `pt-BR`        | {{< icon name="lucide:square" label="No" >}} |
| Italian                        |   `it`    |         `it`          | {{< icon name="lucide:square" label="No" >}} |
| Spanish                        |   `es`    |         `es`          | {{< icon name="lucide:square" label="No" >}} |
| German                         |   `de`    |         `de`          | {{< icon name="lucide:square" label="No" >}} |
| Serbian                        |   `sr`    |         `sr`          | {{< icon name="lucide:square" label="No" >}} |
| Russian                        |   `ru`    |         `ru`          | {{< icon name="lucide:square" label="No" >}} |
| Romanian                       |   `ro`    |         `ro`          | {{< icon name="lucide:square" label="No" >}} |
| Vietnamese                     |   `vi`    |         `vi`          | {{< icon name="lucide:square" label="No" >}} |
| Arabic                         |   `ar`    |         `ar`          | {{< icon name="lucide:square" label="No" >}} |
| Catalan                        |   `ca`    |         `ca`          | {{< icon name="lucide:square" label="No" >}} |
| Thai                           |   `th`    |         `th`          | {{< icon name="lucide:square" label="No" >}} |
| Telugu                         |   `te`    |         `te`          | {{< icon name="lucide:square" label="No" >}} |
| Indonesian                     |   `id`    |         `id`          | {{< icon name="lucide:square" label="No" >}} |
| Turkish                        |   `tr`    |         `tr`          | {{< icon name="lucide:square" label="No" >}} |
| Korean                         |   `ko`    |         `ko`          | {{< icon name="lucide:square" label="No" >}} |
| Hindi                          |   `hi`    |         `hi`          | {{< icon name="lucide:square" label="No" >}} |
| Dutch                          |   `nl`    |         `nl`          | {{< icon name="lucide:square" label="No" >}} |
| Bengali                        |   `bn`    |         `bn`          | {{< icon name="lucide:square" label="No" >}} |
| Japanese {{< version 0.3.1 >}} |   `ja`    |         `ja`          | {{< icon name="lucide:square" label="No" >}} |
| Swedish {{< version 0.3.1 >}}  |   `sv`    |         `sv`          | {{< icon name="lucide:square" label="No" >}} |
| Ukrainian {{< version 0.3.0 >}} |   `uk`    |         `uk`          | {{< icon name="lucide:square" label="No" >}} |

## Basic Configuration {#language-configuration}

See [Hugo multilingual mode](https://gohugo.io/content-management/multilingual), then define your languages in your [site configuration](/docs/configuration/reference/).

Example with English, Chinese, and French:

```toml
# Default content language ["en", "zh-cn", "fr", "pl", ...]
defaultContentLanguage = "en"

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
      name = "Catégories"
      pre = ""
      post = ""
      url = "/categories/"
      title = ""
```

Append the language code to each page's filename.

Split `my-page.md` into three files:

* English: `my-page.en.md`
* Chinese: `my-page.zh-cn.md`
* French: `my-page.fr.md`

{{< admonition >}}
Menus show only translated pages; missing translations do not fall back to the default language.
{{< /admonition >}}

{{< admonition tip >}}
Translate URLs using [front matter parameters](https://gohugo.io/content-management/multilingual#translate-your-content).
{{< /admonition >}}

## Overwrite Translation Strings {#translation-strings}

LoveIt ships default UI strings for [supported languages](#language-compatibility).

To add a language or override strings, create `i18n/<languageCode>.toml` in your project using the theme's `i18n/en.toml` as reference.

To share a new translation, open a [{{< icon "lucide:git-pull-request" >}} pull request](https://github.com/dillonzq/LoveIt/pulls).
