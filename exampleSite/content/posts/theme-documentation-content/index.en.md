---
weight: 2
title: "Theme Documentation - Content"
date: 2020-03-05T15:58:26+08:00
lastmod: 2020-03-05T15:58:26+08:00
draft: false
author: "Dillon"
description: "Find out how to create and organize your content quickly and intuitively in LoveIt theme."
images: []
resources:
- name: "featured-image"
  src: "featured-image.jpg"

tags: ["content", "Markdown"]
categories: ["documentation"]

lightbox: true

toc:
  auto: false
math:
  enable: true
---

Find out how to create and organize your content quickly and intuitively in **LoveIt** theme.

<!--more-->

## 1 Contents Organization {#contents-organization}

A few suggestions to help you get a good looking site quickly:

* Keep posts in the `content/posts` directory, for example: `content/posts/my-first-post.md`
* Keep other pages in the `content` directory, for example: `content/about.md`
* {{< version 0.4.5 >}} Link to another content file by its relative path, for example: `[About](../about.md)`
* {{< version 1.0.0 changed >}} Or link to its page by the path from the home page, for example: `[About](/about/)`. The theme adds the subdirectory of the site and the language of the current page, unless the page sets a different `url`
* Local resources organization

{{< admonition note "Local Resource Reference" >}}
{{< version 0.2.10 >}}

There are three ways to reference local resources such as **images** and **music**:

