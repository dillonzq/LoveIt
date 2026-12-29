---
weight: 408
title: "video"
description: "Embed local or remote video files played by the browser's native player without scripts."
---

{{< version 1.0.0 >}}

The `video` shortcode embeds a video file using the browser's native player with no JavaScript. For hosted videos, use [`bilibili`](/docs/shortcodes/bilibili/) or Hugo's [`youtube`](/docs/shortcodes/built-in/#youtube) and [`vimeo`](/docs/shortcodes/built-in/#vimeo).

The `video` shortcode accepts these named parameters:

* **src** *[required]* (**first** positional parameter)

    Video URL or [local resource reference](/docs/content/organization/) (use a leading slash, such as `/media/demo.mp4`, for files under `static/`). MP4 files with H.264 work in all common browsers.

    Append a time fragment such as `demo.mp4#t=10,20` to play from second 10 to second 20.

* **poster** *[optional]*

    Poster image URL or local resource shown before playback starts.

* **title** *[optional]*

    Accessible title for screen readers and fallback link text when the player cannot render. Defaults to **caption**, or else the filename.

* **caption** *[optional]*

    Caption below the video.

    *Supports Markdown and HTML.*

* **width** *[optional]*

    Video width in pixels.

* **height** *[optional]*

    Video height in pixels.

Set both **width** and **height** to prevent layout shift on load, or supply a local raster **poster** (not SVG) in the page bundle or `assets/` to fill missing dimensions automatically. Videos never exceed the content width.

Example `video` input:

```markdown
{{</* video src="video-demo.mp4" poster="video-demo.jpg" title="Dark mode and search" caption="Switch to **dark mode** and search the site" */>}}
```

The rendered output looks like this:

{{< video src="video-demo.mp4" poster="video-demo.jpg" title="Dark mode and search" caption="Switch to **dark mode** and search the site" >}}

In post lists, RSS feeds, and Markdown output, the video renders as a link to the file.
