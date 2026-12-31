---
weight: 307
title: "Markdown"
description: "Write standard Markdown along with alerts, emoji, and Font Awesome icons."
---

Use standard Markdown with alerts, emoji, and Font Awesome icons.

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

### Font Awesome {#fontawesome}

LoveIt uses [Font Awesome](https://fontawesome.com/) icons. Insert them with the [`icon` shortcode](/docs/shortcodes/icon/), which also takes icons of [other libraries](/docs/shortcodes/icon/#other-libraries).

{{< version 0.4.4 changed >}} Icons render as inline SVG (including `<i class="fas fa-campground"></i>`), avoiding Font Awesome CSS and webfonts.
{{< version 1.0.0 changed >}} The stylesheet and webfonts load only with `fontawesomeCSS: true` in front matter, or `fontawesomeCSS = true` in `[params.page]` for the whole site. `"auto"` no longer applies.

Without them, icons that cannot be inlined do not show, and the build does not warn:

* **Modifiers**, such as `fa-spin` or `fa-2x`. Remove them, or use [your own class and styles](/docs/customization/styles/).
* **Other HTML attributes**, such as `style`, or elements other than `<i>`. Use the [`icon` shortcode](/docs/shortcodes/icon/) with a class of your own, such as `fas fa-star my-icon`, or set the attributes on an element around it.
* **Icons in the `raw` shortcode.** Use the `icon` shortcode inside it.
* **Icons that your own layouts, `head-end.html` or scripts add.** In layouts, use `{{ dict "Class" "fas fa-star" | partial "plugin/icon.html" }}`.

If one of them is in a summary, the home page or section that lists the page needs `fontawesomeCSS` too.
Before upgrading, look for modifiers with this command. Adjust the paths to your site. It also lists a few icons that need no change, such as `fa-rotate` and `fa-border-all`.

```bash
grep -rnsE 'fa-(2xs|xs|sm|lg|xl|2xl|[0-9]+x|spin|pulse|beat|bounce|buzz|fade|flip|float|jello|shake|swing|wag|rotate|stack|ul|li|border|inverse|pull|width)([^a-z]|$)' content layouts assets config hugo.toml
```

### Escape character {#escape-character}

Put a backslash before a character to keep Markdown from processing it:

```markdown
\:joy: and \*asterisks\*
```

Output:

\:joy: and \*asterisks\*

To show a shortcode, even in code, write `{{</*/* name */*/>}}`. Keep such examples outside shortcodes like `admonition` that render their body again.
