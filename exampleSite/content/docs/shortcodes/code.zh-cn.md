---
weight: 412
title: "code"
description: "将网站中的文件或指定行范围显示为语法高亮代码块."
---

{{< version 1.0.0 >}}

`code` shortcode 把网站中的一个文件或其中的几行显示为[代码块](/docs/content/code-blocks/), 这样文档中的代码始终与文件一致.

`code` shortcode 有以下命名参数:

* **file** *[必需]*

    文件在[页面包](/docs/content/organization/)中的路径, 找不到时再从 `assets/` 查找. HTML 和 Markdown 文件请放在 `assets/` 中. 页面包中的文件会随网站一起发布, 包括没有显示的行.

* **lines** *[可选]*

    要显示的行, 例如 `5` 或 `10-20`, 默认显示整个文件. 在文件中增加行之后, 请检查范围是否仍然正确. 完整显示一个小文件则无需检查.

* **lang** *[可选]*

    代码的语言. 默认取自文件扩展名, 没有扩展名时取自文件名, 例如 `Dockerfile`. 对于 `CMakeLists.txt`, 请设置 `lang="cmake"`.

* **title** *[可选]*

    标题栏中的标题, 默认是文件名. 设置 `title=""` 时, 标题栏显示语言.

* **lineNos**, **wrap** *[可选]*

    是否显示行号和自动换行, 与其他代码块相同.

* **lineNoStart** *[可选]*

    第一行的行号, 默认是它在文件中的行号.

* **hl_lines** *[可选]*

    要高亮的行, 例如 `"2 5-7"`, 从显示的第一行开始计数.

文件或行不存在, 或者参数名称有误时, 网站构建会失败.

一个 `code` 示例:

```markdown
{{</* code file="examples/hello.go" */>}}

{{</* code file="examples/hello.go" lines="5-7" lineNos=true hl_lines="2" title="greet" */>}}
```

呈现的输出效果如下:

{{< code file="examples/hello.go" >}}

{{< code file="examples/hello.go" lines="5-7" lineNos=true hl_lines="2" title="greet" >}}

要显示网站之外的文件, 例如同一仓库中与网站目录并列的 `examples/` 目录, 请在 `hugo.toml` 中挂载该目录. 第一个挂载用来保留网站自己的 `assets/`:

```toml {title="hugo.toml"}
[module]
  [[module.mounts]]
    source = "assets"
    target = "assets"
  [[module.mounts]]
    source = "../examples"
    target = "assets/examples"
```
