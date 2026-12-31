---
weight: 404
title: "cards"
description: "Display links in a responsive grid of cards with icons, images, and descriptions."
---

{{< version 1.0.0 >}}

The `cards` shortcode displays links in a grid of cards, for example as entry points to your documentation. Each nested `card` renders one card; a standalone `card` spans the full content width.

The `cards` shortcode accepts this named parameter:

* **cols** *[optional]*

    Maximum number of cards per row, from `1` to `4`. Defaults to `3`. Narrow screens show fewer.

The `card` shortcode accepts these named parameters:

* **title** *[optional]*

    Plain-text card title. Optional only when **href** points to an internal page (not a full URL); in that case, the card uses the page's title and, if **description** is omitted, its `description`.

* **href** *[optional]*

    Link destination, using the same rules as the [`link` shortcode](/docs/shortcodes/link/). Makes the entire card clickable.

* **description** *[optional]*

    Text below the title.

    *Supports Markdown and HTML.*

* **icon** *[optional]*

    [Font Awesome](https://fontawesome.com/) classes for an icon before the title, such as `fas fa-download`, or an icon from [another library](/docs/shortcodes/icon/#other-libraries).

* **image** *[optional]*

    Image above the title, using a [local resource](/docs/content/organization/) or URL. Cropped to a 1200 × 630 ratio.

* **alt** *[optional]*

    Image alt text, when it adds information beyond the title.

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

To display a section's pages as cards, use its [list style](/docs/content/sections/) instead.
