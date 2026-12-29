---
weight: 603
title: "Migrate from Sass to CSS"
description: "Convert deprecated Sass style overrides (_override.scss and _custom.scss) to assets/css/custom.css."
---

{{< version 1.0.0 >}}

Theme styles use CSS since LoveIt 1.0.0. `assets/css/_override.scss`, `assets/css/_custom.scss`, and a site copy of `assets/css/_variables.scss` still work, but they require Dart Sass and will stop working in 1.1.0.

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
