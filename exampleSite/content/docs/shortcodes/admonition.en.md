---
weight: 402
title: "admonition"
description: "Insert callout banners in 13 styles, with an optional title and content that can be folded."
---

{{< version 0.4.0 changed >}}

The `admonition` shortcode inserts callout banners in **13** styles.

*Content supports Markdown and HTML.*

{{< admonition note >}}
A **note** banner
{{< /admonition >}}

{{< admonition abstract >}}
**Aliases**: `summary`, `tldr`

An **abstract** banner
{{< /admonition >}}

{{< admonition info >}}
An **info** banner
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
**Aliases**: `warn`, `attention`

A **warning** banner
{{< /admonition >}}

{{< admonition failure >}}
**Aliases**: `fail`, `missing`

A **failure** banner
{{< /admonition >}}

{{< admonition danger >}}
**Aliases**: `error`, `caution`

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

The `admonition` shortcode accepts these named parameters:

* **type** *[optional]* (**first** positional parameter)

    Banner type. Defaults to `note`. The types and aliases above are case-insensitive. Other types look like `note`, with their name as the title.

* **title** *[optional]* (**second** positional parameter)

    Banner title. Defaults to the translated name of the type. Of the aliases, only `important` and `caution` have names of their own.

* **open** *[optional]* (**third** positional parameter) {{< version 0.2.0 changed >}}

    Whether the banner is expanded by default. Defaults to `true`.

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
This is a tip
{{< /admonition >}}