1. Using [page resources](https://gohugo.io/content-management/page-resources/) in [page bundles](https://gohugo.io/content-management/page-bundles/).
   You can reference page resources by the value for `Resources.GetMatch` or the filepath of the resource relative to the page directory directly.
2. Store resources in the **assets** directory, which is `/assets` by default.
   The filepath of the resource to reference in the page is relative to the assets directory.
3. Store resources in the **static** directory, which is `/static` by default.
   The filepath of the resource to reference in the page is relative to the static directory.
   {{< version 1.0.0 changed >}} With a leading slash, such as `/images/cover.jpg`, it also works on a site in a subdirectory.

The **priority** of references is also in the above order.

There are many places in the theme where the above local resource references can be used,
such as **links**, **images**, `image` shortcode, `music` shortcode and some params in the **front matter**.

{{< version 0.4.2 >}} Images in page resources or in the assets directory are
[processed](https://gohugo.io/content-management/image-processing/) by Hugo.
This applies to Markdown images, the `image` shortcode, featured images and the home page avatar
(the header logo only gets its `width` and `height`):

* JPEG, PNG and WebP images get their `width` and `height`, which keeps the page from shifting while they load,
  and a `srcset` of WebP copies, so browsers download a size that fits the screen.
  {{< version 0.4.3 changed >}} Markdown images, the `image` shortcode and featured images get copies
  480, 768, 1024, 1440 and 1920 pixels wide (800 before): only those narrower than the image plus one at its own width,
  and 1920 pixels at most. Their `src` is the widest copy of at most 1024 pixels, or the narrowest copy when every copy is wider;
  the lightbox opens the original file.
  {{< version 0.4.3 >}} `widths` and `sizes` under `params.image` in the
  [site configuration](../theme-documentation-basics#site-configuration) set the widths of these copies and the `sizes` attribute,
  for example `widths = [800]` for a single copy as in earlier versions.
  Unlike earlier versions, the original file is no longer added to `srcset`,
  so browsers load images wider than 800 pixels as an 800 pixels wide copy; add a larger width to keep them sharp on wide or high-density screens.
  Up to five copies per image make a build without Hugo's resource cache (`resources/_gen` by default) noticeably slower;
  later builds reuse the cached copies. `widths = [480, 768, 1024]` builds faster, but images are less sharp on high-density screens.
  The home page avatar keeps its own widths (96, 192 and 288 pixels above the post list, else 128, 256 and 384) and is not affected by these settings,
  but the same rules apply to it: its copies stop at the largest of these widths and its `src` is the widest copy.
  Images follow their Exif orientation.
* GIF, BMP, TIFF and animated PNG or WebP images get their `width` and `height` only, so animations keep playing.
  So does an image Hugo cannot decode.
* SVG and other formats, files in the **static** directory and remote URLs are used as they are.
  Put an image in the page bundle or in **assets** to have it processed.

The featured image of a post and the home page avatar are loaded at once with `fetchpriority="high"`,
because they are usually the largest element in the first screen.
Other images use the browser's native lazy loading (`loading="lazy"`).
{{< /admonition >}}

### Section Pages {#section-pages}

{{< version 1.0.0 >}}

Each top-level directory in `content`, such as `content/docs`, is a section with its own page, `/docs/`, unless it has an `index.md` file. A directory inside it is a section when it has an `_index.md` file.
The section page shows the content of its `_index.md` file, if any, and then lists the pages of the section. When the list has several pages, only the first one shows the content.
The [search](../theme-documentation-basics#5-search) finds this content too, unless `hiddenFromSearch` is `true`.
`listStyle` in the front matter of `_index.md` chooses how:

```yaml
---
title: "Documentation"
listStyle: "simple"
---

New here? Start with the installation.
```

| `listStyle` | Shows | Suits |
|:------------|:------|:------|
| `archive` (default) | titles and dates, grouped by year | blogs |
| `summary` | featured images, summaries and tags, as on the home page | news, blogs |
| `simple` | titles, each with the `description` of the page, if any | documentation, projects |
| `cards` | a grid of cards, each with the featured image, title and `description` of the page | projects, portfolios |
| `none` | only the content of `_index.md` | pages that you lay out yourself |

`archive` sorts pages by date and puts those without a date at the end.
`summary`, `simple` and `cards` put pages with a nonzero `weight` in their front matter first, the lowest weight at the top, and then the others, the newest first.

`cards` shows `featuredImage` and uses `featuredImagePreview` only without it, while `summary` prefers the preview. Images are cropped to the ratio of 1200 × 630 pixels.

To change the default of all sections, set `params.section.listStyle` in the [site configuration](../theme-documentation-basics#site-configuration).

To list other sections than `posts` on the home page and in its RSS feed, name their directories in `params.home.posts.sections`, such as `["posts", "news"]`. `posts` includes the pages of other sections with `type: posts`. Pages with a `weight` come first here too.

### Documentation {#documentation}

{{< version 1.0.0 >}}

Pages in `content/docs` have a layout of their own: a tree of all pages beside the page, breadcrumbs above the title, and links to the previous and next pages. On narrow screens, buttons at the bottom open the tree and the table of contents.

To use it for another section, set the type of its pages in its `_index.md`. A site can have several documentations, each with its own tree:

```yaml
---
title: "Handbook"
cascade:
  type: docs
---
```

To keep the former look of `content/docs`, use `type: page` instead.

The tree follows the directories. Give each directory an `_index.md` file; without one, its pages are listed in the directory above it.
Pages with a `weight` in their front matter come first, the lowest weight at the top. The links to the previous and next pages follow the tree through the whole documentation.

These parameters in the front matter are all optional:

* **linkTitle**: a shorter title for the tree, the breadcrumbs and the links to the page.
* **sidebar.open**: `true` keeps a section open in the tree. Otherwise only the sections around the current page are open. In the `_index.md` at the root of the documentation, it opens the sections of the first level, except those with `false`.
* **sidebar.exclude**: `true` leaves the page, and those below it, out of the tree, the list of its section, and the links to the previous and next pages.
* **prev**, **next**: the path of another page to link to, such as `/docs/install`, or `false` for none.
* **listStyle**: how a section page lists its pages after its content: `simple` (default), `cards` or `none`. The default of the site, `params.section.listStyle`, does not apply here.

```yaml
---
title: "Install the Theme on Your Site"
linkTitle: "Installation"
weight: 1
next: "/docs/configuration"
---
```

The [table of contents](#front-matter), the [edit link](../theme-documentation-basics#edit-link) and the comments use the same options as in posts.

If your site has its own copy of `baseof.html`, update it from the theme's version, which has the tree and the button that opens it on narrow screens.

### Home Page Template {#home-template}

{{< version 1.0.0 >}}

`params.home.template` chooses what the home page looks like. A site in several languages can set it for each of them, under `[languages.<code>.params.home]`:

| Template | Shows |
| --- | --- |
| `profile` | a personal site or blog, the default: the profile, the content of `content/_index.md` and the posts |
| `landing` | a [landing page](#landing-pages): `hero` in the front matter of `content/_index.md`, then its content |

For a template of your own, create `layouts/_partials/home/templates/<name>.html` in your site and set `template = "<name>"`. A file named `profile.html` or `landing.html` replaces that template of the theme.
Put it together from the parts of the theme and your own HTML, for example a hero with your avatar above your posts:

```html
<div class="page landing">
  {{ partial "home/avatar.html" . }}
  {{ partial "home/hero.html" . }}
  {{ partial "home/social.html" . }}
  {{ partial "home/posts.html" . }}
</div>
```

| Part | Shows | Set in |
| --- | --- | --- |
| `home/avatar.html` | the avatar | `[params.home.profile]` |
| `home/social.html` | the social links | `[params.home.profile]`, `[params.social]` |
| `home/profile.html` | the avatar, title, subtitle and social links | `[params.home.profile]` |
| `home/hero.html` | a large title, a description, buttons and an image | `hero` in `content/_index.md` |
| `home/content.html` | the content | `content/_index.md` |
| `home/posts.html` | the posts, with page numbers | `[params.home.posts]` |

The class `page home` gives the look of the `profile` template, `page landing` that of a landing page. Give the page one `<h1>`: the hero has one, and so does the profile when it has a title.

### Landing Pages {#landing-pages}

{{< version 1.0.0 >}}

A landing page introduces a product or a project. For the home page, set `template = "landing"` in `[params.home]`; for a section or a single page, set `layout: landing` in its front matter.
It starts with a large title, a description, an image and buttons from `hero` in the front matter. The content follows, wider than in other pages. Lay it out with shortcodes such as [cards](../theme-documentation-extended-shortcodes#16-cards) and [tabs](../theme-documentation-extended-shortcodes#14-tabs):

```yaml
---
title: "My App"
layout: "landing" # not needed on the home page
description: "My App keeps your notes in sync."
hero:
  title: "Notes, *everywhere*"
  description: "Write on one device, read on **all** of them."
  image: "images/app.png"
  alt: "My App on a laptop and a phone"
  buttons:
    - { text: "Get started", href: "/docs/", icon: "fas fa-rocket" }
    - { text: "Source code", href: "https://github.com/me/my-app", type: "secondary" }
---

## Features

{{</* cards */>}}
  {{</* card title="Fast" icon="fas fa-bolt" description="Opens at once." */>}}
  {{</* card title="Private" icon="fas fa-lock" description="Your notes stay yours." */>}}
{{</* /cards */>}}
```

All fields of `hero` are optional:

* **title** and **description**: Markdown in one line. Without them, the hero shows the `title` and `description` of the page. `description: ""` shows none. `*Emphasis*` in the title stands out in color, underlined as if by hand.
* **image** and **alt**: a wide image below the buttons, such as a screenshot, and its alternative text. It can be a page resource, the path of a file under `assets/` or `static/` (with a leading slash for `static/`, such as `/images/app.png`), or a URL. To show it also when the page is shared, name it in [`images`](#front-matter).
* **buttons**: links with the options of the [button](../theme-documentation-extended-shortcodes#15-button) shortcode, `href`, `type` and `icon`, and their `text`.

On the home page, the profile and the posts no longer show, and `/page/2/` and the pages after it are gone. The RSS feed stays. A section no longer lists its pages.
Landing pages show no table of contents, comments or date.
If your site has its own copy of `baseof.html`, update it from the theme's version, which renders landing pages before their `<head>`.

The light behind the page has the colors `--hero-accent-color`, which is also that of the emphasis, and `--single-link-color`. Set them as [other colors](../theme-documentation-basics#style-customization).

## 2 Front Matter {#front-matter}

**Hugo** allows you to add front matter in `yaml`, `toml` or `json` to your content files.

{{< admonition >}}
**Not all** of the below front matters need to be set in each of your pages.
It is necessary only if the front matters and the `page` part in your [site configuration](../theme-documentation-basics#site-configuration) are inconsistent.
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
* **date**: the datetime assigned to this page, which is usually fetched from the `date` field in front matter, but this behaviour is configurable in the [site configuration](../theme-documentation-basics#site-configuration).
* **lastmod**: the datetime at which the content was last modified.
* **draft**: if `true`, the content will not be rendered unless the `--buildDrafts`/`-D` flag is passed to the `hugo` command.
* **author**: the author for the content: the key of an author in `params.authors` (any case), or a name. Without it, the content is by the site author `params.author`.
* **authors**: {{< version 0.4.3 >}} several authors for the content, such as `[alice, bob]`, each written like `author`. It replaces `author`. The post meta shows them separated by commas, like the tags.
  A value is looked up as the key of an author in `params.authors`, then as the name of the site author `params.author.name`, then as the name of an author in `params.authors`.
  An author found in the [site configuration](../theme-documentation-basics#site-configuration) shows its link and avatar, and its `jobTitle`, `sameAs` and `alternateName` in the structured data.
  Another author shows only the name and the user icon, without a link; if the site has an `authors` [taxonomy](https://gohugo.io/content-management/taxonomies/), an author without a link links to its term page.
* **authorLink**: {{< version 1.0.0 deleted >}} add the author to `params.authors` with its `link` and set `author` to its key (see [Deprecated Options](../theme-documentation-basics#deprecated-options)).
* **authorAvatar**: {{< version 1.0.0 deleted >}} add the author to `params.authors` with its `avatar` and set `author` to its key (see [Deprecated Options](../theme-documentation-basics#deprecated-options)).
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
* **hiddenFromSearch**: {{< version 0.2.0 >}} if `true`, the content will not be shown in the search results. With the search engine `hugo`, its text is still in the public index files (see [Search](../theme-documentation-basics#5-search)).
* **hiddenFromSearchEngines**: {{< version 0.4.3 >}} if `true`, the content asks search engines not to index it and is left out of the sitemap (see [Search Engines and robots.txt](../theme-documentation-basics#robots)).
* **lightbox**: {{< version 0.4.5 >}} if `true`, the linked images of the content open in a lightbox: Markdown images with a title, and images of the [`image` shortcode](../theme-documentation-extended-shortcodes#image) that are linked (see its **linked** parameter). It loads only on pages with such images, so enabling it for the whole site costs nothing on other pages. It replaces [**lightgallery**](../theme-documentation-basics#deprecated-options) {{< version 1.0.0 deleted >}}.
* **ruby**: {{< version 0.2.0 >}} if `true`, the content will enable the [ruby extended syntax](#ruby).
* **fraction**: {{< version 0.2.0 >}} if `true`, the content will enable the [fraction extended syntax](#fraction).
* **fontawesome**: {{< version 0.2.0 >}} if `true`, the content will enable the [Font Awesome extended syntax](#fontawesome).
* **linkToMarkdown**: if `true`, the footer of the content will be shown the link to the original Markdown file.
* **editURL**: {{< version 1.0.0 >}} the link to edit this post, instead of the one of the [site configuration](../theme-documentation-basics#edit-link). `false` shows none.
* **linkToCanonical**: {{< version 0.4.3 >}} if `true`, a post with `canonicalURL` shows "Originally published at" and a link to it under its title.
* **rssFullText**: {{< version 0.2.4 >}} if `true`, the full text content will be shown in RSS.

* **toc**: {{< version 0.2.9 changed >}} the same as the `params.page.toc` part in the [site configuration](../theme-documentation-basics#site-configuration), including `enable`, `keepStatic` (whether to keep the static table of contents in front of the content) and `auto`.
  `toc: true` shows it with the other options of the site configuration, and `toc: false` hides it.
  {{< version 1.0.0 >}} Pages other than posts and [documentation](#documentation) show it only with `toc: true`, or `enable: true` in `toc`, in their front matter, or in the `cascade` of a section for all its pages. `params.page.toc.enable` applies only to posts and documentation.
* **code**: {{< version 0.2.0 >}} the same as the `params.page.code` part in the [site configuration](../theme-documentation-basics#site-configuration), including `copy`, `icon`, `maxShownLines`, `lineNos` / `wrap` (see [Code Blocks](#code-blocks)) and `render.goat` / `render.mermaid` / `render.echarts` (see [Diagrams](#diagrams)).
* **mermaid**: {{< version 0.4.2 >}} the same as the `params.page.mermaid` part in the [site configuration](../theme-documentation-basics#site-configuration), including `renderer` (see [Diagrams](#diagrams)).
* **math**: {{< version 0.2.0 changed >}} the same as the `params.page.math` part in the [site configuration](../theme-documentation-basics#site-configuration).
* **mapbox**: {{< version 0.2.0 >}} the same as the `params.page.mapbox` part in the [site configuration](../theme-documentation-basics#site-configuration).
* **share**: the same as the `params.page.share` part in the [site configuration](../theme-documentation-basics#site-configuration). {{< version 0.4.5 >}} It can be a list of buttons, such as `share: [X, Email]`; `share: true` shows the buttons of the site and `share: false` hides them.
* **comment**: {{< version 0.2.0 changed >}} the same as the `params.page.comment` part in the [site configuration](../theme-documentation-basics#site-configuration). {{< version 0.4.2 >}} Set `comment.mastodon.url` to the URL of the Mastodon post whose replies are the comments of this page (see [Mastodon comments](../theme-documentation-basics#site-configuration)). {{< version 0.4.3 >}} `comment.type` chooses the one comment system of this page, `comment: true` shows the comments of the site on this page and `comment: false` hides them.
* **library**: {{< version 0.2.7 >}} the same as the `params.page.library` part in the [site configuration](../theme-documentation-basics#site-configuration).
* **seo**: {{< version 0.2.10 >}} the same as the `params.page.seo` part in the [site configuration](../theme-documentation-basics#site-configuration).
  Two keys exist only in the front matter of a page, see [structured data](#structured-data):
  * **seo.schemaType**: {{< version 0.4.5 >}} the schema.org type of a page that is no post, such as `AboutPage`, `ContactPage` or `ProfilePage`. The default is `WebPage`.
  * **seo.schema**: {{< version 0.4.5 >}} a list of schema.org nodes that the page adds, such as the software or the event that the page describes.
* **security**: {{< version 0.4.4 >}} `security.contentSecurityPolicy` adds sources and directives to the map of directives in `params.security.contentSecurityPolicy` for this page (see [Content-Security-Policy](../theme-documentation-basics#csp)).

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
To show the [commit link](../theme-documentation-basics/#language-menu-git) next to the date, also set `params.gitRepo`.
{{< /admonition >}}

{{< admonition tip >}}
{{< version 0.2.10 >}}

**featuredImage** and **featuredImagePreview** support the complete usage of [local resource references](#contents-organization).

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

### Structured data {#structured-data}

{{< version 0.4.5 >}}

Every page except the 404 page has one [JSON-LD](https://json-ld.org/) `@graph` for search engines: the site author (`params.author`) as a `Person`, the `WebSite`,
the page itself, its breadcrumbs (except on the home page), and for a post a `BlogPosting`. The nodes name each other by `@id`, so search engines see the posts and pages of the site as the work of the same person.
The home page, sections, taxonomies and terms are a `CollectionPage`, but [landing pages](#landing-pages) and a home page without posts from your own [template](#home-template) are a `WebPage`; the home page, sections and terms name the posts of the page as an `ItemList`.
The image of the `Person` is `params.author.avatar`, or else the avatar of the home profile when it is enabled.
A post links its Markdown as a `MediaObject` when it has a Markdown [output format](https://gohugo.io/configuration/output-formats/).

A page that is no post is a `WebPage`; `seo.schemaType` in the front matter chooses another type, such as `AboutPage`, `ContactPage` or `ProfilePage`. It has no effect on a post or a list page, and prints a warning there.
A `ProfilePage` is about the site author.

`seo.schema` in the front matter adds nodes to the graph. On a page that is no post, the first one is the main entity of the page, unless the page has one already: a `ProfilePage` is about the site author, and a list has its `ItemList`.
A node without `@id` gets the URL of the page with `#schema-1`, `#schema-2` and so on. Write the `@id` of the site author, the root URL of the site with `#person`, to name it:

```toml
+++
title = "My App"
[[seo.schema]]
"@type" = "SoftwareApplication"
name = "My App"
applicationCategory = "DeveloperApplication"
operatingSystem = "Web browser"
sameAs = ["https://github.com/me/my-app"]
author = { "@id" = "https://example.com/#person" }
+++
```

{{< admonition warning >}}
`seo.schema` must be a list, `[[seo.schema]]` in TOML or `schema: [...]` under `seo:` in YAML: Hugo writes the keys of a map in the front matter in lower case, and schema.org keys such as `sameAs` are case-sensitive. A map or a single value prints a warning.
{{< /admonition >}}

### Images for social sharing and structured data {#social-images}

{{< version 0.4.1 changed >}}

The images shown when a page is shared on social networks, and the images in its structured data,
come from the first of these that is set:

1. `seo.images` in the front matter
2. `images` in the front matter
3. the featured image: the `featured-image` resource or `featuredImage`, otherwise the `featured-image-preview` resource or `featuredImagePreview`
4. an image in the page bundle whose name contains `feature`, `cover` or `thumbnail`
5. `params.page.seo.images`, then `params.images`, then `params.seo.image` in the site configuration

Each image can be a page resource, the path of a file under `assets/` or `static/`, or a URL.
SVG images are left out of Open Graph and Twitter Cards because social networks cannot show them.

[Troubleshoot share images, Bluesky buttons and PDF links](../theme-documentation-basics/#sharing-and-files).

## 3 Content Summaries

**LoveIt** theme uses the summary of the content to display abstract information in the home page. Hugo can generate summaries of your content.

![Summary Preview](summary.png "Summary Preview")

### Automatic Summary Splitting

By default, Hugo automatically takes the first 70 words of your content as its summary.

You may customize the summary length by setting `summaryLength` in the [site configuration](../theme-documentation-basics#site-configuration).

If you are creating content in a [CJK]^(Chinese/Japanese/Korean) language and want to use Hugo’s automatic summary splitting, set `hasCJKLanguage` to `true` in your [site configuration](../theme-documentation-basics#site-configuration).

### Manual Summary Splitting

Alternatively, you may add the `<!--more-->` summary divider where you want to split the post.

Content that comes before the summary divider will be used as that content’s summary.

{{< admonition >}}
Be careful to enter `<!--more-->` exactly; i.e., all lowercase and with no whitespace.
{{< /admonition >}}

### Front Matter Summary

You might want your summary to be something other than the text that starts the post. In this case you can provide a separate summary in the `summary` variable of the post front matter.

### Use Description as Summary

You might want your description in the `description` variable of the post front matter as the summary.

You may add the `<!--more-->` summary divider at the start of the post. Keep content that comes before the summary divider empty. Then **LoveIt** theme will use your description as the summary.

### Priority Order of Summary Selection

Because there are multiple ways in which a summary can be specified it is useful to understand the order. It is as follows:

1. If there is a `<!--more-->` summary divider present in the post with content before it, the text up to the divider will be provided as per the manual summary split method.
2. Otherwise, if there is a summary variable in the post front matter, the value of the variable will be provided as per the front matter summary method.
3. Otherwise, if there is no `<!--more-->` summary divider, the text at the start of the post will be provided as per the automatic summary split method.
4. If the summary is still empty (for example, a `<!--more-->` divider with no content before it and no `summary` in the front matter), the `description` will be used as the summary.

In other words, the `description` is only a fallback: a `summary` in the front matter takes precedence over it, even if the post starts with an empty `<!--more-->` divider.

{{< admonition >}}
It is not recommended to include rich text block elements in the summary, which will cause typographic errors. Such as code blocks, pictures, tables, etc.
{{< /admonition >}}

## 4 Basic Markdown Syntax

This part is shown in the [basic markdown syntax page](../basic-markdown-syntax/).

## 5 Extended Markdown Syntax {#extended-markdown-syntax}

**LoveIt** theme has some extended syntax elements for you to write content.

### Code Blocks {#code-blocks}

{{< version 0.4.2 >}} The header of a code block has two buttons that let readers show or hide the line numbers and wrap or unwrap long lines.
A highlighted button means the feature is on.

The `lineNos` and `wrap` options set the state of a code block when the page loads.
A code block option overrides the front matter of the page (`code.lineNos` / `code.wrap`),
which overrides `lineNos` / `wrap` under `[params.page.code]` in your [site configuration](../theme-documentation-basics#site-configuration).
By default, line numbers are hidden and long lines are not wrapped.

````markdown
```bash {lineNos=true wrap=true}
echo "a long line that wraps instead of scrolling"
```
````

The rendered output looks like this:

```bash {lineNos=true wrap=true}
echo "a long line that wraps instead of scrolling: the quick brown fox jumps over the lazy dog, the quick brown fox jumps over the lazy dog"
```

{{< version 1.0.0 >}} The `title` option, such as a file name, replaces the language in the header. Keep it short: a long one is cut off at the end.

````markdown
```toml {title="hugo.toml"}
theme = "LoveIt"
```
````

The rendered output looks like this:

```toml {title="hugo.toml"}
theme = "LoveIt"
```

{{< version 1.0.0 >}} The header also shows an icon, chosen from the language and not from the title. To hide it, set `icon` to `false` under `[params.page.code]`, or under `code` in the front matter of the page.

The [`highlight` shortcode](../theme-documentation-built-in-shortcodes#3-highlight) takes the same options in its options string, such as `"lineNos=true,wrap=true"`.
In that string, write the `title` without quotes or commas, such as `"title=hugo.toml,lineNos=true"`.

#### Missing copy button {#copy-code}

By default, an expanded code block shows a copy button. A collapsed block shows none: select its header to expand it.
When a block exceeds `maxShownLines` (50 by default), it starts collapsed. All lines are still available.

To try both states, set these options in your site's `hugo.toml`:

```toml
[params.page.code]
  copy = true
  maxShownLines = 2
```

Paste both blocks below into a post. Remove any `copy` and `maxShownLines` entries under `code` in the post's front matter first, as they override the site settings.

````markdown
```bash
echo one
```

```bash
echo one
echo two
echo three
```
````

The first block starts open and the second starts closed. Expand the second, copy it and paste all three lines.
If the button is still missing, include the LoveIt version, `hugo version` output, the complete fenced block and the smallest configuration that reproduces it in [Discussions](https://github.com/dillonzq/LoveIt/discussions).

### Diagrams

The `goat`, `mermaid` and {{< version 1.0.0 >}} `echarts` code blocks are rendered as diagrams by default.
Set `goat = false`, `mermaid = false` or `echarts = false` under `[params.page.code.render]` in your [site configuration](../theme-documentation-basics#site-configuration)
(or `code.render.goat` / `code.render.mermaid` / `code.render.echarts` in the front matter of a page) to turn the corresponding code block render hook off.
The code block then falls back to a plain code block.

{{< version 0.4.2 changed >}} Mermaid diagrams are rendered with [Pele](https://pele.run) by default.
Set `renderer = "mermaid"` under `[params.page.mermaid]` (or `mermaid.renderer` in the front matter) to render them with the Mermaid library,
see the [mermaid shortcode](../theme-documentation-mermaid-shortcode#renderer) for the differences.

#### GoAT Diagrams (ASCII)

```goat
      .               .                .               .--- 1          .-- 1     / 1
     / \              |                |           .---+            .-+         +
    /   \         .---+---.         .--+--.        |   '--- 2      |   '-- 2   / \ 2
   +     +        |       |        |       |    ---+            ---+          +
  / \   / \     .-+-.   .-+-.     .+.     .+.      |   .--- 3      |   .-- 3   \ / 3
 /   \ /   \    |   |   |   |    |   |   |   |     '---+            '-+         +
 1   2 3   4    1   2   3   4    1   2   3   4         '--- 4          '-- 4     \ 4
```

#### Mermaid Diagrams

```mermaid
graph TD
    A[Enter Chart Definition] --> B(Preview)
    B --> C{decide}
    C --> D[Keep]
    C --> E[Edit Definition]
    E --> B
    D --> F[Save Image and Code]
    F --> B
```

#### ECharts Charts

{{< version 1.0.0 >}} See the [echarts shortcode](../theme-documentation-echarts-shortcode#code-block) for the syntax.

```echarts {height="20rem"}
title:
  text: Weekly visits
xAxis:
  type: category
  data: [Mon, Tue, Wed]
yAxis:
  type: value
series:
  - type: bar
    data: [3, 5, 2]
```

### Alerts {#alerts}

{{< version 0.4.0 >}}

A blockquote that starts with an alert type is rendered in the same style as the [`admonition` shortcode](../theme-documentation-extended-shortcodes/#4-admonition),
and accepts the same types.

```markdown
> [!NOTE]
> An alert with the default title.

> [!TIP] A custom title
> An alert with a custom title.

> [!WARNING]- Collapsed by default
> Add `-` after the type to collapse the alert, or `+` to keep it open.
```

The rendered output looks like this:

> [!NOTE]
> An alert with the default title.

> [!TIP] A custom title
> An alert with a custom title.

> [!WARNING]- Collapsed by default
> Add `-` after the type to collapse the alert, or `+` to keep it open.

### Emoji Support

This part is shown in the [emoji support page](../emoji-support/).

### Mathematical Formula

{{< version 0.2.11 changed >}}

**LoveIt** theme supports mathematical formulas based on [$\KaTeX$](https://katex.org/).

Set the property `enable = true` under `[params.page.math]` in your [site configuration](../theme-documentation-basics#site-configuration)
and the property `math: true` of the page front matter to enable the automatic rendering of mathematical formulas.
**$\KaTeX$** automatically renders formulas based on **specific delimiters**.

{{< admonition tip >}}
Here is a list of [$\TeX$ functions supported by $\KaTeX$](https://katex.org/docs/supported.html).
{{< /admonition >}}

{{< admonition >}}
Since Hugo generates HTML documents according to the syntax such as `_`/`*`/`>>` when rendering Markdown documents,
and some text content in the form of escape characters
(such as `\(`/`\)`/`\[`/`\]`/`\\`) escape processing will be performed automatically,
therefore, additional escape character expressions are required for these places to achieve automatic rendering:

* `_` -> `\_`
* `*` -> `\*`
* `>>` -> `\>>`
* `\(` -> `\\(`
* `\)` -> `\\)`
* `\[` -> `\\[`
* `\]` -> `\\]`
* `\\` -> `\\\\`
{{< /admonition >}}

**LoveIt** theme supports [`raw` shortcode](../theme-documentation-extended-shortcodes#12-raw) to avoid these escape characters,
which helps you write raw mathematical formula content.

Example `raw` input:

```markdown
Inline Formula: {{</* raw */>}}\(\mathbf{E}=\sum_{i} \mathbf{E}_{i}=\mathbf{E}_{1}+\mathbf{E}_{2}+\mathbf{E}_{3}+\cdots\){{</* /raw */>}}

Block Formula:

{{</* raw */>}}
\[ a=b+c \\ d+e=f \]
{{</* /raw */>}}
```

The rendered output looks like this:

Inline Formula: {{< raw >}}\(\mathbf{E}=\sum_{i} \mathbf{E}_{i}=\mathbf{E}_{1}+\mathbf{E}_{2}+\mathbf{E}_{3}+\cdots\){{< /raw >}}

Block Formula:

{{< raw >}}
\[ a=b+c \\ d+e=f \]
{{< /raw >}}

#### Inline Formula

The default inline delimiters are:

* `$ ... $`
* `\( ... \)` (escaped: `\\( ... \\)`)

For example:

```markdown
$c = \pm\sqrt{a^2 + b^2}$ and \\(f(x)=\int_{-\infty}^{\infty} \hat{f}(\xi) e^{2 \pi i \xi x} d \xi\\)
```

The rendered output looks like this:

$c = \pm\sqrt{a^2 + b^2}$ and \\(f(x)=\int_{-\infty}^{\infty} \hat{f}(\xi) e^{2 \pi i \xi x} d \xi\\)

#### Block Formula

The default block delimiters are:

* `$$ ... $$`
* `\[ ... \]` (escaped: `\\[ ... \\]`)
* `\begin{equation} ... \end{equation}` (unnumbered: `\begin{equation*} ... \end{equation*}`)
* `\begin{align} ... \end{align}` (unnumbered: `\begin{align*} ... \end{align*}`)
* `\begin{alignat} ... \end{alignat}` (unnumbered: `\begin{alignat*} ... \end{alignat*}`)
* `\begin{gather} ... \end{gather}` (unnumbered: `\begin{gather*} ... \end{gather*}`)
* `\begin{CD} ... \end{CD}`

For example:

```markdown
$$ c = \pm\sqrt{a^2 + b^2} $$

\\[ f(x)=\int_{-\infty}^{\infty} \hat{f}(\xi) e^{2 \pi i \xi x} d \xi \\]

\begin{equation*}
  \rho \frac{\mathrm{D} \mathbf{v}}{\mathrm{D} t}=\nabla \cdot \mathbb{P}+\rho \mathbf{f}
\end{equation*}

\begin{equation}
  \mathbf{E}=\sum_{i} \mathbf{E}\_{i}=\mathbf{E}\_{1}+\mathbf{E}\_{2}+\mathbf{E}_{3}+\cdots
\end{equation}

\begin{align}
  a&=b+c \\\\
  d+e&=f
\end{align}

\begin{alignat}{2}
   10&x+&3&y = 2 \\\\
   3&x+&13&y = 4
\end{alignat}

\begin{gather}
   a=b \\\\
   e=b+c
\end{gather}

\begin{CD}
   A @>a\>> B \\\\
@VbVV @AAcA \\\\
   C @= D
\end{CD}
```

The rendered output looks like this:

$$ c = \pm\sqrt{a^2 + b^2} $$

\\[ f(x)=\int_{-\infty}^{\infty} \hat{f}(\xi) e^{2 \pi i \xi x} d \xi \\]

\begin{equation*}
  \rho \frac{\mathrm{D} \mathbf{v}}{\mathrm{D} t}=\nabla \cdot \mathbb{P}+\rho \mathbf{f}
\end{equation*}

\begin{equation}
  \mathbf{E}=\sum_{i} \mathbf{E}\_{i}=\mathbf{E}\_{1}+\mathbf{E}\_{2}+\mathbf{E}_{3}+\cdots
\end{equation}

\begin{align}
  a&=b+c \\\\
  d+e&=f
\end{align}

\begin{alignat}{2}
   10&x+&3&y = 2 \\\\
   3&x+&13&y = 4
\end{alignat}

\begin{gather}
   a=b \\\\
   e=b+c
\end{gather}

\begin{CD}
   A @>a\>> B \\\\
@VbVV @AAcA \\\\
   C @= D
\end{CD}

{{< admonition tip >}}
You can add more inline and block delimiters in your [site configuration](../theme-documentation-basics#site-configuration).
{{< /admonition >}}

#### Copy-tex

**[Copy-tex](https://github.com/Khan/KaTeX/tree/master/contrib/copy-tex)** is an extension for **$\KaTeX$**.

By the extension, when selecting and copying $\KaTeX$ rendered elements, copies their $\LaTeX$ source to the clipboard.

Copy-tex is on by default when math is enabled. Set the property `copyTex = false` under `[params.page.math]` in your [site configuration](../theme-documentation-basics#site-configuration) to disable it.

Select and copy the formula rendered in the previous section, and you can find that the copied content is the $\LaTeX$ source code.

#### mhchem

**[mhchem](https://github.com/Khan/KaTeX/tree/master/contrib/mhchem)** is an extension for **$\KaTeX$**.

By the extension, you can write beautiful chemical equations easily in your pages.

mhchem is on by default when math is enabled. Set the property `mhchem = false` under `[params.page.math]` in your [site configuration](../theme-documentation-basics#site-configuration) to disable it.

```markdown
$$ \ce{CO2 + C -> 2 CO} $$

$$ \ce{Hg^2+ ->[I-] HgI2 ->[I-] [Hg^{II}I4]^2-} $$
```

The rendered output looks like this:

$$ \ce{CO2 + C -> 2 CO} $$

$$ \ce{Hg^2+ ->[I-] HgI2 ->[I-] [Hg^{II}I4]^2-} $$

#### Server-side Rendering

{{< version 0.4.0 >}}

**LoveIt** theme also provides a [passthrough render hook](https://gohugo.io/render-hooks/passthrough/),
which renders formulas into HTML at build time with Hugo's [`transform.ToMath`](https://gohugo.io/functions/transform/tomath/).
These formulas need neither the extra escape characters above nor JavaScript: when `[params.page.math]` is disabled, pages that contain them only load the $\KaTeX$ stylesheet.

Hugo does not read the `markup` configuration from themes, so enable the Goldmark passthrough extension in your own [site configuration](../theme-documentation-basics#site-configuration):

```toml
[markup.goldmark.extensions.passthrough]
  enable = true
  [markup.goldmark.extensions.passthrough.delimiters]
    block = [["\\[", "\\]"], ["$$", "$$"]]
    inline = [["\\(", "\\)"]]
```

{{< admonition note >}}
Formulas between these delimiters are rendered on the server whether or not `[params.page.math]` is enabled,
and an invalid formula stops the build with its position.
{{< /admonition >}}

### Ruby Annotation {#ruby}

An extended Markdown syntax for **ruby annotation** is supported in **LoveIt** theme:

```markdown
[Hugo]^(An open-source static site generator)
```

The rendered output looks like this:

[Hugo]^(An open-source static site generator)

### Fraction {#fraction}

{{< version 0.2.0 >}}

An extended Markdown syntax for **fraction** is supported in **LoveIt** theme:

```markdown
[Light]/[Dark]

[99]/[100]
```

The rendered output looks like this:

[Light]/[Dark]

[99]/[100]

### Font Awesome {#fontawesome}

**LoveIt** theme uses [Font Awesome](https://fontawesome.com/) as the icon library.
You can easily use these icons in your pages, with the syntax below or the [`icon` shortcode](../theme-documentation-extended-shortcodes#20-icon).

Get the `class` of icons you wanted from the [Font Awesome website](https://fontawesome.com/icons?d=gallery).

```markdown
Gone camping! :(fas fa-campground): Be back soon.

That is so funny! :(far fa-grin-tears):
```

The rendered output looks like this:

Gone camping! :(fas fa-campground): Be back soon.

That is so funny! :(far fa-grin-tears):

{{< version 0.4.4 changed >}} Icons are inline SVG, also those written as `<i class="fas fa-campground"></i>`,
so the page does not load the Font Awesome stylesheet and webfonts.
It still loads them for icons that cannot be inlined: icons with
[Font Awesome modifiers](https://docs.fontawesome.com/web/style/basics) such as `fa-spin` or `fa-2x`,
with other HTML attributes such as `style`, and in the `raw` and `typeit` shortcodes.
Set `fontawesomeCSS: true` in the front matter if your own scripts add icons to the page.

### Escape character {#escape-character}

In some special cases (when writing this theme documentation :(far fa-grin-squint-tears):),
your content will conflict with basic or extended Markdown syntax, and it is inevitable.

The escape character syntax can help you build the content you wanted:

```markdown
{?X} -> X
```

For example, two `:` will enable emoji syntax, which is not the behavior you want. The escape character syntax is like this:

```markdown
{?:}joy:
```

The rendered output looks like this:

**{?:}joy{?:}** instead of **:joy:**

{{< admonition tip >}}
This is related to **[an issue for Hugo](https://github.com/gohugoio/hugo/issues/4978)**, which has not been resolved.
{{< /admonition >}}

{{< admonition note >}}
The escape syntax, ruby annotation, fraction, and Font Awesome extended syntaxes do not run inside code blocks, inline code, HTML attributes, `<script>`, `<style>`, `<svg>`, or math markup.
{{< version 1.0.0 changed >}} The escape syntax `{?X}` no longer applies in code: write the characters as they are. In ordinary Markdown code blocks, use Hugo's native `{{</*/* name */*/>}}` comment syntax to show shortcodes (place such examples outside shortcodes that render their body again, such as `admonition`, which would run them).
{{< /admonition >}}

Another example is:

```markdown
[link{?]}(#escape-character)
```

The rendered output looks like this:

**[link{?]}(#escape-character)** instead of **[link](#escape-character)**.
