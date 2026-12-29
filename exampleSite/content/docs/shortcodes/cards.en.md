---
weight: 404
title: "cards"
description: "Display links in a responsive grid of cards with icons, images, and descriptions."
---

{{< version 1.0.0 >}}

The `cards` shortcode shows links as a grid of cards, such as the entry points of your documentation. Each `card` shortcode in it is a card. A `card` shortcode on its own is as wide as the text.

The `cards` shortcode has the following named parameter:

* **cols** *[optional]*

    The most cards in a row, from `1` to `4`, by default `3`. Narrow screens show fewer.

The `card` shortcode has the following named parameters:

* **title** *[optional]*

    Title of the card, in plain text. Only optional if **href** leads to a page of your site and is no full URL: the card then shows the title of the page and, without **description**, its `description`.

* **href** *[optional]*

    Destination of the card, as in the [`link` shortcode](/docs/shortcodes/link/). The whole card is clickable.

* **description** *[optional]*

    Text below the title.

    *Markdown or HTML format is supported.*

* **icon** *[optional]*

    [Font Awesome](https://fontawesome.com/) classes of an icon in front of the title, such as `fas fa-download`.

* **image** *[optional]*

    Image above the title, a [local resource](/docs/content/organization/) or a URL. It is cropped to the ratio of 1200 × 630 pixels.

* **alt** *[optional]*

    Alternative text of the image, if it says more than the title.

Example `cards` input:

```markdown
{{</* cards cols="2" */>}}
{{</* card href="/docs/" title="Basics" icon="fas fa-download" description="Install the theme and preview your site with `hugo server`." */>}}
{{</* card href="/docs/content/" icon="far fa-file" */>}}
{{</* card href="https://gohugo.io/documentation/" title="Hugo" icon="fas fa-book" description="The documentation of Hugo." */>}}
{{</* card title="No link" description="A card without a link." */>}}
{{</* /cards */>}}
```

The rendered output looks like this:

{{< cards cols="2" >}}
{{< card href="/docs/" title="Basics" icon="fas fa-download" description="Install the theme and preview your site with `hugo server`." >}}
{{< card href="/docs/content/" icon="far fa-file" >}}
{{< card href="https://gohugo.io/documentation/" title="Hugo" icon="fas fa-book" description="The documentation of Hugo." >}}
{{< card title="No link" description="A card without a link." >}}
{{< /cards >}}

With images:

```markdown
{{</* cards */>}}
{{</* card href="/docs/shortcodes/image/" title="Lighthouse" image="/images/lighthouse.jpg" description="See the image shortcode." */>}}
{{</* card href="/docs/shortcodes/built-in/#figure" title="Zion National Park" image="/images/zion-national-park.jpg" description="See the figure shortcode." */>}}
{{</* card href="/docs/shortcodes/music/" title="Wavelength" image="/images/Wavelength.jpg" description="See the music shortcode." */>}}
{{</* /cards */>}}
```

The rendered output looks like this:

{{< cards >}}
{{< card href="/docs/shortcodes/image/" title="Lighthouse" image="/images/lighthouse.jpg" description="See the image shortcode." >}}
{{< card href="/docs/shortcodes/built-in/#figure" title="Zion National Park" image="/images/zion-national-park.jpg" description="See the figure shortcode." >}}
{{< card href="/docs/shortcodes/music/" title="Wavelength" image="/images/Wavelength.jpg" description="See the music shortcode." >}}
{{< /cards >}}

To list the pages of a section as cards, use its [list style](/docs/content/sections/) instead.
