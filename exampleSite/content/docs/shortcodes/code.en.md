---
weight: 412
title: "code"
description: "Display a site file or selected line range as a highlighted code block."
---

{{< version 1.0.0 >}}

The `code` shortcode embeds a site file (or a slice of its lines) as a [code block](/docs/content/code-blocks/), keeping documentation in sync with source files.

The `code` shortcode accepts these named parameters:

* **file** *[required]*

    Path in the [page bundle](/docs/content/organization/), falling back to `assets/`. Place HTML and Markdown files in `assets/`. Note that files in a page bundle are published with your site, including lines you do not display.

* **lines** *[optional]*

    Lines to display, such as `5` or `10-20`. Defaults to the entire file. Recheck line ranges after editing the file; showing a small file in full avoids range drift.

* **lang** *[optional]*

    Syntax highlighting language. Defaults to the file extension, or the filename when extensionless (such as `Dockerfile`). For files like `CMakeLists.txt`, set `lang="cmake"`.

* **title** *[optional]*

    Header title. Defaults to the filename; set `title=""` to display the language instead.

* **lineNos**, **wrap** *[optional]*

    Toggle line numbers and line wrapping, matching standard code blocks.

* **lineNoStart** *[optional]*

    Starting line number. Defaults to the first displayed line's number in the file.

* **hl_lines** *[optional]*

    Lines to highlight (such as `"2 5-7"`), counted from the first displayed line.

The build fails if the file or line range does not exist, or if an unknown parameter name is used.

Example `code` input:

```markdown
{{</* code file="examples/hello.go" */>}}

{{</* code file="examples/hello.go" lines="5-7" lineNos=true hl_lines="2" title="greet" */>}}
```

The rendered output looks like this:

{{< code file="examples/hello.go" >}}

{{< code file="examples/hello.go" lines="5-7" lineNos=true hl_lines="2" title="greet" >}}

To embed files outside your site directory (such as a sibling `examples/` folder in the same repository), mount it in `hugo.toml`. Keep the first mount to preserve your own `assets/`:

```toml {title="hugo.toml"}
[module]
  [[module.mounts]]
    source = "assets"
    target = "assets"
  [[module.mounts]]
    source = "../examples"
    target = "assets/examples"
```
