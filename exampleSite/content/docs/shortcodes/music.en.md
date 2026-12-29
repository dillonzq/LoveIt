---
weight: 409
title: "music"
description: "Embed a responsive music player for local audio files or music platform tracks via Meting API."
---

The `music` shortcode embeds a responsive music player for local audio files and tracks from platforms such as NetEase Cloud Music and QQ Music.

{{< version 0.4.5 changed >}} The player is built into the theme; APlayer and MetingJS are no longer used.

Three input modes are supported: local audio URLs, automatic platform URL detection, and explicit server/type/ID parameters. The latter two fetch tracks, covers, and lyrics through a [Meting](https://github.com/metowolf/Meting) API. Unplayable tracks are skipped; if none can play, the player falls back to a link to NetEase Cloud Music or QQ Music.

## Custom Music URL {#custom-music-url}

{{< version 0.2.10 >}} Full [local resource references](/docs/content/organization/) are supported.

Named parameters for custom audio:

* **url** *[required]*

    Audio file URL.

* **name** *[optional]*

    Track title.

* **artist** *[optional]*

    Artist name.

* **cover** *[optional]*

    Cover image URL.

* **lrc** *[optional]*

    {{< version 0.4.5 >}} URL of a UTF-8 LRC lyrics file. External hosts must allow cross-origin requests (CORS).

Example `music` input by custom music URL:

```markdown
{{</* music url="/music/Wavelength.mp3" name=Wavelength artist=oldmanyoung cover="/images/Wavelength.jpg" */>}}
```

The rendered output looks like this:

{{< music url="/music/Wavelength.mp3" name=Wavelength artist=oldmanyoung cover="/images/Wavelength.jpg" >}}

## Music Platform URL Automatic Identification {#automatic-identification}

Named parameter for automatic platform detection:

* **auto** *[required]* (**first** positional parameter)

    Platform track or playlist URL. Supports `netease` and `tencent`; other URLs render as plain links.

Example `music` input by music platform URL automatic identification:

```markdown
{{</* music auto="https://music.163.com/#/playlist?id=60198" */>}}
Or
{{</* music "https://music.163.com/#/playlist?id=60198" */>}}
```

The rendered output looks like this:

{{< music auto="https://music.163.com/#/playlist?id=60198" >}}

## Custom Server, Type and ID {#custom-server}

Named parameters for explicit platform lookup:

* **server** *[required]* (**first** positional parameter)

    [`netease`, `tencent`...]

    Music platform. Available platforms depend on the Meting API; the default supports `netease` and `tencent`.

* **type** *[required]* (**second** positional parameter)

    [`song`, `playlist`, `album`, `search`, `artist`]

    Resource type.

* **id** *[required]* (**third** positional parameter)

    Song ID, playlist ID, album ID, search keyword, or artist ID.

Example `music` input by custom music platform:

```markdown
{{</* music server="netease" type="song" id="1868553" */>}}
Or
{{</* music netease song 1868553 */>}}
```

The rendered output looks like this:

{{< music netease song 1868553 >}}

## Other Parameters {#other-parameters}

The following options must be passed as named parameters (never positional). All apply to all three modes, except `api` (which does not apply to custom music URLs):

* **api** *[optional]*

    {{< version 0.4.0 >}} Meting API URL (platform modes only). Defaults to `params.page.music.api` in the [site configuration](/docs/configuration/reference/).

* **theme** *[optional]*

    {{< version 0.4.5 changed >}} Accent color of the player. Defaults to the link color.

* **fixed** *[optional]*

    Pin the player to the window corner, starting collapsed to the cover with an expand button. Defaults to `false`.

    ```markdown
    {{</* music fixed=true url="/music/Wavelength.mp3" name=Wavelength artist=oldmanyoung cover="/images/Wavelength.jpg" */>}}
    ```

* **mini** *[optional]*

    Enable mini mode showing only the cover. Defaults to `false`.

    ```markdown
    {{</* music mini=true url="/music/Wavelength.mp3" name=Wavelength artist=oldmanyoung cover="/images/Wavelength.jpg" */>}}
    ```

    The rendered output looks like this:

    {{< music mini=true url="/music/Wavelength.mp3" name=Wavelength artist=oldmanyoung cover="/images/Wavelength.jpg" >}}

* **autoplay** *[optional]*

    Autoplay audio on load. Defaults to `false`.

* **loop** *[optional]*

    [`all`, `one`, `none`]

    {{< version 0.4.5 changed >}} Loop mode. Defaults to `all`.

* **volume** *[optional]*

    Initial volume (remembered by the browser). Defaults to `0.7`.

* **mutex** *[optional]*

    Pause other players on the page when this one starts playing. Defaults to `true`.

The following named parameters apply only to platform modes (automatic URL detection and custom server), not custom music URLs:

* **order** *[optional]*

    [`list`, `random`]

    Playlist playback order. Defaults to `list`.

* **list-folded** *[optional]*

    Collapse the playlist initially. Defaults to `false`, or `true` in fixed mode.

* **list-max-height** *[optional]*

    Maximum playlist height. Defaults to `250px`.
