---
weight: 412
title: "code"
description: "将网站中的文件或指定行范围显示为语法高亮代码块。"
---

{{< version 1.0.0 >}}

`code` shortcode 将网站文件（或指定行范围）嵌入为[代码块](/docs/content/code-blocks/)，使文档代码与源文件保持同步。

`code` shortcode 支持以下命名参数：

* **file** *[必需]*

    文件在[页面包](/docs/content/organization/)中的路径，未找到时从 `assets/` 查找。HTML 和 Markdown 文件请放在 `assets/` 中。页面包中的文件会随网站一同发布，包括未显示的行。

* **lines** *[可选]*

    要显示的行范围，例如 `5` 或 `10-20`，默认显示完整文件。修改文件行数后需核对范围；完整引入小文件可避免偏移。

* **lang** *[可选]*

    高亮语言。默认取文件扩展名，无扩展名时取文件名（如 `Dockerfile`）。`CMakeLists.txt` 等文件需手动设置 `lang="cmake"`。

* **title** *[可选]*

    标题栏文字，默认显示文件名；设为 `title=""` 时显示语言名称。

* **lineNos**、**wrap** *[可选]*

    是否显示行号与自动换行，用法同普通代码块。

* **lineNoStart** *[可选]*

    起始行号，默认取首行在原文件中的行号。

* **hl_lines** *[可选]*

    高亮行号（如 `"2 5-7"`），从当前显示的第一行起计数。

文件或行范围不存在，或参数名拼写错误时，构建会失败。

一个 `code` 示例：

```markdown
{{</* code file="examples/hello.go" */>}}

{{</* code file="examples/hello.go" lines="5-7" lineNos=true hl_lines="2" title="greet" */>}}
```

呈现的输出效果如下：

{{< code file="examples/hello.go" >}}

{{< code file="examples/hello.go" lines="5-7" lineNos=true hl_lines="2" title="greet" >}}

如需引用网站目录之外的文件（例如同仓库中并列的 `examples/` 目录），在 `hugo.toml` 中挂载即可。第一条挂载用于保留网站自身的 `assets/`：

```toml {title="hugo.toml"}
[module]
  [[module.mounts]]
    source = "assets"
    target = "assets"
  [[module.mounts]]
    source = "../examples"
    target = "assets/examples"
```
