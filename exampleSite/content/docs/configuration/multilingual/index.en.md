---
weight: 206
title: "Multilingual and i18n"
description: "Set up multiple languages, hreflang links, language-specific menus, and custom translation strings."
lightbox: true
---

**LoveIt** theme is fully compatible with Hugo multilingual mode, which provides in-browser language switching.

{{< version 0.4.4 >}} When a page has at least two published HTML versions, each includes `hreflang` links in its `<head>` for all versions, including itself.
Pages hidden from search engines and copies whose `canonicalURL` points elsewhere do not count or appear in these links.
If the set includes a version in `defaultContentLanguage`, the `x-default` link points to that version.

On the home page and in section, tag and category lists, each page has its own canonical URL and `og:url`.
Only the first page includes `hreflang` links because the same page number in different languages can list different pages.

To change only the page size, set `params.home.posts.paginate` for the home page, `params.section.paginate` for sections or `params.list.paginate` for tag and category lists.
These settings preserve the theme's filters and grouping.

Hugo caches the first call to `.Paginate`. If you override a list layout, paginate your collection in the `paginate` block before Hugo renders the `<head>`.
For a collection named `$pages`, use `{{ .Scratch.Set "loveit.pager" (.Paginate $pages 20) }}` and read the pager in the `content` block with `.Scratch.Get "loveit.pager"`.
Here `20` is the page size. Without it, Hugo uses `pagination.pagerSize` and ignores the theme settings above.
For a custom home page, preserve the `params.home.posts.enable` and `hiddenFromHomePage` checks in `layouts/_partials/function/paginate.html` to keep the same visibility rules. A [home page template](/docs/content/home-and-landing/#home-template) with the part `home/posts.html` needs none of this. If something above the posts reads `.Paginator`, start the template with `{{ $posts := partial "home/posts.html" . }}` and show `{{ $posts }}` where the posts go.
The term layout and sections with the `archive` [list style](/docs/content/sections/) iterate `.PageGroups`, so group your collection by year with `.GroupByDate "2006"` before pagination. If you use an ungrouped collection, iterate `.Pages` in the content block instead.

If you override `layouts/baseof.html`, keep the `paginate` block, the URL calculation that follows it and the cleanup at both ends of the template.

![Language Switch](language-switch.gif "Language Switch")

## Compatibility {#language-compatibility}

| Language                       | Hugo Code | HTML `lang` Attribute |       Theme Docs        |
|:-------------------------------|:---------:|:---------------------:|:-----------------------:|
| English                        |   `en`    |         `en`          | :(far fa-check-square): |
| Simplified Chinese             |  `zh-cn`  |        `zh-CN`        | :(far fa-check-square): |
| Traditional Chinese            |  `zh-tw`  |        `zh-TW`        |    :(far fa-square):    |
| French                         |   `fr`    |         `fr`          |    :(far fa-square):    |
| Polish                         |   `pl`    |         `pl`          |    :(far fa-square):    |
| Portuguese (Brazil)            |  `pt-br`  |        `pt-BR`        |    :(far fa-square):    |
| Italian                        |   `it`    |         `it`          |    :(far fa-square):    |
| Spanish                        |   `es`    |         `es`          |    :(far fa-square):    |
| German                         |   `de`    |         `de`          |    :(far fa-square):    |
| Serbian                        |   `sr`    |         `sr`          |    :(far fa-square):    |
| Russian                        |   `ru`    |         `ru`          |    :(far fa-square):    |
| Romanian                       |   `ro`    |         `ro`          |    :(far fa-square):    |
| Vietnamese                     |   `vi`    |         `vi`          |    :(far fa-square):    |
| Arabic                         |   `ar`    |         `ar`          |    :(far fa-square):    |
| Catalan                        |   `ca`    |         `ca`          |    :(far fa-square):    |
| Thai                           |   `th`    |         `th`          |    :(far fa-square):    |
| Telugu                         |   `te`    |         `te`          |    :(far fa-square):    |
| Indonesian                     |   `id`    |         `id`          |    :(far fa-square):    |
| Turkish                        |   `tr`    |         `tr`          |    :(far fa-square):    |
| Korean                         |   `ko`    |         `ko`          |    :(far fa-square):    |
| Hindi                          |   `hi`    |         `hi`          |    :(far fa-square):    |
| Dutch                          |   `nl`    |         `nl`          |    :(far fa-square):    |
| Bengali                        |   `bn`    |         `bn`          |    :(far fa-square):    |
| Japanese {{< version 0.3.1 >}} |   `ja`    |         `ja`          |    :(far fa-square):    |
| Swedish {{< version 0.3.1 >}}  |   `sv`    |         `sv`          |    :(far fa-square):    |
| Ukrainian {{< version 0.3.0 >}} |   `uk`    |         `uk`          |    :(far fa-square):    |

## Basic Configuration {#language-configuration}

After learning [how Hugo handle multilingual websites](https://gohugo.io/content-management/multilingual), define your languages in your [site configuration](/docs/configuration/reference/).

For example with English, Chinese and French website:

```toml
# determines default content language ["en", "zh-cn", "fr", "pl", ...]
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

Then, for each new page, append the language code to the file name.

Single file `my-page.md` is split in three files:

* in English: `my-page.en.md`
* in Chinese: `my-page.zh-cn.md`
* in French: `my-page.fr.md`

{{< admonition >}}
Be aware that only translated pages are displayed in menu. It’s not replaced with default language content.
{{< /admonition >}}

{{< admonition tip >}}
Use [Front Matter parameter](https://gohugo.io/content-management/multilingual#translate-your-content) to translate urls too.
{{< /admonition >}}

## Overwrite Translation Strings {#translation-strings}

Translations strings are used for common default values used in the theme. Translations are available in [some languages](#language-compatibility), but you may use another language or want to override default values.

To override these values, create a new file in your local i18n folder `i18n/<languageCode>.toml` and inspire yourself from `i18n/en.toml` of the theme.

By the way, as these translations could be used by other people, please take the time to propose a translation by [:(fas fa-code-branch): making a PR](https://github.com/dillonzq/LoveIt/pulls) to the theme!
