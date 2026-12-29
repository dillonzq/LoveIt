---
weight: 202
title: "Appearance"
description: "Set up favicons, web app manifest colors, and home page social links."
---

Add your own site icons, and list your profiles on the home page. To customize colors, fonts, avatar size, or page width, see [Styles](/docs/customization/styles/).

## Favicons, Manifest {#favicons}

It is recommended to put your own favicons:

* apple-touch-icon.png (180x180)
* favicon-32x32.png (32x32)
* favicon-16x16.png (16x16)
* android-chrome-192x192.png (192x192)
* android-chrome-512x512.png (512x512)

into `/static`. They’re easily created via [https://realfavicongenerator.net/](https://realfavicongenerator.net/).

The theme links `site.webmanifest` from the site root, so customize it to set the theme color and background color of the installed web app.
The `theme-color` meta tag comes from `themeColor` (`themeColorDark` in the dark theme) in `[params.app]`.

{{< version 0.4.3 changed >}} The theme no longer references `safari-pinned-tab.svg`, `mstile-150x150.png` and `browserconfig.xml`, so they are not needed.

## Social Links {#social-links}

{{< version 0.2.0 >}}

Configure home page profile links under `[params.social]`. For Bluesky, enter your handle.
For Mastodon, use the full profile URL so the link points to the right instance.

```toml
[params.social]
  Bluesky = "example.bsky.social"
  Mastodon = "https://mastodon.social/@example"
```

The Bluesky link points to `https://bsky.app/profile/example.bsky.social`.
To customize the tooltip, for example, replace the `Mastodon` line above with this table:

```toml
[params.social.Mastodon]
  id = "@example"
  prefix = "https://mastodon.social/"
  title = "Mastodon"
```

{{< version 0.4.5 >}} To choose the links and their order, list their names in `params.home.profile.social`.
A link that is not listed, or has no account in `[params.social]`, is not shown.

```toml
[params.home.profile]
  social = ["Mastodon", "Bluesky"]
```

With `social = true`, all the links are shown, sorted by the `weight` of each table, lowest first.

See `assets/data/social.yml` in the theme for the defaults. Configure [post sharing buttons](/docs/troubleshooting/#sharing-and-files) separately.
