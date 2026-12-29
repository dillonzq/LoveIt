---
weight: 4
title: "Theme Documentation - Extended Shortcodes"
date: 2020-03-03T16:29:41+08:00
lastmod: 2020-06-12T10:10:13+03:00
draft: false
author: "Dillon"
description: "LoveIt theme provides multiple shortcodes on top of built-in ones in Hugo."
images: []
resources:
- name: "featured-image"
  src: "featured-image.jpg"
- name: "featured-image-preview"
  src: "featured-image-preview.jpg"

tags: ["shortcodes"]
categories: ["documentation"]

lightbox: true

math:
  enable: true
---

**LoveIt** theme provides multiple shortcodes on top of built-in ones in Hugo.

<!--more-->

In a heading, write shortcodes with `{{%/* */%}}`, which needs `markup.goldmark.renderer.unsafe = true`:

```markdown
## About {{%/* link "https://gohugo.io/" "Hugo" */%}}
```

With `{{</* */>}}`, the table of contents leaves the shortcode out, and the ID that Hugo generates changes when you edit the page: set one yourself, such as `{#about-hugo}`.

## 1 style

{{< version 0.5.0 changed >}}

`style` is a shortcode to insert custom style in your page.

The `style` shortcode has two positional parameters.

The **first** one is the custom style content in CSS,
which supports [nested rules](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_nesting)
and `&` referring to this parent HTML element.

And the **second** one is the tag name of the HTML element wrapping the content you want to change style, and whose default value is `div`.

Example `style` input:

```markdown
{{</* style "text-align:right; strong{color:#00b1ff;}" */>}}
This is a **right-aligned** paragraph.
{{</* /style */>}}
```

The rendered output looks like this:

{{< style "text-align:right; strong{color:#00b1ff;}" >}}
This is a **right-aligned** paragraph.
{{< /style >}}

