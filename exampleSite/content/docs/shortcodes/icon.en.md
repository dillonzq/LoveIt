---
weight: 414
title: "icon"
description: "Insert inline icons from Lucide, Simple Icons or another library that match the size and color of the surrounding text."
---

{{< version 1.0.0 >}}

The `icon` shortcode inserts an inline icon matching the size and color of surrounding text.

The `icon` shortcode accepts these named parameters:

* **name** *[required]* (**first** positional parameter)

    `library:name`, such as `lucide:star`. You may append classes of your own, such as `lucide:star my-icon`. See [Icon Libraries](#other-libraries).

    [Font Awesome](https://fontawesome.com/search?ic=free) classes, such as `fas fa-star`, work too.

    The build warns on unknown names. Classes from other icon fonts you load yourself (such as `bi bi-star`) work, but cannot be validated at build time.

* **label** *[optional]*

    What the icon means, for screen readers and Markdown output (named parameter only). Set it when the surrounding text does not say so. Without it, both skip the icon.

Example `icon` input:

```markdown
Gone camping! {{</* icon "lucide:tent" */>}} Be back soon.

| Feature | Supported |
| ------- | --------- |
| Search  | {{</* icon name="lucide:check" label="Yes" */>}} |
```

The rendered output looks like this:

Gone camping! {{< icon "lucide:tent" >}} Be back soon.

| Feature | Supported |
| ------- | --------- |
| Search  | {{< icon name="lucide:check" label="Yes" >}} |

Icons render as inline SVG and are excluded from the table of contents. Icons using [Font Awesome modifiers](https://docs.fontawesome.com/web/style/basics) (such as `fa-spin` or `fa-2x`) show only with [`fontawesomeCSS: true`](/docs/content/markdown/#fontawesome).

## Icon Libraries {#other-libraries}

Two libraries come with the theme and need no files:

* [Lucide](https://lucide.dev/icons/), such as `lucide:house`. The theme uses it for its own icons.
* [Simple Icons](https://simpleicons.org/) for brands, such as `simple-icons:gitea`.

For any other library, save its SVG files in `assets/icons/<library>/` on your site. For example, `assets/icons/bootstrap/house.svg` becomes the icon `bootstrap:house`.

To replace an icon of the theme, save yours under the same name, such as `assets/icons/lucide/search.svg`. It then shows wherever that icon is used. The icons of LinkedIn, CodePen, Malt and Plume are in another folder: replace them with files such as `assets/svg/icons/linkedin.svg`.

Use the name wherever you set an icon, for example in `{{</* icon "lucide:house" */>}}` (with quotes) or in [menu entries](/docs/configuration/menus/#icons). HTML such as `<i class="lucide:house"></i>` works too, but the build does not warn about unknown names there.

Restart `hugo server` after adding a file that was missing.

To use a whole library without copying files, import it as a [Hugo Module](https://gohugo.io/hugo-modules/use-modules/). For [Bootstrap Icons](https://icons.getbootstrap.com/), add this to `hugo.toml`:

```toml
[module]
  [[module.imports]]
    path = "github.com/twbs/icons"
    ignoreConfig = true
    [[module.imports.mounts]]
      source = "icons"
      target = "assets/icons/bootstrap"
      files = ["*.svg"]
```

Then get a [release](https://github.com/twbs/icons/releases) by its number:

```bash
hugo mod get github.com/twbs/icons@v1.13.1
```

An SVG of your own needs a `viewBox`, and `currentColor` to match the text color. Files with gradients or `<style>` are shown as images: they keep their own colors and are left out of RSS feeds.
