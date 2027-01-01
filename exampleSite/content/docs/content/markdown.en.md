---
weight: 307
title: "Markdown"
description: "Write standard Markdown along with alerts, emoji, and icons."
---

Use standard Markdown with alerts, emoji, and icons.

## Basic Markdown Syntax {#basic-markdown-syntax}

See the post [Markdown: Written for People, Read by AI](/markdown-for-people-and-ai/) for the common syntax.

## Extended Markdown Syntax {#extended-markdown-syntax}

LoveIt also supports the content below. For anything else, such as [ruby annotations](/docs/shortcodes/ruby/), use [shortcodes](/docs/shortcodes/).

{{< version 1.0.0 deleted >}} LoveIt's own syntax for ruby annotations, icons, fractions and escapes no longer works. See [Replace the Removed Markdown Syntax](/docs/upgrade/from-0-4/#markdown-syntax).

### Alerts {#alerts}

{{< version 0.4.0 >}}

Blockquotes starting with an alert tag render like the [`admonition` shortcode](/docs/shortcodes/admonition/) and accept the same types.

```markdown
> [!NOTE]
> An alert with the default title.

> [!TIP] A custom title
> An alert with a custom title.

> [!WARNING]- Collapsed by default
> Add `-` after the type to collapse the alert, or `+` to keep it open.
```

Output:

> [!NOTE]
> An alert with the default title.

> [!TIP] A custom title
> An alert with a custom title.

> [!WARNING]- Collapsed by default
> Add `-` after the type to collapse the alert, or `+` to keep it open.

### Emoji Support {#emoji}

Enable emoji codes in the [site configuration](/docs/configuration/reference/):

```toml
enableEmoji = true
```

A code starts and ends with a colon:

```markdown
Gone camping! :tent: Be back soon.

That is so funny! :joy:
```

Output:

Gone camping! :tent: Be back soon.

That is so funny! :joy:

See [Hugo's emoji list](https://gohugo.io/quick-reference/emojis/) for all codes. Emoji characters typed directly, such as ⛺, work without this setting.

### Icons {#icons}

Insert icons of [Lucide](https://lucide.dev/icons/), [Simple Icons](https://simpleicons.org/) or [another library](/docs/shortcodes/icon/#other-libraries) with the [`icon` shortcode](/docs/shortcodes/icon/):

```markdown
Gone camping! {{</* icon "lucide:tent" */>}} Be back soon.
```

Output:

Gone camping! {{< icon "lucide:tent" >}} Be back soon.

### Escape character {#escape-character}

Put a backslash before a character to keep Markdown from processing it:

```markdown
\:joy: and \*asterisks\*
```

Output:

\:joy: and \*asterisks\*

To show a shortcode, even in code, write `{{</*/* name */*/>}}`. Keep such examples outside shortcodes like `admonition` that render their body again.
