---
weight: 604
title: "Deprecated Options"
description: "Check deprecated and removed theme options and how to replace them."
---

{{< version 0.4.2 >}}

When your site configuration uses a deprecated option, `hugo` prints a warning once per build like the one below.
Deprecated options are removed in the next minor version (1.x.0).
The build does not fail unless you build with `--panicOnWarning`.
To keep such a build passing while you migrate, add the ID from the warning to `ignoreLogs`.

```plain
WARN  LoveIt: "params.old.option" is deprecated since vX.Y.Z and will be removed in vX.Y.Z. ...
You can suppress this warning by adding the following to your site configuration:
ignoreLogs = ['loveit-deprecated-params-old-option']
```

An option counts as used when it is set to a value other than `false` or an empty string,
so the `false` defaults copied from the theme configuration do not warn.

No option is deprecated at present, only [the Sass files for custom styles](/docs/upgrade/sass-to-css/) and Sass syntax in the [`style` shortcode](/docs/shortcodes/style-script-raw/#style). {{< version 1.0.0 deleted >}} The options below were removed, so they no longer work or warn.
Before you upgrade from 0.4.X, build your site with 0.4.5, which still warns about them, or look for them in your configuration and front matter.

| Option | Deprecated in | Removed in | What to do |
|:-------|:-------------:|:----------:|:-----------|
| `params.compatibility.polyfill` | 0.4.2 | 1.0.0 | Remove it. It has no effect: the theme no longer loads the Polyfill service, which the browsers it supports do not need. |
| `params.compatibility.objectFit` | 0.4.2 | 1.0.0 | Remove it. It has no effect: the theme no longer loads object-fit-images, because the browsers it supports handle `object-fit` natively. |
| `params.cdn.autocompleteJS` | 0.4.2 | 1.0.0 | Remove it. Search no longer uses autocomplete.js. |
| `params.page.comment.<name>.enable` (any comment system) | 0.4.3 | 1.0.0 | Set `params.page.comment.type = "<name>"` and remove it; in front matter, `comment.<name>.enable: true` becomes `comment.type: <name>`, and `comment.<name>.enable: false` is removed (with `comment: false` if the page should have no comments, or `comment.type` set to another comment system). A page shows one comment system (see [One comment system per page](/docs/configuration/comments/#one-system)). Valine, Facebook comments and Commento were removed, so instead of their `enable`, set `type` to another comment system (see [Notes about comment systems](/docs/configuration/comments/#choose)). |
| `params.page.comment.waline.comment` | 0.4.4 | 1.0.0 | Remove it, also from front matter. It has no effect: the post meta no longer shows the comment count of Waline, which would load Waline on every visit. The comments still show it. |
| `[params.page.share]` table (`enable` and a switch per button), also as `share` in front matter | 0.4.5 | 1.0.0 | Replace it with a list of the buttons to show, in order: `share = ["X", "Weibo"]` in `[params.page]`, or `share = []` for none. In front matter, use a list such as `share: [X, Weibo]`, `share: true` instead of `share.enable: true`, or `share: false` instead of `share.enable: false`. |
| `params.page.twemoji` | 0.4.5 | 1.0.0 | Remove it, also from front matter, where 0.4.5 does not warn about it. The theme no longer includes Twemoji, and emoji show in the font of the reader's system. Windows has no flag emoji: most browsers there show the letters of the country code instead. |
| `params.page.lightgallery`, `lightgallery` in front matter | 0.4.5 | 1.0.0 | Rename it to `lightbox`. The images open in PhotoSwipe instead of lightGallery, without the thumbnail strip and the download button. In your own templates, rename the class `lightgallery` to `lightbox-link` and the `contentAssets` flag `lightgallery` to `lightbox`, and replace `data-sub-html` with a `<figure>` around each link, with the caption in its `<figcaption>`. |
| `params.cookieconsent.palette`, `position`, `theme`, `type` | 0.4.5 | 1.0.0 | Remove it. It has no effect: the theme has its own dialog instead of the Cookie Consent library, in the colors of the theme. Style it in `assets/css/custom.css` with the class `consent`. For `type = "opt-in"`, set `mode = "opt-in"` instead, see [Cookie consent](/docs/configuration/analytics-and-consent/#cookie-consent). |
| `params.search.type = "lunr"` | 0.4.3 | 1.0.0 | Set it to `"fuse"`: Lunr.js was removed, and Fuse.js searches the same `index.json`. Removing it also works where the inherited type is Fuse.js, the default; a language-level setting would otherwise fall back to the site-level `type`. Or choose `"algolia"` or `"pagefind"`. |
| `params.social.Skype`, `params.social.Vine` | 0.4.3 | 1.0.0 | Remove it: both services shut down, and the key now shows a link without an icon. |
| `params.app.iconColor` | 0.4.3 | 1.0.0 | Remove it, and `safari-pinned-tab.svg` from `static/`. It has no effect: the theme no longer adds the `mask-icon` link, because pinned tabs of Safari show the favicon. |
| `params.app.tileColor` | 0.4.3 | 1.0.0 | Remove it, and `browserconfig.xml` and `mstile-*.png` from `static/`. It has no effect: the theme no longer adds the `msapplication-TileColor` meta tag, because only Internet Explorer and the legacy Edge read it for the tiles of Windows. |
| `params.page.authorLink`, `authorLink` in front matter | 0.4.3 | 1.0.0 | Add the author to `params.authors` with its `link`, such as `params.authors.alice.link`, and set `author: alice` in the front matter. That `link` resolves against `baseURL`, not the page: write a page-relative `authorLink`, such as `profile/`, as a path relative to the site root without a leading slash, such as `posts/example/profile/`, so that it keeps the path of `baseURL`, or as a URL. |
| `params.page.authorAvatar`, `authorAvatar` in front matter | 0.4.3 | 1.0.0 | Add the author to `params.authors` with its `avatar`, such as `params.authors.alice.avatar`, and set `author: alice` in the front matter. That `avatar` is not looked up in the page resources: move an avatar of a page bundle under `assets/` or `static/` and write its path there, or use a URL. |
