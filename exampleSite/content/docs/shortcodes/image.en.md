---
weight: 407
title: "image"
description: "Embed processed, lazy-loaded images with optional captions, links, and lightbox support."
lightbox: true
---

{{< version 0.4.2 changed >}}

The `image` shortcode embeds images with Hugo [image processing](/docs/content/organization/), native lazy loading, and [lightbox](/docs/content/front-matter/) support.

{{< version 1.0.0 changed >}} It has all parameters of Hugo's [`figure`](/docs/shortcodes/built-in/#figure), which uses the same template. For ordinary images, Markdown is enough.

{{< admonition tip >}}
{{< version 0.2.10 >}} [Local resource references](/docs/content/organization/) are fully supported.
{{< /admonition >}}

The `image` shortcode accepts these named parameters:

* **src** *[required]* (**first** positional parameter)

    Image URL or resource path.

* **alt** *[optional]* (**second** positional parameter)

    Text for screen readers and for when the image cannot be displayed, also shown on hover. {{< version 1.0.0 changed >}} Defaults to the text of **caption**, then **title**, instead of **src**. Write it yourself if **caption** has formulas. Use `alt=""` for a purely decorative image.

    {{< version 1.0.0 changed >}} Plain text, no longer Markdown or HTML.

* **caption** *[optional]* (**third** positional parameter)

    Caption below the image.

    *Supports Markdown and HTML.*

* **title** *[optional]*

    Title above **caption**, in plain text. {{< version 1.0.0 changed >}} No longer the tooltip, but the same as in `figure`. See [how to upgrade](/docs/upgrade/from-0-4/#image-title).

* **attr** *[optional]* {{< version 1.0.0 >}}

    Credit after **caption**, such as the photographer.

    *Supports Markdown and HTML.*

* **attrlink** *[optional]* {{< version 1.0.0 >}}

    URL or path that **attr** links to.

* **class** *[optional]*

    `class` attribute on the HTML `figure` element (named parameter only). {{< version 1.0.0 changed >}} Takes effect without **caption** too.

    With **title**, **caption**, **attr** or **class**, the image is a block of its own. Leave them out for an image in a line of text.

* **link** *[optional]* {{< version 1.0.0 >}}

    URL or path that the image opens instead of the original file. **linked** and **src_l** then have no effect.

* **target** *[optional]* {{< version 1.0.0 >}}

    `target` attribute of **link**, such as `_blank` for a new tab.

* **rel** *[optional]*

    `rel` attribute of the link around the image. {{< version 1.0.0 changed >}} Also applies to **link**.

* **loading** *[optional]* {{< version 1.0.0 >}}

    `lazy` (default) or `eager`. Use `eager` for an image at the top of the page.

* **src_s** *[optional]*

    Smaller image URL for low-density screens. {{< version 0.4.5 changed >}} Ignored for Hugo-processed images, which generate their own smaller variants.

* **src_l** *[optional]*

    High-resolution image URL opened by the link and lightbox. Defaults to **src**.

* **height** *[optional]*

    `height` attribute. {{< version 0.4.2 changed >}} If only one of **width** or **height** is a pixel value, the other is computed from the aspect ratio when Hugo can read the image dimensions.

* **width** *[optional]*

    `width` attribute. Defaults to the image's natural size for non-SVG images in the page bundle or **assets**.

* **linked** *[optional]*

    Whether to link the image to its original file or **src_l**, which opens in the lightbox when it is enabled. Defaults to `true` with named parameters. With positional parameters, the image is linked only when **caption** is set; use named parameters to control this explicitly.

Example `image` input:

```markdown
{{</* image src="/images/lighthouse.jpg" caption="Lighthouse (`image`)" src_s="/images/lighthouse-small.jpg" src_l="/images/lighthouse-large.jpg" */>}}
```

The rendered output looks like this:

{{< image src="/images/lighthouse.jpg" caption="Lighthouse (`image`)" src_s="/images/lighthouse-small.jpg" src_l="/images/lighthouse-large.jpg" >}}
