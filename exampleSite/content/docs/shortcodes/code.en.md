---
weight: 412
title: "code"
description: "Display a site file or selected line range as a highlighted code block."
---

{{< version 1.0.0 >}}

The `code` shortcode shows a file of your site, or some of its lines, as a [code block](/docs/content/code-blocks/). The code in your documentation then stays the same as the file.

The `code` shortcode has the following named parameters:

* **file** *[required]*

    Path of the file in the [page bundle](/docs/content/organization/), or in `assets/` if not found there. Use `assets/` for HTML and Markdown files. Files in a page bundle are published with your site, including the lines that you do not show.

* **lines** *[optional]*

    The lines to show, such as `5` or `10-20`, by default the whole file. When you add lines to the file, check that the range still fits. A small file shown as a whole needs no such check.

* **lang** *[optional]*

    Language of the code. By default, it comes from the file extension, or from the file name without one, such as `Dockerfile`. For `CMakeLists.txt`, set `lang="cmake"`.

* **title** *[optional]*

    Title in the header, by default the file name. With `title=""`, the header shows the language.

* **lineNos**, **wrap** *[optional]*

    Whether to show the line numbers and to wrap long lines, as in other code blocks.

* **lineNoStart** *[optional]*

    Number of the first line, by default its number in the file.

* **hl_lines** *[optional]*

    The lines to highlight, such as `"2 5-7"`, counted from the first line that is shown.

The build fails if the file or the lines do not exist, or if the name of a parameter is wrong.

Example `code` input:

```markdown
{{</* code file="examples/hello.go" */>}}

{{</* code file="examples/hello.go" lines="5-7" lineNos=true hl_lines="2" title="greet" */>}}
```

The rendered output looks like this:

{{< code file="examples/hello.go" >}}

{{< code file="examples/hello.go" lines="5-7" lineNos=true hl_lines="2" title="greet" >}}

To show files from outside your site, such as the `examples/` directory next to it in the same repository, mount that directory in `hugo.toml`. The first mount keeps your own `assets/`:

```toml {title="hugo.toml"}
[module]
  [[module.mounts]]
    source = "assets"
    target = "assets"
  [[module.mounts]]
    source = "../examples"
    target = "assets/examples"
```
