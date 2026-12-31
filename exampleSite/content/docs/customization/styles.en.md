---
weight: 501
title: "Styles"
description: "Customize theme colors, fonts, avatar size, and page width in assets/css/custom.css."
---

{{< version 1.0.0 changed >}}

Put custom styles in `assets/css/custom.css` under **your project root**. They load after the theme styles and need only Hugo.

Theme colors, fonts, and some sizes are CSS variables listed in `assets/css/_core/_variables.css`. Override only what you need, and place dark-theme colors under `[theme=dark]`:

```css
@import url("https://fonts.googleapis.com/css2?family=Fira+Mono:wght@400;700&display=swap");

:root {
  --code-font-family: "Fira Mono", "Source Code Pro", Menlo, Consolas, Monaco, monospace;
  --single-link-color: #a3425b;
}

[theme=dark] {
  --single-link-color: #ff9fb5;
}
```

{{< version 0.4.5 >}} These variables adapt to the active theme, so styles using them need no separate dark-theme rule:

```css
.my-note {
  color: var(--global-font-secondary-color);
  border: 1px solid var(--global-border-color);
}
```

{{< version 1.0.0 >}} `--content-line-height` sets the line height of page text. `--radius-small`, `--radius-medium`, and `--radius-large` set the round corners of inline code, blocks such as cards and code blocks, and floating panels. Set them to `0` for square corners.

A fixed color applies to both themes. Add a `[theme=dark]` rule to set a separate dark-theme color:

```css
.my-note {
  border-inline-start: 4px solid #c62f6c;

  [theme=dark] & {
    border-inline-start-color: #ff7aa8;
  }
}
```

* Check the contrast of custom colors. Derived colors like `--code-header-background-color` do not follow `--code-background-color`, so set both.
* In `auto` mode without JavaScript, the page follows the system, but `[theme=dark]` rules do not apply. Repeat the variables inside `@media screen and (prefers-color-scheme: dark) { body:not([theme]) { ... } }` to cover this case.
* Hugo flattens nested rules and adds vendor prefixes for older browsers.
* For files in `assets/`, `url()` takes a path relative to the CSS file, such as `url("../images/background.png")`. For `static/`, use a domain-root path like `url("/images/background.png")`, or `url("/blog/images/background.png")` for a site under `/blog/`.
* To replace part of the theme styles instead, copy its `.css` file to the same path in your site.

{{< admonition warning "Deprecated: _override.scss and _custom.scss" >}}
{{< version 1.0.0 deprecated >}} `assets/css/_override.scss` and `assets/css/_custom.scss` still work with [Dart Sass](https://gohugo.io/functions/css/sass/#dart-sass), with a warning, until 1.1.0 removes them.
See [Migrate from Sass to CSS](/docs/upgrade/from-0-4/#sass-to-css).
{{< /admonition >}}

## Home page avatar and post width {#avatar-and-width}

Place an image at `assets/avatar.jpg` in your site and set these options in `hugo.toml`.
Leave `gravatarEmail` empty because it takes precedence over the local image.

```toml
[params.home.profile]
  enable = true
  gravatarEmail = ""
  avatarURL = "avatar.jpg"
```

Then add these rules to **your site's** `assets/css/custom.css`.
The avatar defaults to `6rem` with the post list and `8rem` without it. This selector covers both layouts.

```css
.home .home-profile .home-avatar img {
  width: 7rem;
  height: 7rem;
  object-fit: cover;
  border-radius: 1rem;
}

.page.single:not(.landing) {
  --page-width: 70%;
  --page-max-width: 1200px;
}
```

Use `border-radius: 0` for square corners or `50%` for a circle.
{{< version 1.0.0 >}} `--page-width` and `--page-max-width` control page width. This example targets single pages only; set them on `:root` for all pages. Landing pages have their own width variables, so set them on `.page.landing`.
`--page-width` applies only to screens wider than 960px, where the table of contents sits beside the page. Smaller screens keep the theme's responsive widths.
