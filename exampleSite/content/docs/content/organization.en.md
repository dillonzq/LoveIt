---
weight: 301
title: "Contents Organization"
description: "Structure content directories, link between pages, and reference local resources and responsive images."
---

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
  [site configuration](/docs/configuration/reference/) set the widths of these copies and the `sizes` attribute,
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
