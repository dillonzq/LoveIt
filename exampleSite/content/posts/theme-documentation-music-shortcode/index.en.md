---
weight: 8
title: "Theme Documentation - music Shortcode"
date: 2020-03-03T12:29:41+08:00
lastmod: 2020-03-03T12:29:41+08:00
draft: false
author: "Dillon"
description: "The music shortcode embeds a responsive music player for local music and songs from platforms such as NetEase Cloud Music and QQ Music."
images: []
resources:
- name: "featured-image"
  src: "featured-image.png"

tags: ["shortcodes"]
categories: ["documentation"]

hiddenFromHomePage: true
---

The `music` shortcode embeds a responsive music player for local music and songs from platforms such as NetEase Cloud Music and QQ Music.

<!--more-->

{{< version 0.4.5 changed >}} The player is part of the theme, which no longer uses APlayer and MetingJS.

There are three ways to use the `music` shortcode. The first one plays local music.
The other two play songs from a platform through a [Meting](https://github.com/metowolf/Meting) API, with their covers and lyrics.
The player skips songs it cannot play, and links to NetEase Cloud Music or QQ Music when it can play none of them.

## 1 Custom Music URL {#custom-music-url}

{{< version 0.2.10 >}} The complete usage of [local resource references](../theme-documentation-content#contents-organization) is supported.

The `music` shortcode has the following named parameters by custom music URL:

* **url** *[required]*

    URL of the custom music.

* **name** *[optional]*

    Name of the custom music.

* **artist** *[optional]*

    Artist of the custom music.

* **cover** *[optional]*

    URL of the custom music cover.

* **lrc** *[optional]*

    {{< version 0.4.5 >}} URL of the lyrics of the custom music, an LRC file in UTF-8. Another website must allow cross-origin requests (CORS) to it.

Example `music` input by custom music URL:

```markdown
{{</* music url="/music/Wavelength.mp3" name=Wavelength artist=oldmanyoung cover="/images/Wavelength.jpg" */>}}
```

The rendered output looks like this:

{{< music url="/music/Wavelength.mp3" name=Wavelength artist=oldmanyoung cover="/images/Wavelength.jpg" >}}

## 2 Music Platform URL Automatic Identification {#automatic-identification}

The `music` shortcode has one named parameter by music platform URL automatic identification:

* **auto** *[required]* (**first** positional parameter)

    URL of the music platform URL for automatic identification,
    which supports `netease` and `tencent` music platform.
    Any other URL shows as a link.

Example `music` input by music platform URL automatic identification:

```markdown
{{</* music auto="https://music.163.com/#/playlist?id=60198" */>}}
Or
{{</* music "https://music.163.com/#/playlist?id=60198" */>}}
```

The rendered output looks like this:

{{< music auto="https://music.163.com/#/playlist?id=60198" >}}

## 3 Custom Server, Type and ID {#custom-server}

The `music` shortcode has the following named parameters by custom music platform:

* **server** *[required]* (**first** positional parameter)

    [`netease`, `tencent`...]

    Music platform. The Meting API decides which ones work; the default one supports `netease` and `tencent`.

* **type** *[required]* (**second** positional parameter)

    [`song`, `playlist`, `album`, `search`, `artist`]

    Type of the music.

* **id** *[required]* (**third** positional parameter)

    Song ID, or playlist ID, or album ID, or search keyword, or artist ID.

Example `music` input by custom music platform:

```markdown
{{</* music server="netease" type="song" id="1868553" */>}}
Or
{{</* music netease song 1868553 */>}}
```

The rendered output looks like this:

{{< music netease song 1868553 >}}

## 4 Other Parameters {#other-parameters}

The `music` shortcode has other named parameters. They can only be used as named parameters (not positional ones), and the ones below apply to all three ways (`api` does not apply to the custom music URL):

* **api** *[optional]*

    {{< version 0.4.0 >}} Meting API URL, only applying to the music platform URL automatic identification and the custom music platform, default value is `params.page.music.api` in the [theme configuration](../theme-documentation-basics#site-configuration).

* **theme** *[optional]*

    {{< version 0.4.5 changed >}} Main color of the music player, default value is the color of the links.

* **fixed** *[optional]*

    Whether to enable fixed mode, default value is `false`.
    The player stays in the corner of the window, and starts as its cover with a button to expand it.

    ```markdown
    {{</* music fixed=true url="/music/Wavelength.mp3" name=Wavelength artist=oldmanyoung cover="/images/Wavelength.jpg" */>}}
    ```

* **mini** *[optional]*

    Whether to enable mini mode, which only shows the cover, default value is `false`.

    ```markdown
    {{</* music mini=true url="/music/Wavelength.mp3" name=Wavelength artist=oldmanyoung cover="/images/Wavelength.jpg" */>}}
    ```

    The rendered output looks like this:

    {{< music mini=true url="/music/Wavelength.mp3" name=Wavelength artist=oldmanyoung cover="/images/Wavelength.jpg" >}}

* **autoplay** *[optional]*

    Whether to autoplay music, default value is `false`.

* **loop** *[optional]*

    [`all`, `one`, `none`]

    {{< version 0.4.5 changed >}} Loop mode of the music, default value is `all`.

* **volume** *[optional]*

    Default volume when the player is first opened, which will be remembered in the browser, default value is `0.7`.

* **mutex** *[optional]*

    Whether to pause other players when this player starts playing, default value is `true`.

The `music` shortcode has the following named parameters only applying to the music platform URL automatic identification and the custom music platform (not to the custom music URL):

* **order** *[optional]*

    [`list`, `random`]

    Play order of the music list, default value is `list`.

* **list-folded** *[optional]*

    Whether the music list should be folded at first, default value is `false`, or `true` in fixed mode.

* **list-max-height** *[optional]*

    Max height of the music list, default value is `250px`.
