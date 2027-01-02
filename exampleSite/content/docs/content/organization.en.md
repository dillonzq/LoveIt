---
weight: 301
title: "Contents Organization"
description: "Structure content directories, link between pages, and reference local resources and responsive images."
---

Recommended directory structure and link conventions:

* Put posts in `content/posts`, for example `content/posts/my-first-post.md`.
* Put other pages in `content`, for example `content/about.md`.
* {{< version 0.4.5 >}} Link to another content file by relative path, for example `[About](../about.md)`.
* {{< version 1.0.0 changed >}} Or link from the site root, for example `[About](/about/)`. LoveIt prepends the site subdirectory and current language unless the target sets a custom `url`.
* Organize local resources as described below.

{{< admonition note "Local Resource Reference" >}}
{{< version 0.2.10 >}}

Reference local resources such as **images** and **music** in three ways, checked in this **priority** order:

1. [Page resources](https://gohugo.io/content-management/page-resources/) inside [page bundles](https://gohugo.io/content-management/page-bundles/), by `Resources.GetMatch` pattern or path relative to the page directory.
2. Files in **assets** (`/assets` by default), referenced relative to **assets**.
3. Files in **static** (`/static` by default), referenced relative to **static**. {{< version 1.0.0 changed >}} Paths with a leading slash (such as `/images/cover.jpg`) also work on sites hosted in a subdirectory.

These lookup rules apply across **links**, **images**, the `image` and `figure` shortcodes, the `music` shortcode, and supported **front matter** fields.

{{< version 0.4.2 >}} Hugo [processes](https://gohugo.io/content-management/image-processing/) images in page resources and **assets** for Markdown images, the `image` and `figure` shortcodes, featured images, and the home avatar (the header logo receives only `width` and `height`):

* **JPEG, PNG, and WebP**: Receive `width` and `height` (preventing layout shift) plus a WebP `srcset` so browsers download an appropriate size.
  {{< version 0.4.3 changed >}} Markdown images, `image` and `figure` shortcodes, and featured images generate widths of 480, 768, 1024, 1440, and 1920 pixels (800 previously)—keeping only widths narrower than the source plus one at its original width, capped at 1920 pixels. `src` uses the widest copy up to 1024 pixels (or the narrowest if all are wider); lightbox opens the original file.
  {{< version 0.4.3 >}} Customize widths and `sizes` via `widths` and `sizes` under `params.image` in [site configuration](/docs/configuration/reference/), e.g. `widths = [800]`. Because the original file is no longer added to `srcset`, images wider than 800 pixels load at 800 pixels unless you include larger widths.
  Generating five copies per image slows cold builds without Hugo's resource cache (`resources/_gen`); later builds reuse cached files. `widths = [480, 768, 1024]` builds faster with lower sharpness on high-density screens.
  The home avatar uses its own widths (96, 192, and 288 pixels with posts; 128, 256, and 384 without) under the same cap rules, with `src` set to the widest copy.
  Images respect Exif orientation.
* **GIF, BMP, TIFF, and animated PNG/WebP**: Receive `width` and `height` only so animations stay intact. Unreadable images behave the same way.
* **SVG, static files, and remote URLs**: Used as-is. Move images into a page bundle or **assets** for processing.

Featured images and the home avatar load eagerly with `fetchpriority="high"`; other images use native lazy loading (`loading="lazy"`).
{{< /admonition >}}
