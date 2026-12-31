---
weight: 413
title: "link"
description: "Insert links with extra attributes or to local resources, including inside code blocks."
---

{{< version 0.2.0 >}}

The `link` shortcode is an alternative to [Markdown link syntax](/markdown-for-people-and-ai/#links) that adds extra HTML attributes and works inside code blocks.

{{< admonition tip >}}
{{< version 0.2.10 >}} [Local resource references](/docs/content/organization/) are fully supported.
{{< /admonition >}}

The `link` shortcode accepts these named parameters:

* **href** *[required]* (**first** positional parameter)

    Link destination.

* **content** *[optional]* (**second** positional parameter)

    Link text. With positional parameters, defaults to **href**. With named parameters, there is **no default**: omitting `content` renders an empty `a` tag, so always pass `content=` explicitly.

    *Supports Markdown and HTML.*

* **title** *[optional]* (**third** positional parameter)

    `title` attribute on the HTML `a` tag, shown as a tooltip on hover.

* **class** *[optional]*

    `class` attribute on the HTML `a` tag.

* **rel** *[optional]*

    Additional `rel` attributes on the HTML `a` tag.

Example `link` input:

```markdown
{{</* link "https://assemble.io" */>}}
Or
{{</* link href="https://assemble.io" content="https://assemble.io" */>}}

{{</* link "mailto:contact@revolunet.com" */>}}
Or
{{</* link href="mailto:contact@revolunet.com" content="mailto:contact@revolunet.com" */>}}

{{</* link "https://assemble.io" Assemble */>}}
Or
{{</* link href="https://assemble.io" content=Assemble */>}}
```

The rendered output looks like this:

* {{< link "https://assemble.io" >}}
* {{< link "mailto:contact@revolunet.com" >}}
* {{< link "https://assemble.io" Assemble >}}

Example `link` input with a title:

```markdown
{{</* link "https://github.com/upstage/" Upstage "Visit Upstage!" */>}}
Or
{{</* link href="https://github.com/upstage/" content=Upstage title="Visit Upstage!" */>}}
```

The rendered output looks like this (hover over the link to see the tooltip):

{{< link "https://github.com/upstage/" Upstage "Visit Upstage!" >}}
