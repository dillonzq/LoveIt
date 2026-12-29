---
weight: 401
title: "Usage and Built-in Shortcodes"
description: "Use Hugo built-in shortcodes (figure, gist, highlight, media embeds, ref) and write shortcodes in headings."
lightbox: true
---

Hugo [shortcodes](https://gohugo.io/content-management/shortcodes/) are reusable snippets that generate HTML while keeping Markdown source clean. Hugo ships with several built-in shortcodes for common embeds and references.

## Shortcodes in Headings {#headings}

Inside headings, use `{{%/* */%}}` notation (requires `markup.goldmark.renderer.unsafe = true`):

```markdown
## About {{%/* link "https://gohugo.io/" "Hugo" */%}}
```

With `{{</* */>}}`, the table of contents omits the shortcode and the auto-generated heading ID changes on edits; set an explicit ID such as `{#about-hugo}` instead.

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
{{</* param author */>}}
```

The rendered output looks like this:

{{< param author >}}

## x {#x}

[Documentation of `x`](https://gohugo.io/shortcodes/x/)

Example `x` input:

```markdown
{{</* x user=GoHugoIO id=917359331535966209 */>}}
```

The rendered output looks like this:

{{< x user=GoHugoIO id=917359331535966209 >}}

## vimeo {#vimeo}

[Documentation of `vimeo`](https://gohugo.io/shortcodes/vimeo/)

Example `vimeo` input:

```markdown
{{</* vimeo 146022717 */>}}
```

The rendered output looks like this:

{{< vimeo 146022717 >}}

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

## relref {#relref}

[Documentation of `relref`](https://gohugo.io/shortcodes/relref/)
