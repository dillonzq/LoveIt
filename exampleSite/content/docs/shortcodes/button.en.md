---
weight: 403
title: "button"
description: "Insert a link styled as a primary or secondary button with an optional icon."
---

{{< version 1.0.0 >}}

`button` is a shortcode to insert a link that looks like a button.

The text of the button goes between the tags, as plain text without Markdown or HTML. Without a text, the button shows the value of **href**.

The `button` shortcode has the following named parameters:

* **href** *[required]* (**first** positional parameter)

    Destination of the link, as in the [`link` shortcode](/docs/shortcodes/link/).

* **type** *[optional]* (**second** positional parameter)

    Look of the button, `primary` or `secondary`. The default value is `primary`.

* **icon** *[optional]*

    [Font Awesome](https://fontawesome.com/icons) icon in front of the text, such as `fas fa-download` (named parameter only).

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

In lists of posts, the buttons in a summary show as plain links.
