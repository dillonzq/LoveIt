---
weight: 414
title: "icon"
description: "Insert inline Font Awesome icons matching the size and color of surrounding text."
---

{{< version 1.0.0 >}}

The `icon` shortcode inserts an inline icon matching the size and color of surrounding text.

The `icon` shortcode accepts these named parameters:

* **name** *[required]* (**first** positional parameter)

    [Font Awesome](https://fontawesome.com/search?ic=free) icon classes, such as `fas fa-star`. You may append custom classes, such as `fas fa-star my-icon`.

    The build warns on unknown Font Awesome names. Classes from other icon fonts you load yourself (such as `bi bi-star`) work, but cannot be validated at build time.

* **label** *[optional]*

    Accessible label for screen readers and Markdown output when surrounding text does not convey the icon's meaning (named parameter only). Omitting it hides the icon from both.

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
