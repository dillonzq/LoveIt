---
weight: 308
title: "Code Blocks"
description: "Configure code block line numbers, word wrapping, titles, icons, and the copy button."
---

{{< version 0.4.2 >}} The header of a code block has two buttons that let readers show or hide the line numbers and wrap or unwrap long lines.
A highlighted button means the feature is on.

The `lineNos` and `wrap` options set the state of a code block when the page loads.
A code block option overrides the front matter of the page (`code.lineNos` / `code.wrap`),
which overrides `lineNos` / `wrap` under `[params.page.code]` in your [site configuration](/docs/configuration/reference/).
By default, line numbers are hidden and long lines are not wrapped.

````markdown
```bash {lineNos=true wrap=true}
echo "a long line that wraps instead of scrolling"
```
````

The rendered output looks like this:

```bash {lineNos=true wrap=true}
echo "a long line that wraps instead of scrolling: the quick brown fox jumps over the lazy dog, the quick brown fox jumps over the lazy dog"
```

{{< version 1.0.0 >}} The `title` option, such as a file name, replaces the language in the header. Keep it short: a long one is cut off at the end.

````markdown
```toml {title="hugo.toml"}
theme = "LoveIt"
```
````

The rendered output looks like this:

```toml {title="hugo.toml"}
theme = "LoveIt"
```

{{< version 1.0.0 >}} The header also shows an icon, chosen from the language and not from the title. To hide it, set `icon` to `false` under `[params.page.code]`, or under `code` in the front matter of the page.

The [`highlight` shortcode](/docs/shortcodes/built-in/#highlight) takes the same options in its options string, such as `"lineNos=true,wrap=true"`.
In that string, write the `title` without quotes or commas, such as `"title=hugo.toml,lineNos=true"`.

## Missing copy button {#copy-code}

By default, an expanded code block shows a copy button. A collapsed block shows none: select its header to expand it.
When a block exceeds `maxShownLines` (50 by default), it starts collapsed. All lines are still available.

To try both states, set these options in your site's `hugo.toml`:

```toml
[params.page.code]
  copy = true
  maxShownLines = 2
```

Paste both blocks below into a post. Remove any `copy` and `maxShownLines` entries under `code` in the post's front matter first, as they override the site settings.

````markdown
```bash
echo one
```

```bash
echo one
echo two
echo three
```
````

The first block starts open and the second starts closed. Expand the second, copy it and paste all three lines.
If the button is still missing, include the LoveIt version, `hugo version` output, the complete fenced block and the smallest configuration that reproduces it in [Discussions](https://github.com/dillonzq/LoveIt/discussions).
