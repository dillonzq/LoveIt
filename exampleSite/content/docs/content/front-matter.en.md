---
weight: 302
title: "Front Matter"
description: "Set per-page metadata, authors, featured images, and page options in front matter."
---

**Hugo** allows you to add front matter in `yaml`, `toml` or `json` to your content files.

{{< admonition >}}
**Not all** of the below front matters need to be set in each of your pages.
It is necessary only if the front matters and the `page` part in your [site configuration](/docs/configuration/reference/) are inconsistent.
{{< /admonition >}}

Here is a front matter example:

```yaml
---
title: "My First Post"
subtitle: ""
date: 2020-03-04T15:58:26+08:00
lastmod: 2020-03-04T15:58:26+08:00
draft: true
author: ""
authors: []
description: ""
license: ""
images: []
canonicalURL: ""

tags: []
categories: []

featuredImage: ""
featuredImageCaption: ""
featuredImagePreview: ""

hiddenFromHomePage: false
hiddenFromSearch: false
hiddenFromSearchEngines: false
lightbox: true
ruby: true
fraction: true
fontawesome: true
linkToMarkdown: true
linkToCanonical: true
rssFullText: false

toc:
  enable: true
  keepStatic: false
  auto: true
code:
  copy: true
  icon: true
  maxShownLines: 50
  lineNos: false
  wrap: false
  render:
    goat: true
    mermaid: true
    echarts: true
mermaid:
  renderer: pele
math:
  enable: false
  # ...
mapbox:
  # ...
share: true
comment:
  enable: true
  # ...
library:
  css:
    # someCSS = "some.css"
    # located in "assets/"
    # Or
    # someCSS = "https://cdn.example.com/some.css"
  js:
    # someJS = "some.js"
    # located in "assets/"
    # Or
    # someJS = "https://cdn.example.com/some.js"
seo:
  images: []
  # ...
---
```

