---
weight: 401
title: "Usage and Built-in Shortcodes"
description: "Use Hugo's built-in shortcodes (details, figure, highlight, qr, media embeds, ref) and write shortcodes in headings."
lightbox: true
---

Hugo [shortcodes](https://gohugo.io/content-management/shortcodes/) are reusable snippets that generate HTML while keeping Markdown source clean. Hugo ships with several built-in shortcodes for common embeds and references.

## Shortcodes in Headings {#headings}

Inside headings, use `{{%/* */%}}` notation (requires `markup.goldmark.renderer.unsafe = true`):

```markdown
## About {{%/* link "https://gohugo.io/" "Hugo" */%}}
```

With `{{</* */>}}`, the table of contents omits the shortcode and the auto-generated heading ID changes on edits; set an explicit ID such as `{#about-hugo}` instead.

## details {#details}

[Documentation of `details`](https://gohugo.io/shortcodes/details/)

The `details` shortcode folds Markdown content under a title. The theme styles it like its other folding blocks and unfolds it in print. For a colored block with an icon, use [`admonition`](/docs/shortcodes/admonition/).

The most useful parameters, all named:

* **summary** *[optional]*

    Title of the block, with Markdown support. Default is `Details` in every language.

* **open** *[optional]*

    Whether the block is expanded by default. Default is `false`.

* **name** *[optional]*

    Blocks with the same name form a group in which only one can be open at a time.

Example `details` input:

```markdown
{{</* details summary="Do I need Dart Sass?" name="faq" open=true */>}}
Only if you still use deprecated Sass styles. See [Installation](/docs/getting-started/installation/).
{{</* /details */>}}

{{</* details summary="Can I use LoveIt for documentation?" name="faq" */>}}
Yes. See [Documentation Layout](/docs/content/documentation/).
{{</* /details */>}}
```

The rendered output looks like this:

{{< details summary="Do I need Dart Sass?" name="faq" open=true >}}
Only if you still use deprecated Sass styles. See [Installation](/docs/getting-started/installation/).
{{< /details >}}

{{< details summary="Can I use LoveIt for documentation?" name="faq" >}}
Yes. See [Documentation Layout](/docs/content/documentation/).
{{< /details >}}

## figure {#figure}

[Documentation of `figure`](https://gohugo.io/shortcodes/figure/)

Example `figure` input:

```markdown
{{</* figure
    src="/images/zion-national-park.jpg"
    alt="A photograph of Zion National Park"
    link="https://www.nps.gov/zion/index.htm"
    caption="Zion National Park"
    class="ma0 w-75"
*/>}}
```

The rendered output looks like this:

{{< figure
    src="/images/zion-national-park.jpg"
    alt="A photograph of Zion National Park"
    link="https://www.nps.gov/zion/index.htm"
    caption="Zion National Park"
    class="ma0 w-75"
>}}

The HTML looks like this:

```html
<figure class="ma0 w-75">
    <a href="https://www.nps.gov/zion/index.htm">
        <img src="/images/zion-national-park.jpg" alt="A photograph of Zion National Park">
    </a>
    <figcaption>
        <p>Zion National Park</p>
    </figcaption>
</figure>
```

## gist {#gist}

{{< admonition note >}}
Hugo deprecated `gist` in 0.143.0 and removed it in 0.156.0. LoveIt bundles its own version (`layouts/_shortcodes/gist.html`), so it keeps working on all supported Hugo versions. It accepts positional parameters only: GitHub username, gist ID, and an optional filename, in that order. Named parameters are not supported.
{{< /admonition >}}

Example `gist` input:

```markdown
{{</* gist spf13 7896402 */>}}
```

The rendered output looks like this:

{{< gist spf13 7896402 >}}

The HTML looks like this:

```html
<script src="https://gist.github.com/spf13/7896402.js"></script>
```

## highlight {#highlight}

[Documentation of `highlight`](https://gohugo.io/shortcodes/highlight/)

{{< admonition note >}}
LoveIt overrides `highlight` (`layouts/_shortcodes/highlight.html`) to use the theme's code block renderer instead of Hugo's. It accepts positional parameters only: language, plus an optional options string such as `"lineNos=true,lineNoStart=5"`. {{< version 0.4.2 >}} The `wrap` option and {{< version 1.0.0 >}} `title` option are also supported (see [Code Blocks](/docs/content/code-blocks/)). Named parameters are not supported.
{{< /admonition >}}

Example `highlight` input:

```markdown
{{</* highlight go */>}}
package main

import "fmt"

func main() {
    fmt.Println("Hello, 世界")
}
{{</* /highlight */>}}
```

The rendered output looks like this:

{{< highlight go >}}
package main

import "fmt"

func main() {
    fmt.Println("Hello, 世界")
}
{{< /highlight >}}

## instagram {#instagram}

[Documentation of `instagram`](https://gohugo.io/shortcodes/instagram/)

Example `instagram` input:

```markdown
{{</* instagram CxOWiQNP2MO */>}}
```

The rendered output looks like this:

{{< instagram CxOWiQNP2MO >}}

## param {#param}

[Documentation of `param`](https://gohugo.io/shortcodes/param/)

Example `param` input:

```markdown
{{</* param gitRepo */>}}
```

The rendered output looks like this:

{{< param gitRepo >}}

## qr {#qr}

[Documentation of `qr`](https://gohugo.io/shortcodes/qr/)

The `qr` shortcode turns text, such as a link, into a QR code image when the site is built. No script or online service is needed.

The most useful parameters, all named:

* **text** *[required]*

    Text to encode. It can also go between the opening and closing tags.

* **alt** *[optional]*

    Alternate text of the image. Without it, the image has no `alt` attribute, so describe where the code leads.

* **scale** *[optional]*

    Width of each module (small square) in pixels. Must be an integer of at least `2`. Default is `4`.

* **level** *[optional]*

    Error correction level: `low`, `medium`, `quartile` or `high`. Default is `medium`. Higher levels allow the code to withstand more damage but may require more modules.

* **fgColor**, **bgColor** *[optional]*

    Foreground and background colors, such as `#000080`. They need Hugo 0.170.1 or later, and older versions ignore them.

Example `qr` input. Without a closing tag, end the shortcode with `/>}}`:

```markdown
{{</* qr text="https://hugoloveit.com" alt="QR code of the LoveIt website" /*/>}}
```

The rendered output looks like this:

{{< qr text="https://hugoloveit.com" alt="QR code of the LoveIt website" />}}

## x {#x}

[Documentation of `x`](https://gohugo.io/shortcodes/x/)

Example `x` input:

```markdown
{{</* x user=GoHugoIO id=917359331535966209 */>}}
```

The rendered output looks like this:

{{< x user=GoHugoIO id=917359331535966209 >}}

`x_simple` takes the same parameters and shows the post as a plain quote, without loading a script from X.

## vimeo {#vimeo}

[Documentation of `vimeo`](https://gohugo.io/shortcodes/vimeo/)

Example `vimeo` input:

```markdown
{{</* vimeo 146022717 */>}}
```

The rendered output looks like this:

{{< vimeo 146022717 >}}

`vimeo_simple` is used the same way. It shows a thumbnail that links to the video on Vimeo instead of loading the player.

## youtube {#youtube}

[Documentation of `youtube`](https://gohugo.io/shortcodes/youtube/)

Example `youtube` input:

```markdown
{{</* youtube w7Ft2ymGmfc */>}}
```

The rendered output looks like this:

{{< youtube w7Ft2ymGmfc >}}

## ref {#ref}

[Documentation of `ref`](https://gohugo.io/shortcodes/ref/)

The `ref` shortcode works like [`relref`](#relref) but inserts the absolute URL, for places that need the full address.

## relref {#relref}

[Documentation of `relref`](https://gohugo.io/shortcodes/relref/)

The `relref` shortcode inserts the relative URL of a page on your site. A Markdown link such as `[ruby](/docs/shortcodes/ruby/)` is usually enough, since the theme [adds the subdirectory and language](/docs/content/organization/). Use `relref` to make the build fail when the page does not exist, or to link to another language.

Example `relref` input. Keep the `{{</* */>}}` notation here: with `{{%/* */%}}`, the theme can change a link to another language back to the current one.

```markdown
* [Ruby annotations]({{</* relref "/docs/shortcodes/ruby" */>}})
* [The same page in Chinese]({{</* relref path="/docs/shortcodes/ruby" lang="zh-cn" */>}})
```

The rendered output looks like this:

* [Ruby annotations]({{< relref "/docs/shortcodes/ruby" >}})
* [The same page in Chinese]({{< relref path="/docs/shortcodes/ruby" lang="zh-cn" >}})
