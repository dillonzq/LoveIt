---
weight: 403
title: "button"
description: "Insert a link styled as a primary or secondary button with an optional icon."
---

{{< version 1.0.0 >}}

The `button` shortcode inserts a link styled as a button.

Place button text between the tags as plain text (Markdown and HTML are not rendered). If empty, the button displays the **href** value.

The `button` shortcode accepts these named parameters:

* **href** *[required]* (**first** positional parameter)

    Link destination, using the same rules as the [`link` shortcode](/docs/shortcodes/link/).

* **type** *[optional]* (**second** positional parameter)

    Button style: `primary` or `secondary`. Defaults to `primary`.

* **icon** *[optional]*

    [Font Awesome](https://fontawesome.com/icons) icon shown before the text, such as `fas fa-download`, or an icon from [another library](/docs/shortcodes/icon/#other-libraries) (named parameter only).

Example `button` input:

```markdown
{{</* button "/posts/" */>}}All posts{{</* /button */>}}
{{</* button "https://github.com/dillonzq/LoveIt" secondary */>}}GitHub{{</* /button */>}}

{{</* button href="https://github.com/dillonzq/LoveIt/releases" icon="fas fa-download" */>}}Download{{</* /button */>}}
```

The rendered output looks like this:

{{< button "/posts/" >}}All posts{{< /button >}}
{{< button "https://github.com/dillonzq/LoveIt" secondary >}}GitHub{{< /button >}}

{{< button href="https://github.com/dillonzq/LoveIt/releases" icon="fas fa-download" >}}Download{{< /button >}}

In post lists, buttons inside summaries render as plain links.
