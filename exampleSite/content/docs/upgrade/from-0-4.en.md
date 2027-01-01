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
* **Check Font Awesome icons.** The stylesheet and webfonts no longer load by default. Icons with modifiers such as `fa-spin`, or added by your own layouts or scripts, disappear without a warning. [Find and change them](/docs/content/markdown/#fontawesome), or set `fontawesomeCSS = true` in `[params.page]`.
* **Check template overrides.** Compare every theme template copied to your `layouts/` with the new one. Outdated copies can fail the build or break pages, especially `baseof.html`, `single.html`, `posts/single.html`, `section.html`, `summary.html`, `home.json`, and those in `_partials/`.
* **Move custom styles to `assets/css/custom.css`.** `_override.scss` and `_custom.scss` work until 1.1.0 and require Dart Sass. Copies of other theme `.scss` files no longer apply. See [below](#sass-to-css).
* **Replace `mapbox` with [`map`](/docs/shortcodes/map/#mapbox).** The old shortcode and `[params.page.mapbox]` work until 1.1.0, with similar map styles. Without maps, remove `[params.page.mapbox]`.
* **Replace `simpleicons` in the icons of social links.** Use `class = "simple-icons:hugo"` instead of `simpleicons = "hugo"`. The old option works until 1.1.0. Icons that came from a CDN because the theme lacks them no longer show: save their SVG files in `assets/icons/simple-icons/`.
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
{{</* icon "fas fa-star" */>}}
```

To replace many icons, use an editor that supports regular expressions: find `:\( *([\w -]*\w-[\w -]*?) *\):` and replace it with `{{</* icon "$1" */>}}`. Check matches in code by hand.

[In headings](/docs/shortcodes/built-in/#headings), also set an ID, because the generated one changes. Use the old ID to keep existing links working. For example, `## :(fas fa-star): Title` becomes:

```markdown
## {{</* icon "fas fa-star" */>}} Title {#fas-fa-star-title}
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

Remove `ruby`, `fraction` and `fontawesome` from `[params.page]` and front matter. They have no effect. `fontawesomeCSS` is [another option](/docs/content/markdown/#fontawesome) and still works.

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
* **Code blocks.** `echarts` code blocks show charts. To keep them as code, set `echarts = false` in `[params.page.code.render]`.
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
