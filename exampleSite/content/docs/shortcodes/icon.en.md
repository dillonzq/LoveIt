---
weight: 414
title: "icon"
description: "Insert inline icons from Font Awesome or another library that match the size and color of the surrounding text."
---

{{< version 1.0.0 >}}

The `icon` shortcode inserts an inline icon matching the size and color of surrounding text.

The `icon` shortcode accepts these named parameters:

* **name** *[required]* (**first** positional parameter)

    [Font Awesome](https://fontawesome.com/search?ic=free) icon classes, such as `fas fa-star`. You may append custom classes, such as `fas fa-star my-icon`.

    For other icons, use `library:name`, such as `lucide:house`. See [Other Icon Libraries](#other-libraries).

    The build warns on unknown names. Classes from other icon fonts you load yourself (such as `bi bi-star`) work, but cannot be validated at build time.

* **label** *[optional]*

    What the icon means, for screen readers and Markdown output (named parameter only). Set it when the surrounding text does not say so. Without it, both skip the icon.

Example `icon` input:

```markdown
Gone camping! {{</* icon "fas fa-campground" */>}} Be back soon.

| Feature | Supported |
| ------- | --------- |
| Search  | {{</* icon name="fas fa-check" label="Yes" */>}} |
```

The rendered output looks like this:

Gone camping! {{< icon "fas fa-campground" >}} Be back soon.

| Feature | Supported |
| ------- | --------- |
| Search  | {{< icon name="fas fa-check" label="Yes" >}} |

Icons render as inline SVG and are excluded from the table of contents. Icons using [Font Awesome modifiers](https://docs.fontawesome.com/web/style/basics) (such as `fa-spin` or `fa-2x`) show only with [`fontawesomeCSS: true`](/docs/content/markdown/#fontawesome).

## Other Icon Libraries {#other-libraries}

Save an SVG file from any library, such as [Lucide](https://lucide.dev/icons/), in `assets/icons/<library>/` on your site. For example, `assets/icons/lucide/house.svg` becomes the icon `lucide:house`.
[Simple Icons](https://simpleicons.org/) come with the theme, so icons such as `simple-icons:gitea` need no files.

Use the name wherever you set an icon, for example in `{{</* icon "lucide:house" */>}}` (with quotes) or in [menu entries](/docs/configuration/menus/#icons). HTML such as `<i class="lucide:house"></i>` works too, but the build does not warn about unknown names there.

Restart `hugo server` after adding a file that was missing.

To use a whole library without copying files, import it as a [Hugo Module](https://gohugo.io/hugo-modules/use-modules/). For Lucide, add this to `hugo.toml`:

```toml
[module]
  [[module.imports]]
    path = "github.com/lucide-icons/lucide"
    ignoreConfig = true
    [[module.imports.mounts]]
      source = "icons"
      target = "assets/icons/lucide"
      files = ["*.svg"]
```

Then get a [release](https://github.com/lucide-icons/lucide/releases) by its number, not with `@latest`:

```bash
hugo mod get github.com/lucide-icons/lucide@1.96.0
```

An SVG of your own needs a `viewBox`, and `currentColor` to match the text color. Files with gradients or `<style>` are shown as images: they keep their own colors and are left out of RSS feeds.