* **title**: the title for the content.
* **subtitle**: {{< version 0.2.0 >}} the subtitle for the content.
* **date**: the datetime assigned to this page, which is usually fetched from the `date` field in front matter, but this behaviour is configurable in the [site configuration](/docs/configuration/reference/).
* **lastmod**: the datetime at which the content was last modified.
* **draft**: if `true`, the content will not be rendered unless the `--buildDrafts`/`-D` flag is passed to the `hugo` command.
* **author**: the author for the content: the key of an author in `params.authors` (any case), or a name. Without it, the content is by the site author `params.author`.
* **authors**: {{< version 0.4.3 >}} several authors for the content, such as `[alice, bob]`, each written like `author`. It replaces `author`. The post meta shows them separated by commas, like the tags.
  A value is looked up as the key of an author in `params.authors`, then as the name of the site author `params.author.name`, then as the name of an author in `params.authors`.
  An author found in the [site configuration](/docs/configuration/reference/) shows its link and avatar, and its `jobTitle`, `sameAs` and `alternateName` in the structured data.
  Another author shows only the name and the user icon, without a link; if the site has an `authors` [taxonomy](https://gohugo.io/content-management/taxonomies/), an author without a link links to its term page.
* **authorLink**: {{< version 1.0.0 deleted >}} add the author to `params.authors` with its `link` and set `author` to its key (see [Deprecated Options](/docs/upgrade/deprecated-options/)).
* **authorAvatar**: {{< version 1.0.0 deleted >}} add the author to `params.authors` with its `avatar` and set `author` to its key (see [Deprecated Options](/docs/upgrade/deprecated-options/)).
* **description**: the description for the content.
* **license**: the special license for this post.
* **images**: page images for Open Graph and Twitter Cards.
* **canonicalURL**: {{< version 0.4.3 >}} the URL of the original of a regular page that duplicates it, such as a post first published on Medium or dev.to.
  It replaces the permalink of the page in `<link rel="canonical">`, `og:url` and the structured data, telling search engines which URL you prefer them to show;
  they may still choose another one. A canonical URL other than the permalink also leaves the page out of the sitemap,
  and shows "Originally published at" with a link to it under the title of a post (see `linkToCanonical`).
  It must be an http(s) URL on a domain name, not an IP address, with no user or fragment: write an internationalized domain name in Punycode,
  and percent-encode the other non-ASCII characters and spaces, as a browser does when you copy a URL from its address bar.
  If the domain name of your site is internationalized, write `baseURL` in Punycode as well, so that a `canonicalURL` naming the page itself is recognized.
  An empty value, such as `canonicalURL: ""`, keeps the permalink; an invalid value, or any nonempty value on the home page, a section or a taxonomy, prints a build warning and is not used.

* **tags**: the tags for the content.
* **categories**: the categories for the content.

* **featuredImage**: the featured image for the content.
* **featuredImageCaption**: {{< version 0.4.3 >}} a caption under the featured image of the content, in inline Markdown, for example the credit of a photo: `Photo by [Jane Doe](https://example.com/jane) on [Pexels](https://www.pexels.com/)`. It is set per post.
* **featuredImagePreview**: the featured image for the content preview in the home page.

* **hiddenFromHomePage**: if `true`, the post will not be shown on the home page.
* **hiddenFromSearch**: {{< version 0.2.0 >}} if `true`, the content will not be shown in the search results. With the search engine `hugo`, its text is still in the public index files (see [Search](/docs/configuration/search/)).
* **hiddenFromSearchEngines**: {{< version 0.4.3 >}} if `true`, the content asks search engines not to index it and is left out of the sitemap (see [Search Engines and robots.txt](/docs/configuration/seo/#robots)).
* **lightbox**: {{< version 0.4.5 >}} if `true`, the linked images of the content open in a lightbox: Markdown images with a title, and images of the [`image` shortcode](/docs/shortcodes/image/) that are linked (see its **linked** parameter). It loads only on pages with such images, so enabling it for the whole site costs nothing on other pages. It replaces [**lightgallery**](/docs/upgrade/deprecated-options/) {{< version 1.0.0 deleted >}}.
* **ruby**: {{< version 0.2.0 >}} if `true`, the content will enable the [ruby extended syntax](/docs/content/markdown/#ruby).
* **fraction**: {{< version 0.2.0 >}} if `true`, the content will enable the [fraction extended syntax](/docs/content/markdown/#fraction).
* **fontawesome**: {{< version 0.2.0 >}} if `true`, the content will enable the [Font Awesome extended syntax](/docs/content/markdown/#fontawesome).
* **linkToMarkdown**: if `true`, the footer of the content will be shown the link to the original Markdown file.
* **editURL**: {{< version 1.0.0 >}} the link to edit this post, instead of the one of the [site configuration](/docs/configuration/edit-link/). `false` shows none.
* **linkToCanonical**: {{< version 0.4.3 >}} if `true`, a post with `canonicalURL` shows "Originally published at" and a link to it under its title.
* **rssFullText**: {{< version 0.2.4 >}} if `true`, the full text content will be shown in RSS.

* **toc**: {{< version 0.2.9 changed >}} the same as the `params.page.toc` part in the [site configuration](/docs/configuration/reference/), including `enable`, `keepStatic` (whether to keep the static table of contents in front of the content) and `auto`.
  `toc: true` shows it with the other options of the site configuration, and `toc: false` hides it.
  {{< version 1.0.0 >}} Pages other than posts and [documentation](/docs/content/documentation/) show it only with `toc: true`, or `enable: true` in `toc`, in their front matter, or in the `cascade` of a section for all its pages. `params.page.toc.enable` applies only to posts and documentation.
* **code**: {{< version 0.2.0 >}} the same as the `params.page.code` part in the [site configuration](/docs/configuration/reference/), including `copy`, `icon`, `maxShownLines`, `lineNos` / `wrap` (see [Code Blocks](/docs/content/code-blocks/)) and `render.goat` / `render.mermaid` / `render.echarts` (see [Diagrams](/docs/content/diagrams/)).
* **mermaid**: {{< version 0.4.2 >}} the same as the `params.page.mermaid` part in the [site configuration](/docs/configuration/reference/), including `renderer` (see [Diagrams](/docs/content/diagrams/)).
* **math**: {{< version 0.2.0 changed >}} the same as the `params.page.math` part in the [site configuration](/docs/configuration/reference/).
* **mapbox**: {{< version 0.2.0 >}} the same as the `params.page.mapbox` part in the [site configuration](/docs/configuration/reference/).
* **share**: the same as the `params.page.share` part in the [site configuration](/docs/configuration/reference/). {{< version 0.4.5 >}} It can be a list of buttons, such as `share: [X, Email]`; `share: true` shows the buttons of the site and `share: false` hides them.
* **comment**: {{< version 0.2.0 changed >}} the same as the `params.page.comment` part in the [site configuration](/docs/configuration/reference/). {{< version 0.4.2 >}} Set `comment.mastodon.url` to the URL of the Mastodon post whose replies are the comments of this page (see [Mastodon comments](/docs/configuration/reference/)). {{< version 0.4.3 >}} `comment.type` chooses the one comment system of this page, `comment: true` shows the comments of the site on this page and `comment: false` hides them.
* **library**: {{< version 0.2.7 >}} the same as the `params.page.library` part in the [site configuration](/docs/configuration/reference/).
* **seo**: {{< version 0.2.10 >}} the same as the `params.page.seo` part in the [site configuration](/docs/configuration/reference/).
  Two keys exist only in the front matter of a page, see [structured data](/docs/configuration/seo/#structured-data):
  * **seo.schemaType**: {{< version 0.4.5 >}} the schema.org type of a page that is no post, such as `AboutPage`, `ContactPage` or `ProfilePage`. The default is `WebPage`.
  * **seo.schema**: {{< version 0.4.5 >}} a list of schema.org nodes that the page adds, such as the software or the event that the page describes.
* **security**: {{< version 0.4.4 >}} `security.contentSecurityPolicy` adds sources and directives to the map of directives in `params.security.contentSecurityPolicy` for this page (see [Content-Security-Policy](/docs/configuration/cdn-and-csp/#csp)).

{{< admonition tip "Update lastmod automatically" >}}
The theme shows `lastmod` as the "Updated on" date at the end of a post, and uses it in the sitemap and structured data.
Instead of setting it by hand, set `enableGitInfo = true` in the site configuration:
Hugo then uses the date of the last Git commit that changed the content file, ahead of `lastmod` in the front matter.
To change that order, configure [front matter dates](https://gohugo.io/configuration/front-matter/#dates) in Hugo.
Hugo uses the first source that has a date. This order lets `lastmod` in the front matter win over the Git date,
and falls back to the file's modification time for files Git does not track:

```toml
[frontmatter]
  lastmod = ["lastmod", ":git", ":fileModTime", ":default"]
```

Put `":fileModTime"` first to always use the file's modification time instead.

Commit dates need the Git history: when a build service clones only the latest commit,
every page gets that commit's date. With GitHub Actions, set `fetch-depth: 0` for `actions/checkout`.
To show the [commit link](/docs/troubleshooting/#language-menu-git) next to the date, also set `params.gitRepo`.
{{< /admonition >}}

{{< admonition tip >}}
{{< version 0.2.10 >}}

**featuredImage** and **featuredImagePreview** support the complete usage of [local resource references](/docs/content/organization/).

If the page resource with `name: featured-image` or `name: featured-image-preview` is set in the front matter,
it is not necessary to set the parameter `featuredImage` or `featuredImagePreview`:

```yaml
resources:
- name: featured-image
  src: featured-image.jpg
- name: featured-image-preview
  src: featured-image-preview.jpg
```
{{< /admonition >}}
