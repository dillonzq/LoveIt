---
weight: 307
title: "Markdown"
description: "Write standard Markdown along with LoveIt's extended syntax for alerts, emoji, ruby, fractions, icons, and escapes."
---

Use standard Markdown plus LoveIt's extended syntax for blockquote alerts, emoji, ruby annotations, fractions, Font Awesome icons, and escape characters.

## Basic Markdown Syntax {#basic-markdown-syntax}

This part is shown in the [basic markdown syntax page](/basic-markdown-syntax/).

## Extended Markdown Syntax {#extended-markdown-syntax}

**LoveIt** theme has some extended syntax elements for you to write content.

### Alerts {#alerts}

{{< version 0.4.0 >}}

A blockquote that starts with an alert type is rendered in the same style as the [`admonition` shortcode](/docs/shortcodes/admonition/),
and accepts the same types.

```markdown
> [!NOTE]
> An alert with the default title.

> [!TIP] A custom title
> An alert with a custom title.

> [!WARNING]- Collapsed by default
> Add `-` after the type to collapse the alert, or `+` to keep it open.
```

The rendered output looks like this:

> [!NOTE]
> An alert with the default title.

> [!TIP] A custom title
> An alert with a custom title.

> [!WARNING]- Collapsed by default
> Add `-` after the type to collapse the alert, or `+` to keep it open.

### Emoji Support {#emoji}

This part is shown in the [emoji support page](/emoji-support/).

### Ruby Annotation {#ruby}

An extended Markdown syntax for **ruby annotation** is supported in **LoveIt** theme:

```markdown
[Hugo]^(An open-source static site generator)
```

The rendered output looks like this:

[Hugo]^(An open-source static site generator)

### Fraction {#fraction}

{{< version 0.2.0 >}}

An extended Markdown syntax for **fraction** is supported in **LoveIt** theme:

```markdown
[Light]/[Dark]

[99]/[100]
```

The rendered output looks like this:

[Light]/[Dark]

[99]/[100]

### Font Awesome {#fontawesome}

**LoveIt** theme uses [Font Awesome](https://fontawesome.com/) as the icon library.
You can easily use these icons in your pages, with the syntax below or the [`icon` shortcode](/docs/shortcodes/icon/).

Get the `class` of icons you wanted from the [Font Awesome website](https://fontawesome.com/icons?d=gallery).

```markdown
Gone camping! :(fas fa-campground): Be back soon.

That is so funny! :(far fa-grin-tears):
```

The rendered output looks like this:

Gone camping! :(fas fa-campground): Be back soon.

That is so funny! :(far fa-grin-tears):

{{< version 0.4.4 changed >}} Icons are inline SVG, also those written as `<i class="fas fa-campground"></i>`,
so the page does not load the Font Awesome stylesheet and webfonts.
It still loads them for icons that cannot be inlined: icons with
[Font Awesome modifiers](https://docs.fontawesome.com/web/style/basics) such as `fa-spin` or `fa-2x`,
with other HTML attributes such as `style`, and in the `raw` and `typeit` shortcodes.
Set `fontawesomeCSS: true` in the front matter if your own scripts add icons to the page.

### Escape character {#escape-character}

In some special cases (when writing this theme documentation :(far fa-grin-squint-tears):),
your content will conflict with basic or extended Markdown syntax, and it is inevitable.

The escape character syntax can help you build the content you wanted:

```markdown
{?X} -> X
```

For example, two `:` will enable emoji syntax, which is not the behavior you want. The escape character syntax is like this:

```markdown
{?:}joy:
```

The rendered output looks like this:

**{?:}joy{?:}** instead of **:joy:**

{{< admonition tip >}}
This is related to **[an issue for Hugo](https://github.com/gohugoio/hugo/issues/4978)**, which has not been resolved.
{{< /admonition >}}

{{< admonition note >}}
The escape syntax, ruby annotation, fraction, and Font Awesome extended syntaxes do not run inside code blocks, inline code, HTML attributes, `<script>`, `<style>`, `<svg>`, or math markup.
{{< version 1.0.0 changed >}} The escape syntax `{?X}` no longer applies in code: write the characters as they are. In ordinary Markdown code blocks, use Hugo's native `{{</*/* name */*/>}}` comment syntax to show shortcodes (place such examples outside shortcodes that render their body again, such as `admonition`, which would run them).
{{< /admonition >}}

Another example is:

```markdown
[link{?]}(#escape-character)
```

The rendered output looks like this:

**[link{?]}(#escape-character)** instead of **[link](#escape-character)**.
