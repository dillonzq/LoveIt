---
weight: 307
title: "Markdown"
description: "Write standard Markdown along with LoveIt's extended syntax for alerts, emoji, ruby, fractions, icons, and escapes."
---

Use standard Markdown plus LoveIt's extended syntax for alerts, emoji, ruby annotations, fractions, Font Awesome icons, and escapes.

## Basic Markdown Syntax {#basic-markdown-syntax}

See the [basic markdown syntax page](/basic-markdown-syntax/).

## Extended Markdown Syntax {#extended-markdown-syntax}

LoveIt adds extended syntax for rich content.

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

See the [emoji support page](/emoji-support/).

### Ruby Annotation {#ruby}

Write **ruby annotations** like this:

```markdown
[Hugo]^(An open-source static site generator)
```

Output:

[Hugo]^(An open-source static site generator)

### Fraction {#fraction}

{{< version 0.2.0 >}}

Write **fractions** like this:

```markdown
[Light]/[Dark]

[99]/[100]
```

Output:

[Light]/[Dark]

[99]/[100]

### Font Awesome {#fontawesome}

LoveIt uses [Font Awesome](https://fontawesome.com/) icons.
Insert them with the syntax below or the [`icon` shortcode](/docs/shortcodes/icon/), which also takes icons of [other libraries](/docs/shortcodes/icon/#other-libraries).

Find icon `class` names on the [Font Awesome website](https://fontawesome.com/icons?d=gallery).

```markdown
Gone camping! :(fas fa-campground): Be back soon.

That is so funny! :(far fa-grin-tears):
```

Output:

Gone camping! :(fas fa-campground): Be back soon.

That is so funny! :(far fa-grin-tears):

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

When content conflicts with Markdown or extended syntax, escape characters with `{?X}`:

```markdown
{?X} -> X
```

For example, prevent two `:` characters from triggering an emoji:

```markdown
{?:}joy:
```

Output:

**{?:}joy{?:}** instead of **:joy:**

{{< admonition tip >}}
Workaround for unresolved **[Hugo issue #4978](https://github.com/gohugoio/hugo/issues/4978)**.
{{< /admonition >}}

{{< admonition note >}}
Escape, ruby, fraction, and Font Awesome syntaxes do not run inside code blocks, inline code, HTML attributes, `<script>`, `<style>`, `<svg>`, or math.
{{< version 1.0.0 changed >}} `{?X}` no longer runs in code—write characters literally. In regular Markdown code blocks, show shortcodes with Hugo's native `{{</*/* name */*/>}}` comment syntax (keep such examples outside shortcodes like `admonition` that re-render their body).
{{< /admonition >}}

Another example:

```markdown
[link{?]}(#escape-character)
```

Output:

**[link{?]}(#escape-character)** instead of **[link](#escape-character)**.
