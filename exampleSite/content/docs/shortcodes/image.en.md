---
weight: 407
title: "image"
description: "Embed processed, lazy-loaded images with optional captions, links, and lightbox support."
lightbox: true
---

{{< version 0.4.2 changed >}}

The `image` shortcode replaces [`figure`](/docs/shortcodes/built-in/#figure) with Hugo [image processing](/docs/content/organization/), native lazy loading, and [lightbox](/docs/content/front-matter/) support.

{{< admonition tip >}}
{{< version 0.2.10 >}} [Local resource references](/docs/content/organization/) are fully supported.
{{< /admonition >}}

The `image` shortcode accepts these named parameters:

* **src** *[required]* (**first** positional parameter)

    Image URL or resource path.

* **alt** *[optional]* (**second** positional parameter)

    Alternate text when the image cannot be displayed. Defaults to **src**.

    *Supports Markdown and HTML.*

* **caption** *[optional]* (**third** positional parameter)

    Image caption.

    *Supports Markdown and HTML.*

* **title** *[optional]*

    Tooltip shown on hover.

* **class** *[optional]*

    `class` attribute on the HTML `figure` element (named parameter only). Takes effect only when **caption** is set, because `figure` is rendered only with a caption.

* **src_s** *[optional]*

    Smaller image URL for low-density screens. {{< version 0.4.5 changed >}} Ignored for Hugo-processed images, which generate their own smaller variants.

* **src_l** *[optional]*

    High-resolution image URL opened by the link and lightbox. Defaults to **src**.

* **height** *[optional]*

    `height` attribute. {{< version 0.4.2 changed >}} If only one of **width** or **height** is a pixel value, the other is computed from the aspect ratio when Hugo can read the image dimensions.

* **width** *[optional]*

    `width` attribute. Defaults to the image's natural size for non-SVG images in the page bundle or **assets**.

* **linked** *[optional]*

    Whether to wrap the image in a link. Defaults to `true` with named parameters. With positional parameters, the image is linked only when **caption** is set; use named parameters to control this explicitly.

* **rel** *[optional]*

    Extra `rel` values on the HTML `a` tag when **linked** is `true`.

Example `image` input:

```markdown
{{</* image src="/images/lighthouse.jpg" caption="Lighthouse (`image`)" src_s="/images/lighthouse-small.jpg" src_l="/images/lighthouse-large.jpg" */>}}
```

The rendered output looks like this:

{{< image src="/images/lighthouse.jpg" caption="Lighthouse (`image`)" src_s="/images/lighthouse-small.jpg" src_l="/images/lighthouse-large.jpg" >}}