{{< admonition warning "Deprecated: Sass syntax" >}}
{{< version 0.5.0 deprecated >}} Sass syntax that is not CSS, such as `$variables`, `&-suffix`, `//` comments and `mix()`, still works in most cases, with [Dart Sass](https://gohugo.io/functions/css/sass/#dart-sass) and a warning, until 0.6.0 removes it.
Put `@keyframes` and `@font-face` in [`assets/css/custom.css`](../theme-documentation-basics#style-customization). Sums such as `10px + 5px` need `calc()`.
{{< /admonition >}}

## 2 link

{{< version 0.2.0 >}}

`link` shortcode is an alternative to [Markdown link syntax](../basic-markdown-syntax#links). `link` shortcode can provide some other features and can be used in code blocks.

{{< admonition tip >}}
{{< version 0.2.10 >}} The complete usage of [local resource references](../theme-documentation-content#contents-organization) is supported.
{{< /admonition >}}

The `link` shortcode has the following named parameters:

* **href** *[required]* (**first** positional parameter)

    Destination of the link.

* **content** *[optional]* (**second** positional parameter)

    Content of the link. When using positional parameters, default value is the value of **href** parameter.
    When using named parameters, there is **no default value**: if `content` is omitted, the link is rendered as an empty `a` tag, so always set `content=` explicitly.

    *Markdown or HTML format is supported.*

* **title** *[optional]* (**third** positional parameter)

    `title` attribute of the HTML `a` tag, which will be shown when hovering on the link.

* **class** *[optional]*

    `class` attribute of the HTML `a` tag.

* **rel** *[optional]*

    Additional `rel` attributes of the HTML `a` tag.

Example `link` input:

```markdown
{{</* link "https://assemble.io" */>}}
Or
{{</* link href="https://assemble.io" content="https://assemble.io" */>}}

{{</* link "mailto:contact@revolunet.com" */>}}
Or
{{</* link href="mailto:contact@revolunet.com" content="mailto:contact@revolunet.com" */>}}

{{</* link "https://assemble.io" Assemble */>}}
Or
{{</* link href="https://assemble.io" content=Assemble */>}}
```

The rendered output looks like this:

* {{< link "https://assemble.io" >}}
* {{< link "mailto:contact@revolunet.com" >}}
* {{< link "https://assemble.io" Assemble >}}

Example `link` input with a title:

```markdown
{{</* link "https://github.com/upstage/" Upstage "Visit Upstage!" */>}}
Or
{{</* link href="https://github.com/upstage/" content=Upstage title="Visit Upstage!" */>}}
```

The rendered output looks like this (hover over the link, there should be a tooltip):

{{< link "https://github.com/upstage/" Upstage "Visit Upstage!" >}}

## 3 image {#image}

{{< version 0.4.2 changed >}}

`image` shortcode is an alternative to [`figure` shortcode](../theme-documentation-built-in-shortcodes#figure). `image` shortcode uses Hugo's [image processing](../theme-documentation-content#contents-organization) and native lazy loading, and can open in the [lightbox](../theme-documentation-content#front-matter).

{{< admonition tip >}}
{{< version 0.2.10 >}} The complete usage of [local resource references](../theme-documentation-content#contents-organization) is supported.
{{< /admonition >}}

The `image` shortcode has the following named parameters:

* **src** *[required]* (**first** positional parameter)

    URL of the image to be displayed.

* **alt** *[optional]* (**second** positional parameter)

    Alternate text for the image if the image cannot be displayed, default value is the value of **src** parameter.

    *Markdown or HTML format is supported.*

* **caption** *[optional]* (**third** positional parameter)

    Image caption.

    *Markdown or HTML format is supported.*

* **title** *[optional]*

    Image title that will be shown when hovering on the image.

* **class** *[optional]*

    `class` attribute of the HTML `figure` tag. Named parameter only, and it takes effect only when **caption** is set, because the `figure` tag is only rendered with a caption.

* **src_s** *[optional]*

    URL of a smaller image for low-density screens. {{< version 0.4.5 changed >}} It has no effect on an image Hugo processes, which has its own smaller copies.

* **src_l** *[optional]*

    URL of the HD image that the link and the lightbox open, default value is the value of **src** parameter.

* **height** *[optional]*

    `height` attribute of the image. {{< version 0.4.2 changed >}} When only one of **width** and **height** is a number of pixels, the other one follows the aspect ratio of the image when Hugo can read its size.

* **width** *[optional]*

    `width` attribute of the image. By default, the size of an image in the page bundle or in **assets** (not SVG).

* **linked** *[optional]*

    Whether the image needs to be hyperlinked. With named parameters, default value is `true`.
    With positional parameters, the image is hyperlinked only when a **caption** is given (use named parameters to control it explicitly).

* **rel** *[optional]*

    Additional `rel` attributes of the HTML `a` tag, if **linked** parameter is set to `true`.

Example `image` input:

```markdown
{{</* image src="/images/lighthouse.jpg" caption="Lighthouse (`image`)" src_s="/images/lighthouse-small.jpg" src_l="/images/lighthouse-large.jpg" */>}}
```

The rendered output looks like this:

{{< image src="/images/lighthouse.jpg" caption="Lighthouse (`image`)" src_s="/images/lighthouse-small.jpg" src_l="/images/lighthouse-large.jpg" >}}

## 4 admonition

{{< version 0.4.0 changed >}}

The `admonition` shortcode supports **13** types of admonition banners to help you put notice in your page.

*Markdown or HTML format in the content is supported.*

{{< admonition note >}}
A **note** banner
{{< /admonition >}}

{{< admonition abstract >}}
**Aliases**: `summary`, `tldr`

An **abstract** banner
{{< /admonition >}}

{{< admonition info >}}
A **info** banner
{{< /admonition >}}

{{< admonition todo >}}
{{< version 0.4.0 >}}

A **todo** banner
{{< /admonition >}}

{{< admonition tip >}}
**Aliases**: `hint`, `important`

A **tip** banner
{{< /admonition >}}

{{< admonition success >}}
**Aliases**: `check`, `done`

A **success** banner
{{< /admonition >}}

{{< admonition question >}}
**Aliases**: `help`, `faq`

A **question** banner
{{< /admonition >}}

{{< admonition warning >}}
**Aliases**: `warn`, `caution`, `attention`

A **warning** banner
{{< /admonition >}}

{{< admonition failure >}}
**Aliases**: `fail`, `missing`

A **failure** banner
{{< /admonition >}}

{{< admonition danger >}}
**Aliases**: `error`

A **danger** banner
{{< /admonition >}}

{{< admonition bug >}}
A **bug** banner
{{< /admonition >}}

{{< admonition example >}}
An **example** banner
{{< /admonition >}}

{{< admonition quote >}}
**Aliases**: `cite`

A **quote** banner
{{< /admonition >}}

The `admonition` shortcode has the following named parameters:

* **type** *[optional]* (**first** positional parameter)

    Type of the `admonition` banner, default value is `note`.

* **title** *[optional]* (**second** positional parameter)

    Title of the `admonition` banner, default value is the value of **type** parameter.

* **open** *[optional]* (**third** positional parameter) {{< version 0.2.0 changed >}}

    Whether the content will be expandable by default, default value is `true`.

Example `admonition` input:

```markdown
{{</* admonition type=tip title="This is a tip" open=false */>}}
This is a tip
{{</* /admonition */>}}
Or
{{</* admonition tip "This is a tip" false */>}}
This is a tip
{{</* /admonition */>}}
```

The rendered output looks like this:

{{< admonition tip "This is a tip" false >}}
A **tip** banner
{{< /admonition >}}

## 5 mermaid

The `mermaid` shortcode supports diagrams in Hugo with the [Mermaid](https://mermaid.js.org/) syntax, rendered by [Pele](https://pele.run) or the Mermaid library.

The full documentation is provided in [Theme Documentation - mermaid Shortcode](../theme-documentation-mermaid-shortcode).

## 6 echarts

The `echarts` shortcode supports data visualization in Hugo with [ECharts](https://echarts.apache.org/) library.

The full documentation is provided in [Theme Documentation - echarts Shortcode](../theme-documentation-echarts-shortcode).

## 7 mapbox

{{< version 0.2.0 >}}

The `mapbox` shortcode supports interactive maps in Hugo with [Mapbox GL JS](https://docs.mapbox.com/mapbox-gl-js) library.

The full documentation is provided in [Theme Documentation - mapbox Shortcode](../theme-documentation-mapbox-shortcode).

## 8 music

The `music` shortcode embeds a responsive music player for local music and songs from platforms such as NetEase Cloud Music and QQ Music.

The full documentation is provided in [Theme Documentation - music Shortcode](../theme-documentation-music-shortcode).

## 9 bilibili

{{< version 0.2.0 changed >}}

The `bilibili` shortcode embeds a responsive video player for bilibili videos.

The full documentation is provided in [Theme Documentation - bilibili Shortcode](../theme-documentation-bilibili-shortcode).

## 10 typeit

The `typeit` shortcode provides typing animation.

The full documentation is provided in [Theme Documentation - typeit Shortcode](../theme-documentation-typeit-shortcode).

## 11 script

{{< version 0.2.8 >}}

`script` is a shortcode to insert custom **:(fab fa-js): Javascript** in your page.

{{< admonition >}}
The script content can be guaranteed to be executed in order after all third-party libraries are loaded. So you are free to use third-party libraries.
{{< /admonition >}}

Example `script` input:

```markdown
{{</* script */>}}
console.log('Hello LoveIt!');
{{</* /script */>}}
```

You can see the output in the console of the developer tool.

{{< script >}}
console.log('Hello LoveIt!');
{{< /script >}}

## 12 raw

{{< version 0.2.11 >}}

`raw` is a shortcode to insert raw **:(fab fa-html5): HTML** content in your page.
This is useful when you want to include some Markdown content to **avoid being rendered or escaped** by Hugo.

Example `raw` input:

```markdown
Inline Formula: {{</* raw */>}}\(\mathbf{E}=\sum_{i} \mathbf{E}_{i}=\mathbf{E}_{1}+\mathbf{E}_{2}+\mathbf{E}_{3}+\cdots\){{</* /raw */>}}

Block Formula:

{{</* raw */>}}
\[ a=b+c \\ d+e=f \]
{{</* /raw */>}}

Raw content using Markdown syntax: {{</* raw */>}}**Hello**{{</* /raw */>}}
```

The rendered output looks like this:

Inline Formula: {{< raw >}}\(\mathbf{E}=\sum_{i} \mathbf{E}_{i}=\mathbf{E}_{1}+\mathbf{E}_{2}+\mathbf{E}_{3}+\cdots\){{< /raw >}}

Block Formula:

{{< raw >}}
\[ a=b+c \\ d+e=f \]
{{< /raw >}}

Raw content using Markdown syntax: {{< raw >}}**Hello**{{< /raw >}}

## 13 person

`person` is a shortcode to insert a link to a personal webpage marked up as [h-card](https://microformats.org/wiki/h-card).

The `person` shortcode has the following named parameters:

* **url** *[required]* (**first** positional parameter)

    URL of the personal page.

* **name** *[required]* (**second** positional parameter)

    Name of the person.

* **text** *[optional]* (**third** positional parameter)

    Text to display as hover tooltip of the link.

* **picture** *[optional]* (**fourth** positional parameter)

    A picture to use as person's avatar.

* **nick** *[optional]*

    Nickname of the person (named parameter only).

Example `person` input:

```markdown
{{</* person url="https://evgenykuznetsov.org" name="Evgeny Kuznetsov" nick="nekr0z" text="author of this shortcode" picture="https://evgenykuznetsov.org/img/avatar.jpeg" */>}}
```

This renders as {{< person url="https://evgenykuznetsov.org" name="Evgeny Kuznetsov" nick="nekr0z" text="author of this shortcode" picture="https://evgenykuznetsov.org/img/avatar.jpeg" >}}.

Without an explicitly given picture, a generic icon is used. This input:

```markdown
{{</* person "https://dillonzq.com/" Dillon "author of the LoveIt theme" */>}}
```

This renders as {{< person "https://dillonzq.com/" Dillon "author of the LoveIt theme" >}}.

## 14 tabs

{{< version 0.5.0 >}}

The `tabs` shortcode shows versions of the same content in tabs, such as the commands for each operating system. Each `tab` shortcode in it is a tab.

*The content of a tab supports Markdown and other shortcodes.*

The `tabs` shortcode has the following named parameters:

* **group** *[optional]*

    Tabs with the same `group` on a page switch together to the tab with the same title.

* **label** *[optional]*

    Name of the tabs for screen readers.

The `tab` shortcode has the following named parameters:

* **title** *[required]* (**first** positional parameter)

    Title of the tab, different from the others in the same `tabs`.

* **open** *[optional]* (**second** positional parameter)

    Whether the tab is selected at first, by default the first one is.

Example `tabs` input:

````markdown
{{</* tabs group="os" label="Operating system" */>}}
{{</* tab "macOS" */>}}
```bash
brew install hugo
```
{{</* /tab */>}}
{{</* tab title="Windows" open=true */>}}
```powershell
winget install Hugo.Hugo.Extended
```
{{</* /tab */>}}
{{</* tab "Linux" */>}}
Download a package from the [release page](https://github.com/gohugoio/hugo/releases), or use Snap:

```bash
sudo snap install hugo
```
{{</* /tab */>}}
{{</* /tabs */>}}
````

The rendered output looks like this:

{{< tabs group="os" label="Operating system" >}}
{{< tab "macOS" >}}
```bash
brew install hugo
```
{{< /tab >}}
{{< tab title="Windows" open=true >}}
```powershell
winget install Hugo.Hugo.Extended
```
{{< /tab >}}
{{< tab "Linux" >}}
Download a package from the [release page](https://github.com/gohugoio/hugo/releases), or use Snap:

```bash
sudo snap install hugo
```
{{< /tab >}}
{{< /tabs >}}

Other tabs with the same `group` switch with them:

{{< tabs group="os" label="Operating system" >}}
{{< tab "macOS" >}}
Run `hugo version` in **Terminal**.
{{< /tab >}}
{{< tab title="Windows" open=true >}}
Run `hugo version` in **PowerShell**.
{{< /tab >}}
{{< tab "Linux" >}}
Run `hugo version` in a **shell**.
{{< /tab >}}
{{< /tabs >}}

Keep in mind:

* Place all the content of `tabs` in `tab` shortcodes, otherwise the build fails.
* Headings in a tab are not in the table of contents, and footnotes do not work there.
* When tabs have the same heading, give each its own ID, such as `### Install {#install-linux}`.
* Other shortcodes in a tab need `markup.goldmark.renderer.unsafe = true`.
* Use `{{</* tabs */>}}`, not `{{%/* tabs */%}}`.
* Place examples of shortcode syntax (`{{</*/* name */*/>}}`) outside tabs, otherwise the shortcodes in them run.

## 15 button

{{< version 0.5.0 >}}

`button` is a shortcode to insert a link that looks like a button.

The text of the button goes between the tags, as plain text without Markdown or HTML. Without a text, the button shows the value of **href**.

The `button` shortcode has the following named parameters:

* **href** *[required]* (**first** positional parameter)

    Destination of the link, as in the [`link` shortcode](#2-link).

* **type** *[optional]* (**second** positional parameter)

    Look of the button, `primary` or `secondary`. The default value is `primary`.

* **icon** *[optional]*

    [Font Awesome](https://fontawesome.com/icons) icon in front of the text, such as `fas fa-download` (named parameter only).

Example `button` input:

```markdown
{{</* button "/posts/" */>}}All posts{{</* /button */>}}
{{</* button "https://github.com/dillonzq/LoveIt" secondary */>}}GitHub{{</* /button */>}}

{{</* button href="https://github.com/dillonzq/LoveIt/releases" icon="fas fa-download" */>}}Download{{</* /button */>}}
```

The rendered output looks like this:

{{< button "/posts/" >}}All posts{{< /button >}}
{{< button "https://github.com/dillonzq/LoveIt" secondary >}}GitHub{{< /button >}}

{{< button href="https://github.com/dillonzq/LoveIt/releases" icon="fas fa-download" >}}Download{{< /button >}}

In lists of posts, the buttons in a summary show as plain links.

## 16 cards

{{< version 0.5.0 >}}

The `cards` shortcode shows links as a grid of cards, such as the entry points of your documentation. Each `card` shortcode in it is a card. A `card` shortcode on its own is as wide as the text.

The `cards` shortcode has the following named parameter:

* **cols** *[optional]*

    The most cards in a row, from `1` to `4`, by default `3`. Narrow screens show fewer.

The `card` shortcode has the following named parameters:

* **title** *[optional]*

    Title of the card, in plain text. Only optional if **href** leads to a page of your site and is no full URL: the card then shows the title of the page and, without **description**, its `description`.

* **href** *[optional]*

    Destination of the card, as in the [`link` shortcode](#2-link). The whole card is clickable.

* **description** *[optional]*

    Text below the title.

    *Markdown or HTML format is supported.*

* **icon** *[optional]*

    [Font Awesome](https://fontawesome.com/) classes of an icon in front of the title, such as `fas fa-download`.

* **image** *[optional]*

    Image above the title, a [local resource](../theme-documentation-content#contents-organization) or a URL. It is cropped to the ratio of 1200 × 630 pixels.

* **alt** *[optional]*

    Alternative text of the image, if it says more than the title.

Example `cards` input:

```markdown
{{</* cards cols="2" */>}}
{{</* card href="../theme-documentation-basics/" title="Basics" icon="fas fa-download" description="Install the theme and preview your site with `hugo server`." */>}}
{{</* card href="../theme-documentation-content/" icon="far fa-file" */>}}
{{</* card href="https://gohugo.io/documentation/" title="Hugo" icon="fas fa-book" description="The documentation of Hugo." */>}}
{{</* card title="No link" description="A card without a link." */>}}
{{</* /cards */>}}
```

The rendered output looks like this:

{{< cards cols="2" >}}
{{< card href="../theme-documentation-basics/" title="Basics" icon="fas fa-download" description="Install the theme and preview your site with `hugo server`." >}}
{{< card href="../theme-documentation-content/" icon="far fa-file" >}}
{{< card href="https://gohugo.io/documentation/" title="Hugo" icon="fas fa-book" description="The documentation of Hugo." >}}
{{< card title="No link" description="A card without a link." >}}
{{< /cards >}}

With images:

```markdown
{{</* cards */>}}
{{</* card href="#image" title="Lighthouse" image="/images/lighthouse.jpg" description="See the image shortcode." */>}}
{{</* card href="../theme-documentation-built-in-shortcodes/#figure" title="Zion National Park" image="/images/zion-national-park.jpg" description="See the figure shortcode." */>}}
{{</* card href="../theme-documentation-music-shortcode/" title="Wavelength" image="/images/Wavelength.jpg" description="See the music shortcode." */>}}
{{</* /cards */>}}
```

The rendered output looks like this:

{{< cards >}}
{{< card href="#image" title="Lighthouse" image="/images/lighthouse.jpg" description="See the image shortcode." >}}
{{< card href="../theme-documentation-built-in-shortcodes/#figure" title="Zion National Park" image="/images/zion-national-park.jpg" description="See the figure shortcode." >}}
{{< card href="../theme-documentation-music-shortcode/" title="Wavelength" image="/images/Wavelength.jpg" description="See the music shortcode." >}}
{{< /cards >}}

To list the pages of a section as cards, use its [list style](../theme-documentation-content#section-pages) instead.

## 17 steps

{{< version 0.5.0 >}}

The `steps` shortcode numbers the headings in it, for instructions to follow one by one. Each level 3 heading is a step. Headings of other levels have no number.

The `steps` shortcode has the following named parameters:

* **level** *[optional]* (**first** positional parameter)

    Level of the headings that are steps, from `2` to `6`, by default `3`.

* **start** *[optional]*

    Number of the first step, from `0` to `99`. A letter from `a` to `z` numbers the steps with letters. The default value is `1`.

* **style** *[optional]*

    Look of the numbers, in a filled circle (`solid`) or a hollow one (`outline`). The default value is `solid`, and `outline` for steps in other steps.

Example `steps` input:

````markdown
{{%/* steps */%}}

### Install Hugo

Download the **extended** edition of Hugo from its [releases](https://github.com/gohugoio/hugo/releases), then check the version:

```bash
hugo version
```

### Create a site

{{</* steps 4 */>}}

#### Start a project

```bash
hugo new site my-site
```

#### Set up a Git repository

Run `git init` in the root of the project.

{{</* /steps */>}}

### Preview the site

Run `hugo server` and open `http://localhost:1313/`.

{{</* admonition tip */>}}
The page reloads when you save a file.
{{</* /admonition */>}}

{{%/* /steps */%}}
````

The rendered output looks like this:

{{% steps %}}

### Install Hugo

Download the **extended** edition of Hugo from its [releases](https://github.com/gohugoio/hugo/releases), then check the version:

```bash
hugo version
```

### Create a site

{{< steps 4 >}}

#### Start a project

```bash
hugo new site my-site
```

#### Set up a Git repository

Run `git init` in the root of the project.

{{< /steps >}}

### Preview the site

Run `hugo server` and open `http://localhost:1313/`.

{{< admonition tip >}}
The page reloads when you save a file.
{{< /admonition >}}

{{% /steps %}}

Steps that start at a given number and look different:

```markdown
{{%/* steps start="a" style="outline" */%}}

### Build the site

### Upload the `public` directory

{{%/* /steps */%}}
```

The rendered output looks like this:

{{% steps start="a" style="outline" %}}

### Build the site

### Upload the `public` directory

{{% /steps %}}

Keep in mind:

* Nest steps at most two levels deep. Deeper ones are narrow on phones.
* Use `{{%/* steps */%}}`, not `{{</* steps */>}}`, otherwise the Markdown in it is not rendered. It is the other way round in another `steps`, a `tab` or an `admonition`: use `{{</* steps */>}}` there.
* Set `markup.goldmark.renderer.unsafe = true`, otherwise the steps have no numbers and the content of other shortcodes in them is lost.
* Leave a blank line after other shortcodes in the steps, otherwise the Markdown right after them is not rendered.
* When steps in a `tab` or an `admonition` have the same heading as others on the page, give each its own ID, such as `### Install {#install-linux}`.
* The numbers are not in the table of contents, RSS feeds and Markdown output, so refer to a step by its heading, not its number.
* Place text that belongs to no step outside `steps`. If a post begins with steps, add `<!--more-->` before them.

## 18 code

{{< version 0.5.0 >}}

The `code` shortcode shows a file of your site, or some of its lines, as a [code block](../theme-documentation-content#code-blocks). The code in your documentation then stays the same as the file.

The `code` shortcode has the following named parameters:

* **file** *[required]*

    Path of the file in the [page bundle](../theme-documentation-content#contents-organization), or in `assets/` if not found there. Use `assets/` for HTML and Markdown files. Files in a page bundle are published with your site, including the lines that you do not show.

* **lines** *[optional]*

    The lines to show, such as `5` or `10-20`, by default the whole file. When you add lines to the file, check that the range still fits. A small file shown as a whole needs no such check.

* **lang** *[optional]*

    Language of the code. By default, it comes from the file extension, or from the file name without one, such as `Dockerfile`. For `CMakeLists.txt`, set `lang="cmake"`.

* **title** *[optional]*

    Title in the header, by default the file name. With `title=""`, the header shows the language.

* **lineNos**, **wrap** *[optional]*

    Whether to show the line numbers and to wrap long lines, as in other code blocks.

* **lineNoStart** *[optional]*

    Number of the first line, by default its number in the file.

* **hl_lines** *[optional]*

    The lines to highlight, such as `"2 5-7"`, counted from the first line that is shown.

The build fails if the file or the lines do not exist, or if the name of a parameter is wrong.

Example `code` input:

```markdown
{{</* code file="examples/hello.go" */>}}

{{</* code file="examples/hello.go" lines="5-7" lineNos=true hl_lines="2" title="greet" */>}}
```

The rendered output looks like this:

{{< code file="examples/hello.go" >}}

{{< code file="examples/hello.go" lines="5-7" lineNos=true hl_lines="2" title="greet" >}}

To show files from outside your site, such as the `examples/` directory next to it in the same repository, mount that directory in `hugo.toml`. The first mount keeps your own `assets/`:

```toml {title="hugo.toml"}
[module]
  [[module.mounts]]
    source = "assets"
    target = "assets"
  [[module.mounts]]
    source = "../examples"
    target = "assets/examples"
```

## 19 video

{{< version 0.5.0 >}}

`video` is a shortcode to insert a video file, played by the browser itself without scripts. For videos on a platform, use [`bilibili`](#9-bilibili) or Hugo's [`youtube`](../theme-documentation-built-in-shortcodes#8-youtube) and [`vimeo`](../theme-documentation-built-in-shortcodes#7-vimeo).

The `video` shortcode has the following named parameters:

* **src** *[required]* (**first** positional parameter)

    URL of the video. The complete usage of [local resource references](../theme-documentation-content#contents-organization) is supported (use a leading slash, such as `/media/demo.mp4`, for files under `static/`). MP4 files with H.264 video play in all common browsers.

    `demo.mp4#t=10,20` plays the video from second 10 to second 20.

* **poster** *[optional]*

    URL of an image shown before the video plays, also as a local resource.

* **title** *[optional]*

    Name of the video for screen readers, and text of the link where the player cannot show. The default value is the **caption**, or else the file name.

* **caption** *[optional]*

    Caption below the video.

    *Markdown or HTML format is supported.*

* **width** *[optional]*

    Width of the video in pixels.

* **height** *[optional]*

    Height of the video in pixels.

Set both **width** and **height** so that the page does not move when the video loads, or use a local raster **poster** (not SVG) in the page bundle or under `assets/`: its size is used for the missing values. A video is never wider than the content.

Example `video` input:

```markdown
{{</* video src="video-demo.mp4" poster="video-demo.jpg" title="Dark mode and search" caption="Switch to **dark mode** and search the site" */>}}
```

The rendered output looks like this:

{{< video src="video-demo.mp4" poster="video-demo.jpg" title="Dark mode and search" caption="Switch to **dark mode** and search the site" >}}

In lists of posts, RSS feeds and Markdown, the video is a link to the file.

## 20 icon

{{< version 0.5.0 >}}

`icon` is a shortcode to insert an icon in the text, with the size and color of the text around it.

The `icon` shortcode has the following named parameters:

* **name** *[required]* (**first** positional parameter)

    Classes of a [Font Awesome](https://fontawesome.com/search?ic=free) icon, such as `fas fa-star`. You can add classes of your own, such as `fas fa-star my-icon`.

    The build warns about names without an icon. It cannot check the classes of other icon fonts that your site loads itself, such as `bi bi-star`.

* **label** *[optional]*

    What the icon means, for screen readers and the Markdown version of the page, where nothing else in the text says it (named parameter only). Without it, both skip the icon.

Example `icon` input:

```markdown
Gone camping! {{</* icon "fas fa-campground" */>}} Be back soon.

| Feature | Supported |
| ------- | --------- |
| Search  | {{</* icon name="fas fa-check" label="Yes" */>}} |
```

The rendered output looks like this:

Gone camping! {{< icon "fas fa-campground" >}} Be back soon.

| Feature | Supported |
| ------- | --------- |
| Search  | {{< icon name="fas fa-check" label="Yes" >}} |

Icons are inline SVG, which the table of contents leaves out. Only those with [Font Awesome modifiers](https://docs.fontawesome.com/web/style/basics), such as `fa-spin` or `fa-2x`, load its stylesheet and webfonts.
