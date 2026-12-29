---
weight: 402
title: "admonition"
description: "Insert callout banners in 13 types with optional titles and collapsible state."
---

{{< version 0.4.0 changed >}}

The `admonition` shortcode supports **13** types of admonition banners to help you put notice in your page.

*Markdown or HTML format in the content is supported.*

{{< admonition note >}}
A **note** banner
{{< /admonition >}}

{{< admonition abstract >}}
**Aliases**: `summary`, `tldr`

An **abstract** banner
{{< /admonition >}}

{{< admonition info >}}
A **info** banner
{{< /admonition >}}

{{< admonition todo >}}
{{< version 0.4.0 >}}

A **todo** banner
{{< /admonition >}}

{{< admonition tip >}}
**Aliases**: `hint`, `important`

A **tip** banner
{{< /admonition >}}

{{< admonition success >}}
**Aliases**: `check`, `done`

A **success** banner
{{< /admonition >}}

{{< admonition question >}}
**Aliases**: `help`, `faq`

A **question** banner
{{< /admonition >}}

{{< admonition warning >}}
**Aliases**: `warn`, `caution`, `attention`

A **warning** banner
{{< /admonition >}}

{{< admonition failure >}}
**Aliases**: `fail`, `missing`

A **failure** banner
{{< /admonition >}}

{{< admonition danger >}}
**Aliases**: `error`

A **danger** banner
{{< /admonition >}}

{{< admonition bug >}}
A **bug** banner
{{< /admonition >}}

{{< admonition example >}}
An **example** banner
{{< /admonition >}}

{{< admonition quote >}}
**Aliases**: `cite`

A **quote** banner
{{< /admonition >}}

The `admonition` shortcode has the following named parameters:

* **type** *[optional]* (**first** positional parameter)

    Type of the `admonition` banner, default value is `note`.

* **title** *[optional]* (**second** positional parameter)

    Title of the `admonition` banner, default value is the value of **type** parameter.

* **open** *[optional]* (**third** positional parameter) {{< version 0.2.0 changed >}}

    Whether the content will be expandable by default, default value is `true`.

Example `admonition` input:

```markdown
{{</* admonition type=tip title="This is a tip" open=false */>}}
This is a tip
{{</* /admonition */>}}
Or
{{</* admonition tip "This is a tip" false */>}}
This is a tip
{{</* /admonition */>}}
```

The rendered output looks like this:

{{< admonition tip "This is a tip" false >}}
A **tip** banner
{{< /admonition >}}
