---
weight: 413
title: "link"
description: "插入支持附加属性和本地资源引用的链接，也可在代码块内使用。"
---

{{< version 0.2.0 >}}

`link` shortcode 可替代 [Markdown 链接语法](/markdown-for-people-and-ai/#links)，支持附加 HTML 属性，也可在代码块内使用。

{{< admonition tip >}}
{{< version 0.2.10 >}} 完整支持[本地资源引用](/docs/content/organization/)。
{{< /admonition >}}

`link` shortcode 支持以下命名参数：

* **href** *[必需]*（**第一个**位置参数）

    链接目标。

* **content** *[可选]*（**第二个**位置参数）

    链接文本。使用位置参数时默认为 **href** 的值；使用命名参数时**没有默认值**，省略 `content` 会渲染为空 `a` 标签，务必显式传入 `content=`。

    *支持 Markdown 和 HTML。*

* **title** *[可选]*（**第三个**位置参数）

    HTML `a` 标签的 `title` 属性，鼠标悬停时显示提示。

* **class** *[可选]*

    HTML `a` 标签的 `class` 属性。

* **rel** *[可选]*

    HTML `a` 标签的附加 `rel` 属性。

一个 `link` 示例：

```markdown
{{</* link "https://assemble.io" */>}}
或者
{{</* link href="https://assemble.io" content="https://assemble.io" */>}}

{{</* link "mailto:contact@revolunet.com" */>}}
或者
{{</* link href="mailto:contact@revolunet.com" content="mailto:contact@revolunet.com" */>}}

{{</* link "https://assemble.io" Assemble */>}}
或者
{{</* link href="https://assemble.io" content=Assemble */>}}
```

呈现的输出效果如下：

* {{< link "https://assemble.io" >}}
* {{< link "mailto:contact@revolunet.com" >}}
* {{< link "https://assemble.io" Assemble >}}

一个带有标题的 `link` 示例：

```markdown
{{</* link "https://github.com/upstage/" Upstage "Visit Upstage!" */>}}
或者
{{</* link href="https://github.com/upstage/" content=Upstage title="Visit Upstage!" */>}}
```

呈现的输出效果如下（将鼠标悬停在链接上可看到提示）：

{{< link "https://github.com/upstage/" Upstage "Visit Upstage!" >}}
