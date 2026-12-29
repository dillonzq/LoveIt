---
weight: 408
title: "video"
description: "Embed local or remote video files played by the browser's native player without scripts."
---

{{< version 1.0.0 >}}

`video` is a shortcode to insert a video file, played by the browser itself without scripts. For videos on a platform, use [`bilibili`](/docs/shortcodes/bilibili/) or Hugo's [`youtube`](/docs/shortcodes/built-in/#youtube) and [`vimeo`](/docs/shortcodes/built-in/#vimeo).

The `video` shortcode has the following named parameters:

* **src** *[required]* (**first** positional parameter)

    URL of the video. The complete usage of [local resource references](/docs/content/organization/) is supported (use a leading slash, such as `/media/demo.mp4`, for files under `static/`). MP4 files with H.264 video play in all common browsers.

    `demo.mp4#t=10,20` plays the video from second 10 to second 20.

* **poster** *[optional]*

    URL of an image shown before the video plays, also as a local resource.

* **title** *[optional]*

    Name of the video for screen readers, and text of the link where the player cannot show. The default value is the **caption**, or else the file name.

* **caption** *[optional]*

    Caption below the video.

    *Markdown or HTML format is supported.*

* **width** *[optional]*

    Width of the video in pixels.

* **height** *[optional]*

    Height of the video in pixels.

Set both **width** and **height** so that the page does not move when the video loads, or use a local raster **poster** (not SVG) in the page bundle or under `assets/`: its size is used for the missing values. A video is never wider than the content.

Example `video` input:

```markdown
{{</* video src="video-demo.mp4" poster="video-demo.jpg" title="Dark mode and search" caption="Switch to **dark mode** and search the site" */>}}
```

The rendered output looks like this:

{{< video src="video-demo.mp4" poster="video-demo.jpg" title="Dark mode and search" caption="Switch to **dark mode** and search the site" >}}

In lists of posts, RSS feeds and Markdown, the video is a link to the file.
