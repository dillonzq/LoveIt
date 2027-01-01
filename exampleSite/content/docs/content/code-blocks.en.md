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

## Long code blocks {#long-code}

{{< version 1.0.0 changed >}} Code blocks scroll when they are taller than `maxShownLines` lines (default 20), including wrapped ones. The copy button still copies all the code.
Set it in `hugo.toml`:

```toml
[params.page.code]
  maxShownLines = 30
```

With `0`, every code block starts collapsed. With `-1`, code blocks show all their lines.

`code.maxShownLines` in front matter overrides the site setting. Posts created with the theme's archetype have it: remove it there to use the site setting.

## Missing copy button {#copy-code}

Code blocks show a copy button by default, except while they are collapsed: click the header to expand them.
If an expanded block has no button, check that `copy` is not `false` in `[params.page.code]` or front matter `code`.
If the button is still missing, report your LoveIt version, `hugo version` output, complete fenced block, and minimal config in [Discussions](https://github.com/dillonzq/LoveIt/discussions).
