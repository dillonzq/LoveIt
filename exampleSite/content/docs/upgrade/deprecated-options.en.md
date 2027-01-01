---
weight: 604
title: "Deprecated Options"
description: "Check deprecated and removed theme options and how to replace them."
---

{{< version 0.4.2 >}}

When your configuration uses a deprecated option, `hugo` prints a warning once per build:
Deprecated options are removed in the next minor release (1.x.0).
The build still succeeds unless `--panicOnWarning` is set.
To suppress a warning during migration, add its ID to `ignoreLogs`.

```plain
WARN  LoveIt: "params.old.option" is deprecated since vX.Y.Z and will be removed in vX.Y.Z. ...
You can suppress this warning by adding the following to your site configuration:
ignoreLogs = ['loveit-deprecated-params-old-option']
```

An option counts as used only when set to something other than `false` or an empty string, so copied `false` defaults from the theme do not warn.

{{< version 1.0.0 >}} These are deprecated and still work:

* `params.page.mapbox` and the `mapbox` shortcode: use [`map`](/docs/shortcodes/map/#mapbox) instead. If your configuration has `[params.page.mapbox]` but your site has no maps, remove it.
* `params.page.fontawesomeCSS`, also in front matter: remove it if your site has no Font Awesome icons. Otherwise [switch to new icons, or load it yourself](/docs/upgrade/from-0-4/#fontawesome).
* The [`MarkDown` output format of older configurations](/docs/upgrade/from-0-4/#markdown-output): remove it to use the one built into Hugo. With Hugo 0.174.0 and later, its `.md` files are wrong.
* [Sass custom style files](/docs/upgrade/from-0-4/#sass-to-css) and Sass syntax in the [`style` shortcode](/docs/shortcodes/style-script-raw/#style).

{{< version 1.0.0 deleted >}} The options below were removed and no longer work or warn.
Before upgrading from 0.4.X, build with 0.4.5 (which still warns about them) or search your configuration and front matter.
For `ruby`, `fraction` and `fontawesome`, see [Replace the Removed Markdown Syntax](/docs/upgrade/from-0-4/#markdown-syntax).

| Option | Deprecated in | Removed in | What to do |
|:-------|:-------------:|:----------:|:-----------|
| `params.compatibility.polyfill` | 0.4.2 | 1.0.0 | Remove it. It has no effect; supported browsers do not need the Polyfill service. |
| `params.compatibility.objectFit` | 0.4.2 | 1.0.0 | Remove it. It has no effect; supported browsers handle `object-fit` natively. |
| `params.cdn.autocompleteJS` | 0.4.2 | 1.0.0 | Remove it. Search no longer uses autocomplete.js. |
| `params.page.comment.<name>.enable` (any comment system) | 0.4.3 | 1.0.0 | Set `params.page.comment.type = "<name>"` and remove it. In front matter, change `comment.<name>.enable: true` to `comment.type: <name>`, and remove `comment.<name>.enable: false` (use `comment: false` to disable comments, or set `comment.type` to another system). Each page shows one comment system ([details](/docs/configuration/comments/#one-system)). Valine, Facebook comments, and Commento were removed; switch `type` to another system ([comparison](/docs/configuration/comments/#choose)). |
| `params.page.comment.waline.comment` | 0.4.4 | 1.0.0 | Remove it from site config and front matter. Post meta no longer shows Waline comment counts (avoiding loading Waline on every visit), though the comment section still displays them. |
| `[params.page.share]` table (`enable` and per-button toggles), including front matter `share` | 0.4.5 | 1.0.0 | Replace with an ordered list of buttons: `share = ["X", "Weibo"]` in `[params.page]`, or `share = []` for none. In front matter, use `share: [X, Weibo]`, `share: true` (for `share.enable: true`), or `share: false` (for `share.enable: false`). |
| `params.page.twemoji` | 0.4.5 | 1.0.0 | Remove it from site config and front matter (0.4.5 does not warn on front matter). Twemoji was removed; emoji render with the system font. Windows lacks flag emoji, so most browsers show country-code letters instead. |
| `params.page.lightgallery`, front matter `lightgallery` | 0.4.5 | 1.0.0 | Rename to `lightbox`. Images now open in PhotoSwipe instead of lightGallery, without the thumbnail strip or download button. In custom templates, rename class `lightgallery` to `lightbox-link`, rename `contentAssets` flag `lightgallery` to `lightbox`, and replace `data-sub-html` with a `<figure>` around each link, with the caption in its `<figcaption>`. |
| `params.cookieconsent.palette`, `position`, `theme`, `type` | 0.4.5 | 1.0.0 | Remove them. The theme now uses a built-in dialog styled with theme colors instead of the Cookie Consent library. Style it via the class `consent` in `assets/css/custom.css`. Replace `type = "opt-in"` with `mode = "opt-in"` ([Cookie consent](/docs/configuration/analytics-and-consent/#cookie-consent)). |
| `params.search.type = "lunr"` | 0.4.3 | 1.0.0 | Change to `"fuse"` (Lunr.js was removed; Fuse.js reads the same `index.json`), or switch to `"algolia"` or `"pagefind"`. You can also delete it when Fuse.js is already the inherited default; deleting a language-level setting otherwise falls back to the site-level `type`. |
| `params.social.Skype`, `params.social.Vine` | 0.4.3 | 1.0.0 | Remove them. Both services shut down, and keeping them renders a link without an icon. |
| `params.app.iconColor` | 0.4.3 | 1.0.0 | Remove it and `safari-pinned-tab.svg` from `static/`. The theme no longer outputs `mask-icon` because Safari pinned tabs use the favicon. |
| `params.app.tileColor` | 0.4.3 | 1.0.0 | Remove it along with `browserconfig.xml` and `mstile-*.png` from `static/`. The theme no longer outputs `msapplication-TileColor`, which only Internet Explorer and legacy Edge used for Windows tiles. |
| `params.page.authorLink`, front matter `authorLink` | 0.4.3 | 1.0.0 | Define the author under `params.authors` with `link` (e.g., `params.authors.alice.link`) and set `author: alice` in front matter. Because `link` resolves against `baseURL` rather than the page, rewrite a page-relative `authorLink` like `profile/` as a site-relative path without a leading slash (e.g., `posts/example/profile/`) to preserve the `baseURL` path, or use a full URL. |
| `params.page.authorAvatar`, front matter `authorAvatar` | 0.4.3 | 1.0.0 | Define the author under `params.authors` with `avatar` (e.g., `params.authors.alice.avatar`) and set `author: alice` in front matter. Because `avatar` does not check page resources, move page-bundle avatars to `assets/` or `static/` and set that path, or use a URL. |
