---
weight: 501
title: "Styles"
description: "Customize theme colors, fonts, avatar size, and page width in assets/css/custom.css."
---

{{< version 1.0.0 changed >}}

Put your styles in `assets/css/custom.css` of **your project root directory**. They follow the styles of the theme and need no other tool than Hugo.

The colors, fonts and some sizes of the theme are CSS variables, which `assets/css/_core/_variables.css` of the theme lists. Set the ones to change, with the colors of the dark theme in `[theme=dark]`:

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

{{< version 0.4.5 >}} These variables change with the theme, so your own styles need no separate rule for the dark theme when they use them:

```css
.my-note {
  color: var(--global-font-secondary-color);
  border: 1px solid var(--global-border-color);
}
```

A fixed color applies to both themes. Add a `[theme=dark]` rule to give the dark theme another one:

```css
.my-note {
  border-inline-start: 4px solid #c62f6c;

  [theme=dark] & {
    border-inline-start-color: #ff7aa8;
  }
}
```

* Check the contrast of the colors you set. Shades such as `--code-header-background-color` do not follow `--code-background-color`: set both.
* In the `auto` mode without JavaScript, the page follows the system but `[theme=dark]` rules do not apply. To cover it, repeat the variables in `@media screen and (prefers-color-scheme: dark) { body:not([theme]) { ... } }`.
* Hugo turns nested rules into flat ones and adds vendor prefixes, so older browsers understand your styles too.
* `url()` takes a path relative to the file for images and fonts in `assets/`, such as `url("../images/background.png")`. For those in `static/`, it takes the path from the root of the domain, such as `url("/images/background.png")`, or `url("/blog/images/background.png")` for a site in `/blog/`.
* To replace a part of the theme styles instead, copy its `.css` file to the same path in your site.

{{< admonition warning "Deprecated: _override.scss and _custom.scss" >}}
{{< version 1.0.0 deprecated >}} `assets/css/_override.scss` and `assets/css/_custom.scss` still work, with [Dart Sass](https://gohugo.io/functions/css/sass/#dart-sass) and a warning, until 1.1.0 removes them.
See [Migrate from Sass to CSS](/docs/upgrade/sass-to-css/).
{{< /admonition >}}

## Home page avatar and post width {#avatar-and-width}

Put a photo at `assets/avatar.jpg` in your site and set these options in `hugo.toml`.
Leave `gravatarEmail` empty because it takes precedence over the local photo.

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
{{< version 1.0.0 >}} `--page-width` and `--page-max-width` set the width of the pages. Here only posts and other single pages get the new width; set the variables on `:root` for all pages. Landing pages have widths of their own: set them on `.page.landing`.
`--page-width` applies to screens wider than 960px, where the table of contents needs the room beside the page. Smaller screens keep the responsive widths of the theme.
