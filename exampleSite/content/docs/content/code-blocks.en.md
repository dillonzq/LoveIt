---
weight: 308
title: "Code Blocks"
description: "Configure code block line numbers, word wrapping, titles, icons, and the copy button."
---

{{< version 0.4.2 >}} Code block headers include two toggle buttons for line numbers and word wrapping. Highlighted buttons indicate enabled states.

Set initial states with `lineNos` and `wrap`.
Code block options override front matter (`code.lineNos` / `code.wrap`), which overrides `[params.page.code]` (`lineNos` / `wrap`) in [site configuration](/docs/configuration/reference/).
Both default to off.

````markdown
```bash {lineNos=true wrap=true}
echo "a long line that wraps instead of scrolling"
```
````

Output:

```bash {lineNos=true wrap=true}
echo "a long line that wraps instead of scrolling: the quick brown fox jumps over the lazy dog, the quick brown fox jumps over the lazy dog"
```

{{< version 1.0.0 >}} `title` (such as a filename) replaces the language label in the header. Keep it short; long titles truncate at the end.

````markdown
```toml {title="hugo.toml"}
theme = "LoveIt"
```
````

Output:

```toml {title="hugo.toml"}
theme = "LoveIt"
```

{{< version 1.0.0 >}} The header also shows a language icon (based on the language, not `title`). Hide it by setting `icon` to `false` under `[params.page.code]` or front matter `code`.

The [`highlight` shortcode](/docs/shortcodes/built-in/#highlight) accepts the same options in its options string (e.g. `"lineNos=true,wrap=true"`).
Omit quotes and commas in `title`, e.g. `"title=hugo.toml,lineNos=true"`.

## Missing copy button {#copy-code}

Expanded code blocks show a copy button by default; collapsed blocks hide it until you click the header.
Blocks exceeding `maxShownLines` (default 50) start collapsed, with all lines preserved.

Test both states in `hugo.toml`:

```toml
[params.page.code]
  copy = true
  maxShownLines = 2
```

Paste these blocks into a post (remove any `copy` or `maxShownLines` under front matter `code` first):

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

The first block starts open; the second starts collapsed. Expand the second, click copy, and verify all three lines paste.
If the button is still missing, report your LoveIt version, `hugo version` output, complete fenced block, and minimal config in [Discussions](https://github.com/dillonzq/LoveIt/discussions).
