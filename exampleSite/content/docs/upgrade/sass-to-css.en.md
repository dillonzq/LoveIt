---
weight: 603
title: "Migrate from Sass to CSS"
description: "Convert deprecated Sass style overrides (_override.scss and _custom.scss) to assets/css/custom.css."
---

{{< version 1.0.0 >}}

The theme styles are CSS since LoveIt 1.0.0. `assets/css/_override.scss`, `assets/css/_custom.scss` and a copy of `assets/css/_variables.scss` in your site still work, but they need Dart Sass and stop working in 1.1.0.

**The quick way.** The theme already compiles these files to CSS:

1. Build your site with LoveIt 1.0.X and Dart Sass by running `hugo -e production`.
2. Copy `public/css/style.sass.min.css` to `assets/css/custom.css`, before anything already in that file. With `params.fingerprint`, the name also has a hash. It holds the CSS variables that your Sass variables change, with the shades derived from them, and then your styles.
3. Move all `@import` rules to the top of `custom.css`, as browsers ignore them after other rules. Move the files of relative `url()` paths from `static/` to `assets/`, such as `static/images/` to `assets/images/`.
4. Delete `_override.scss`, `_custom.scss` and `_variables.scss`, and Dart Sass if no [`style` shortcode](/docs/shortcodes/style-script-raw/#style) has Sass syntax.

**By hand.** Write the styles of `_custom.scss` as CSS, which supports nested rules too. Replace the mixins of the theme with the properties they set, without vendor prefixes, and the Sass variables with CSS variables of the same name:
`$single-link-color` becomes `--single-link-color` on `:root`, and `$single-link-color-dark` the same variable on `[theme=dark]`. These are different:

| Sass variable | CSS variables |
|:--------------|:--------------|
| `$global-background-color` | Also set `--admonition-<type>-title-color`, in both themes, if the titles of the admonitions are hard to read |
| `$code-background-color` | Also set `--code-header-background-color`, `--code-header-open-background-color`, `--code-hl-background-color`, `--toc-title-background-color`, `--toc-title-open-background-color`, `--search-active-background-color` and `--gist-meta-background-color` |
| `$table-thead-color` | Also set `--table-border-color` |
| `$blockquote-color` | Also set `--blockquote-background-color` |
| `$selection-color-dark` | Also set `--footnote-target-background-color` on `[theme=dark]` |
| `$scrollbar-color-dark`, `$scrollbar-hover-color-dark` | `--scrollbar-color` and `--scrollbar-hover-color` on `:root:has(> body[theme=dark])` |
| `$code-highlight-color-map` | `--code-highlight-*`, such as `--code-highlight-k` for all keywords |
| `$admonition-color-list` | `--admonition-<type>-color`, `--admonition-<type>-background-color`, `--admonition-<type>-title-background-color` and `--admonition-<type>-title-color`, the last one on `[theme=dark]` too |
| Colors of the background, text, links and borders, with Waline | Also set the `--waline-*` variables on `#waline` and `[theme=dark] #waline` |
| `$pagination-link-color` | None, as it had no effect |

The same goes for their `-dark` variables, on `[theme=dark]`. Copies of other `.scss` files of the theme no longer have an effect, and the build warns about them.
