---
weight: 602
title: "Upgrade from 0.4.X to 1.0.0"
description: "Required steps, removed Markdown syntax, behavior changes, and new features when upgrading from LoveIt 0.4.X to 1.0.0."
---

{{< version 1.0.0 >}}

Review these items when upgrading from **LoveIt 0.4.X** to **1.0.0**. The [changelog](https://github.com/dillonzq/LoveIt/blob/master/CHANGELOG.md) lists every change.

## What You Must Do {#must-do}

* **Fix the deprecation warnings of 0.4.5 first.** Options deprecated in 0.4.X no longer work, and 1.0.0 does not warn about them. Build your site with 0.4.5, then follow [Deprecated Options](/docs/upgrade/deprecated-options/).
* **Upgrade Hugo to 0.163.0 or later**, on your build service too.
* **Replace the theme's own Markdown syntax**, such as `:(fas fa-star):`. It now shows as plain text without a warning; see [below](#markdown-syntax).
* **Replace Font Awesome icons.** The theme no longer includes Font Awesome, so icons such as `fas fa-star` do not show by default. [Switch to new icons, or load it yourself](#fontawesome).
* **Check the `title` of `image` shortcodes.** It is now a title below the image, and the build does not warn. Images in `figure` change too. See [below](#image-title).
* **Check template overrides.** Compare every theme template copied to your `layouts/` with the new one. Outdated copies can fail the build or break pages, especially `baseof.html`, `single.html`, `posts/single.html`, `section.html`, `summary.html`, `home.json`, and those in `_partials/`.
* **Move custom styles to `assets/css/custom.css`.** `_override.scss` and `_custom.scss` work until 1.1.0 and require Dart Sass. Copies of other theme `.scss` files no longer apply. See [below](#sass-to-css).
* **Replace `mapbox` with [`map`](/docs/shortcodes/map/#mapbox).** The old shortcode and `[params.page.mapbox]` work until 1.1.0, with similar map styles. Without maps, remove `[params.page.mapbox]`.
* **Replace `simpleicons` in the icons of social links.** Use `class = "simple-icons:hugo"` instead of `simpleicons = "hugo"`. The old option works until 1.1.0. Icons that came from a CDN because the theme lacks them no longer show: save their SVG files in `assets/icons/simple-icons/`.
* **Remove the [old Markdown output settings](#markdown-output)**, if your configuration has them.
* **Upload the new `index.json` if you use Algolia.** Until then, search results open at the top of the page.

## Replace the Removed Markdown Syntax {#markdown-syntax}

LoveIt no longer adds its own syntax to Markdown. The syntax below now shows as plain text. **The build does not warn about it**, so look for it:

```bash
grep -rnsiIE '\]\^\(|:\( *[[:alnum:]_ -]+ *\):|\]/\[|\{\?.|code-link|^[^a-z]*(ruby|fraction|fontawesome)[^a-z]*[:=]' content archetypes config hugo.toml
```

Adjust the paths to your site. The results may include code that needs no change.

### Ruby Annotations {#ruby}

Replace `[漢字]^(かんじ)` with the [`ruby` shortcode](/docs/shortcodes/ruby/):

```markdown
{{</* ruby "漢字" "かんじ" */>}}
```

Its text is no longer bold. For a translation or the full form of an abbreviation, use parentheses instead, such as `Cascading Style Sheets (CSS)`.

### Icons {#icons}

Replace `:(fas fa-star):` with the [`icon` shortcode](/docs/shortcodes/icon/):

```markdown
{{</* icon "lucide:star" */>}}
```

To replace many icons, use an editor that supports regular expressions: find `:\( *([\w -]*\w-[\w -]*?) *\):` and replace it with `{{</* icon "$1" */>}}`. Check matches in code by hand. This keeps the Font Awesome names, so [change them](#fontawesome) next.

[In headings](/docs/shortcodes/built-in/#headings), also set an ID, because the generated one changes. Use the old ID to keep existing links working. For example, `## :(fas fa-star): Title` becomes:

```markdown
## {{</* icon "lucide:star" */>}} Title {#fas-fa-star-title}
```

### Fractions {#fractions}

Replace `[99]/[100]` with a [formula](/docs/content/math/), such as `$\frac{99}{100}$`, or with HTML, which requires `markup.goldmark.renderer.unsafe = true`:

```markdown
<sup>99</sup>/<sub>100</sub>
```

### Escapes {#escapes}

Replace `{?X}` with the backslash of Markdown, such as `\:joy:` for `{?:}joy:` and `\[link](#top)` for `[link{?]}(#top)`. In code, write the character itself.

To show a shortcode, write `{{</*/* name */*/>}}` instead of `{?{}{< name >}}`. Move such examples out of shortcodes like `admonition` that render their body again, or the shortcode runs.

### Links in typeit Code {#typeit}

The [`typeit` shortcode](/docs/shortcodes/typeit/) ignores `code-link`, and links in its code show as `[text](url)`. Remove the parameter and put the links outside the code.

### Options {#options}

Remove `ruby`, `fraction` and `fontawesome` from `[params.page]` and front matter. They have no effect. `fontawesomeCSS` is [another option](#keep-fontawesome).

## Replace Font Awesome Icons {#fontawesome}

The theme no longer includes Font Awesome, so icons such as `fas fa-star` do not show by default. The build warns once, however many there are. Find them with this command, with the paths of your site:

```bash
grep -rnsIE "\bfa-[a-z0-9]" content archetypes assets layouts static config hugo.toml
```

The build does not warn about icons in your own layouts and scripts, in the `raw` shortcode, or in `<i>` tags with attributes such as `style`, so look for them with the command.

### Switch to New Icons {#new-icons}

First change [`:(fas fa-star):`](#icons) to the shortcode. Then replace in an editor that supports regular expressions, in this order:

1. Remove `\bfa-fw\b`, change `\bfa-spin\b` to `icon-spin`, and remove other modifiers such as `fa-2x`.
2. Find `\b(?:fa[sr]?|fa-solid|fa-regular) +fa-([\w-]+)` and replace it with `lucide:$1`.
3. Find `\b(?:fab|fa-brands) +fa-([\w-]+)` and replace it with `simple-icons:$1`.

Run the command again, and change what is left by hand, such as `fas icon-spin fa-gear`. Then build your site, and the "Unknown icon" warnings list the icons with another name. These are common ones; search [Lucide](https://lucide.dev/icons/) and [Simple Icons](https://simpleicons.org/) for the rest:

| Font Awesome | New name |
|:-------------|:---------|
| `birthday-cake` | `lucide:cake` |
| `campground` | `lucide:tent` |
| `circle-notch`, `spinner` | `lucide:loader-circle` |
| `clock-rotate-left` | `lucide:history` |
| `cogs`, `gears` | `lucide:settings-2` |
| `comment` | `lucide:message-circle` |
| `comments` | `lucide:messages-square` |
| `envelope` | `lucide:mail` |
| `exclamation-triangle`, `triangle-exclamation` | `lucide:triangle-alert` |
| `external-link-alt` | `lucide:external-link` |
| `file-alt`, `file-lines` | `lucide:file-text` |
| `fire` | `lucide:flame` |
| `gear` | `lucide:settings` |
| `info-circle`, `circle-info` | `lucide:info` |
| `laptop-code` | `lucide:laptop-minimal` |
| `location-dot`, `map-marker-alt` | `lucide:map-pin` |
| `magnifying-glass` | `lucide:search` |
| `mug-hot` | `lucide:coffee` |
| `paper-plane` | `lucide:send` |
| `pen-nib` | `lucide:pen-tool` |
| `pen-to-square` | `lucide:square-pen` |
| `pencil-alt` | `lucide:pencil` |
| `question-circle`, `circle-question` | `lucide:circle-question-mark` |
| `robot` | `lucide:bot` |
| `share-alt`, `share-nodes` | `lucide:share-2` |
| `sign-in-alt` | `lucide:log-in` |
| `sign-out-alt` | `lucide:log-out` |
| `sync`, `sync-alt`, `rotate` | `lucide:refresh-cw` |
| `tachometer-alt` | `lucide:gauge` |
| `th-large` | `lucide:layout-grid` |
| `thumbtack` | `lucide:pin` |
| `times`, `xmark` | `lucide:x` |
| `times-circle`, `circle-xmark` | `lucide:circle-x` |
| `tools`, `screwdriver-wrench` | `lucide:wrench` |
| `trash-alt`, `trash-can` | `lucide:trash-2` |
| `user-friends` | `lucide:users` |
| `volume-up` | `lucide:volume-2` |
| `bolt` | `lucide:zap` |
| `forward` | `lucide:fast-forward` |
| `power-off` | `lucide:power` |
| `picture-in-picture` | `lucide:picture-in-picture-2` |
| `creative-commons` | `simple-icons:creativecommons` |
| `facebook-f` | `simple-icons:facebook` |
| `git-alt` | `simple-icons:git` |
| `js` | `simple-icons:javascript` |
| `node-js` | `simple-icons:nodedotjs` |
| `stack-overflow` | `simple-icons:stackoverflow` |
| `telegram-plane` | `simple-icons:telegram` |
| `twitter`, `x-twitter` | `simple-icons:x` |
| `weibo` | `simple-icons:sinaweibo` |
| `weixin` | `simple-icons:wechat` |

Lucide also has icons named `bolt`, `forward`, `power-off`, `picture-in-picture` and `football`, but they look different, and the build does not warn. Its `football` is a soccer ball, and it has no American football.

For icons that neither library has, such as LinkedIn, [add an SVG file](/docs/shortcodes/icon/#other-libraries).

A new name alone does not show the icon in these places:

* **`<i>` tags with attributes such as `style`, or other elements such as `<span>`**: move the attributes to an element around an `<i>` tag, such as `<span style="color: red"><i class="lucide:star"></i></span>`. In content, the `icon` shortcode works too.
* **The `raw` shortcode**: use the `icon` shortcode inside it.
* **Your own layouts**: use `{{ dict "Class" "lucide:star" | partial "plugin/icon.html" }}`.
* **Your own scripts**: insert the SVG itself.

### Keep Font Awesome {#keep-fontawesome}

Load it yourself in `hugo.toml`, and turn off the warning. `ignoreLogs` goes before every `[...]` table:

```toml
ignoreLogs = ["loveit-fontawesome"]

[params.page.library.css]
  fontawesome = "https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@7.3.1/css/all.min.css"
```

Feed readers do not show these icons. With a `Content-Security-Policy`, allow `https://cdn.jsdelivr.net` in `style-src` and `font-src`.

`fontawesomeCSS = true` also loads Font Awesome from a CDN, jsDelivr by default, but it is deprecated and will be removed in 1.1.0. Without Font Awesome, remove the option, also with `"auto"`, its default in 0.4.X.

## Check Image Titles {#image-title}

As in Hugo's `figure`, the `title` of the [`image`](/docs/shortcodes/image/) shortcode is now a title below the image instead of a tooltip, and `class` works without `caption`. Find them, and calls over several lines, with this command, adjusting the path to your site:

```bash
grep -rnIE '\{\{[<%] *image(([^}]|[}][^}])*[}]?$|[[:space:]].*(title|class)=)' content
```

* If `title` describes the image, rename it to `alt`, which also shows on hover, or merge it into the `alt` you already have.
* If it adds information, move it to `caption`.
* If it repeats `alt` or `caption`, delete it.
* If the image is in a line of text, remove `title` and `class`, which now put it in a block of its own.

`alt` is plain text now, as in `figure`: remove Markdown and HTML tags from it, and write `&` instead of `&amp;`.

Markdown images, such as `![Alt](image.png "Caption")`, have not changed.

### The `figure` Shortcode {#figure}

The theme now has its own [`figure`](/docs/shortcodes/built-in/#figure), with all parameters of Hugo's. Your posts need no changes, but the images behave as in `image`:

* Without `link`, clicking the image opens the original file, in the lightbox when it is enabled. `linked=false` turns this off.
* Images in page bundles and `assets` are resized and converted to WebP, which slows the first build.
* Images load lazily, unless you add `loading="eager"`.
* The title is a `<strong>` instead of an `<h4>`, and the caption has no `<p>`, which may affect your own styles.
* `alt=""` stays empty, and RSS feeds leave out the title and the caption.

## Migrate from Sass to CSS {#sass-to-css}

Theme styles are now plain CSS. `assets/css/_override.scss`, `assets/css/_custom.scss`, and a site copy of `assets/css/_variables.scss` still work, but they require Dart Sass and will stop working in 1.1.0.

Before you build, check two things:

* In `_custom.scss`, remove `@extend` of theme selectors, and `@use` or `@import` of theme Sass files. They fail the build now. The theme's Sass variables and mixins work without them.
* If `params.page.library.css` loads your own `assets/css/custom.css`, remove it there. The theme now loads this file itself.

**Quick migration.** The theme already compiles these files to CSS:

1. Build your site with LoveIt 1.0.X and Dart Sass using `hugo -e production`.
2. Copy `public/css/style.sass.min.css` to the top of `assets/css/custom.css`, before existing rules. With `params.fingerprint`, the filename includes a hash. It contains your overridden CSS variables, their derived shades, and your custom rules.
3. Move all `@import` rules to the top of `custom.css`, since browsers ignore `@import` after other rules. Move files referenced by relative `url()` paths from `static/` to `assets/` (for example, `static/images/` to `assets/images/`). Copy instead of moving files that your pages also use.
4. Delete `_override.scss`, `_custom.scss`, and `_variables.scss`. Uninstall Dart Sass if no [`style` shortcode](/docs/shortcodes/style-script-raw/#style) uses Sass syntax.

**Manual migration.** Rewrite `_custom.scss` as CSS (CSS supports nested rules too). Replace theme mixins with the CSS properties they output, without vendor prefixes. Replace Sass variables with matching CSS variables: `$single-link-color` becomes `--single-link-color` on `:root`, and `$single-link-color-dark` becomes the same variable on `[theme=dark]`. `[theme=dark]` needs JavaScript; to cover readers without it, see [Styles](/docs/customization/styles/). Exceptions:

| Sass variable | CSS variables |
|:--------------|:--------------|
| `$global-background-color` | Also set `--admonition-<type>-title-color` for both themes if admonition titles have low contrast |
| `$code-background-color` | Also set `--code-header-background-color`, `--code-header-open-background-color`, `--code-hl-background-color`, `--toc-title-background-color`, `--toc-title-open-background-color`, `--search-active-background-color`, and `--gist-meta-background-color` |
| `$table-thead-color` | Also set `--table-border-color` |
| `$blockquote-color` | Also set `--blockquote-background-color` |
| `$selection-color-dark` | Also set `--footnote-target-background-color` on `[theme=dark]` |
| `$scrollbar-color-dark`, `$scrollbar-hover-color-dark` | `--scrollbar-color` and `--scrollbar-hover-color` on `:root:has(> body[theme=dark])` |
| `$code-highlight-color-map` | `--code-highlight-*`, such as `--code-highlight-k` for keywords |
| `$admonition-color-list` | `--admonition-<type>-color`, `--admonition-<type>-background-color`, `--admonition-<type>-title-background-color`, and `--admonition-<type>-title-color` (set the last on `[theme=dark]` too) |
| Background, text, link, and border colors with Waline | Also set `--waline-*` variables on `#waline` and `[theme=dark] #waline` |
| `$pagination-link-color` | None; it had no effect |

Apply the same mapping to `-dark` variants on `[theme=dark]`. Site copies of other theme `.scss` files no longer take effect and trigger a build warning.

## Remove the Old Markdown Output Settings {#markdown-output}

Remove these settings, which come from the example configuration up to 0.4.1:

```toml
[mediaTypes]
  [mediaTypes."text/plain"]
    suffixes = ["md"]

[outputFormats.MarkDown]
  mediaType = "text/plain"
  isPlainText = true
  isHTML = false
```

`MarkDown` in `[outputs]` can stay: it then uses the format built into Hugo. The old settings work until 1.1.0, but with Hugo 0.174.0 and later, the `.md` files contain escaped characters and HTML.

## What Has Changed {#changed}

* **Look.** Titles are larger and on the left, text has more space, and code, admonitions, tables and images have round corners. [CSS variables](/docs/customization/styles/) adjust it.
* **Icons.** The icons of the theme now come from [Lucide](https://lucide.dev/) and [Simple Icons](https://simpleicons.org/) instead of Font Awesome. Lucide has more line icons in one consistent style, while the free icons of Font Awesome are mostly solid. You can [replace them](/docs/shortcodes/icon/#other-libraries). In your own styles, line icons take their color from `color`, not `fill`.
* **Browsers.** The theme supports Chrome and Edge 131, Firefox 132, Safari 18, and later.
* **Table of contents.** It has a new look and a button that hides or opens it. Pages other than posts show it with `toc.enable: true`, which the theme's archetype used to add. In your own styles and scripts, use `#toc-auto` instead of `#toc-static`.
* **Page content.** It no longer has the ID `content`. In your own styles and scripts, use `.single:not(.summary) > .content`.
* **`content/docs`.** Its pages use the [documentation layout](/docs/content/documentation/). To keep their look, set `cascade.type` to `page` in `content/docs/_index.md`.
* **`type: post`.** Pages with this type, such as those in `content/post`, now [look like posts](/docs/content/sections/#post-look). To keep their look, set `type` to `page`.
* **Section pages.** They show the content of their `_index.md`, and search finds it unless `hiddenFromSearch` is `true`.
* **Section names.** Subsections without a title are now named after their own folder instead of the top-level section.
* **Previous and next links.** `prev` and `next` in the front matter of posts no longer affect each other. A post with only `prev` shows the default next page again; to hide it, set `next: false`. Pages without these links no longer have `rel="prev"` and `rel="next"` in `<head>`.
* **Search.** The build fails with an unknown `params.search.type`, or with Fuse.js and no `JSON` in the `home` list of `[outputs]`.
* **Open Graph.** Pages other than [posts](/docs/configuration/seo/#structured-data) are now `website` instead of `article`, without `article:*` tags.
* **Code blocks.** `echarts` code blocks show charts. To keep them as code, set `echarts = false` in `[params.page.code.render]`. Long blocks [scroll](/docs/content/code-blocks/#long-code) instead of starting collapsed, and `maxShownLines` is now 20 by default instead of 50.
* **Custom partials.** `head-end.html`, `content-begin.html`, `content-end.html` and `footer-begin.html` in `layouts/_partials/custom/` now [show in the pages](/docs/customization/templates/), including files you already have.

## What Is New {#new}

* Shortcodes: [`tabs`](/docs/shortcodes/tabs/), [`cards`](/docs/shortcodes/cards/), [`steps`](/docs/shortcodes/steps/), [`button`](/docs/shortcodes/button/), [`code`](/docs/shortcodes/code/), [`video`](/docs/shortcodes/video/), [`map`](/docs/shortcodes/map/), [`icon`](/docs/shortcodes/icon/), and [`ruby`](/docs/shortcodes/ruby/)
* [Documentation layout](/docs/content/documentation/) with a page tree
* [Landing pages](/docs/content/home-and-landing/#landing-pages) and a choice of [home page template](/docs/content/home-and-landing/#home-template)
* [List styles](/docs/content/sections/) for section pages, and `layout: post` for [pages that look like posts](/docs/content/sections/#post-look)
* [Submenus](/docs/configuration/menus/#submenus) in the header
* [Icons of other libraries](/docs/shortcodes/icon/#other-libraries), with Lucide built in
* [Edit link](/docs/configuration/edit-link/) in posts
* Titles and language icons in [code blocks](/docs/content/code-blocks/)
* Search results that open at the matching section, and experimental [Hugo search](/docs/configuration/search/)
