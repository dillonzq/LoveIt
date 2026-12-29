---
weight: 407
title: "image"
description: "Embed processed, lazy-loaded images with optional captions, links, and lightbox support."
lightbox: true
---

{{< version 0.4.2 changed >}}

`image` shortcode is an alternative to [`figure` shortcode](/docs/shortcodes/built-in/#figure). `image` shortcode uses Hugo's [image processing](/docs/content/organization/) and native lazy loading, and can open in the [lightbox](/docs/content/front-matter/).

{{< admonition tip >}}
{{< version 0.2.10 >}} The complete usage of [local resource references](/docs/content/organization/) is supported.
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
