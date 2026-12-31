---
weight: 202
title: "Appearance"
description: "Set up favicons, web app manifest colors, and home page social links."
---

Add site icons and home page social links. To change colors, fonts, avatar size, or page width, see [Styles](/docs/customization/styles/).

## Favicons, Manifest {#favicons}

Place your favicons in `/static`:

* apple-touch-icon.png (180x180)
* favicon-32x32.png (32x32)
* favicon-16x16.png (16x16)
* android-chrome-192x192.png (192x192)
* android-chrome-512x512.png (512x512)

You can generate them with [https://realfavicongenerator.net/](https://realfavicongenerator.net/).

The theme links `site.webmanifest` from the site root. Edit it to set the installed web app's theme and background colors.
The `theme-color` meta tag uses `themeColor` (and `themeColorDark` in dark mode) under `[params.app]`.

{{< version 0.4.3 changed >}} `safari-pinned-tab.svg`, `mstile-150x150.png`, and `browserconfig.xml` are no longer referenced or needed.

## Social Links {#social-links}

{{< version 0.2.0 >}}

Set home page social links under `[params.social]`. Enter your handle for Bluesky.
Enter the full profile URL for Mastodon so it points to your instance.

```toml
[params.social]
  Bluesky = "example.bsky.social"
  Mastodon = "https://mastodon.social/@example"
```

The Bluesky entry links to `https://bsky.app/profile/example.bsky.social`.
To customize fields such as the tooltip, replace the `Mastodon` line with a table:

```toml
[params.social.Mastodon]
  id = "@example"
  prefix = "https://mastodon.social/"
  title = "Mastodon"
```

{{< version 1.0.0 >}} Set `icon` to change the icon, or to add a link the theme does not have. It takes Font Awesome classes, or an icon of [another library](/docs/shortcodes/icon/#other-libraries):

```toml
[params.social.Kofi]
  id = "example"
  prefix = "https://ko-fi.com/"
  title = "Ko-fi"
  icon = "simple-icons:kofi"
```

{{< version 0.4.5 >}} List link names in `params.home.profile.social` to control which links appear and in what order.
Unlisted links or entries without an account in `[params.social]` are hidden.

```toml
[params.home.profile]
  social = ["Mastodon", "Bluesky"]
```

Set `social = true` to show all configured links, sorted by each entry's `weight` ascending.

See `assets/data/social.yml` in the theme for defaults. Configure [post sharing buttons](/docs/troubleshooting/#sharing-and-files) separately.
