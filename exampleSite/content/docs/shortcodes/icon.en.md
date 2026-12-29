---
weight: 414
title: "icon"
description: "Insert inline Font Awesome icons matching the size and color of surrounding text."
---

{{< version 1.0.0 >}}

`icon` is a shortcode to insert an icon in the text, with the size and color of the text around it.

The `icon` shortcode has the following named parameters:

* **name** *[required]* (**first** positional parameter)

    Classes of a [Font Awesome](https://fontawesome.com/search?ic=free) icon, such as `fas fa-star`. You can add classes of your own, such as `fas fa-star my-icon`.

    The build warns about names without an icon. It cannot check the classes of other icon fonts that your site loads itself, such as `bi bi-star`.

* **label** *[optional]*

    What the icon means, for screen readers and the Markdown version of the page, where nothing else in the text says it (named parameter only). Without it, both skip the icon.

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

Icons are inline SVG, which the table of contents leaves out. Only those with [Font Awesome modifiers](https://docs.fontawesome.com/web/style/basics), such as `fa-spin` or `fa-2x`, load its stylesheet and webfonts.
