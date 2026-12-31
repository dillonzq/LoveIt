---
weight: 417
title: "typeit"
description: "为文字、标题或代码块添加打字机动画效果。"
---

`typeit` shortcode 为文字或代码块添加打字机动画。

`typeit` shortcode 支持以下命名参数：

* **tag** *[可选]*

    包裹内容的 HTML 标签，默认为 `div`。

* **class** *[可选]*

    添加到包裹元素的额外 CSS 类名。

* **code** *[可选]*

    用于语法高亮的代码语言，见[代码内容](#code-content)。

* **code-link** {{< version 1.0.0 deleted >}}

    请删除，并把链接写在[代码之外](/docs/upgrade/from-0-4/#typeit)。

* **group** *[可选]*

    分组名称，同组内容依次播放打字动画，见[分组内容](#group-content)。

## 简单内容 {#simple-content}

支持简单 `Markdown` 内容，**不支持**图片等富文本块级元素。

一个 `typeit` 示例：

```markdown
{{</* typeit */>}}
这是一个带有 **打字动画** 和 [链接](https://github.com/dillonzq/LoveIt) 的 *段落*...
{{</* /typeit */>}}
```

呈现的输出效果如下：

{{< typeit >}}
这是一个带有 **打字动画** 和 [链接](https://github.com/dillonzq/LoveIt) 的 *段落*...
{{< /typeit >}}

也可以自定义 **HTML 标签**。

使用 `h4` 标签的示例：

```markdown
{{</* typeit tag=h4 */>}}
这是一个带有 **打字动画** 和 [链接](https://github.com/dillonzq/LoveIt) 的 *段落*...
{{</* /typeit */>}}
```

呈现的输出效果如下：

{{< typeit tag=h4 >}}
这是一个带有 **打字动画** 和 [链接](https://github.com/dillonzq/LoveIt) 的 *段落*...
{{< /typeit >}}

## 代码内容 {#code-content}

通过 `code` 参数指定语言名称，可对代码内容进行语法高亮。

使用 `code` 的示例：

```markdown
{{</* typeit code=java */>}}
public class HelloWorld {
    public static void main(String []args) {
        System.out.println("Hello World");
    }
}
{{</* /typeit */>}}
```

呈现的输出效果如下：

{{< typeit code=java >}}
public class HelloWorld {
    public static void main(String []args) {
        System.out.println("Hello World");
    }
}
{{< /typeit >}}

## 分组内容 {#group-content}

默认所有打字动画同时开始。为多个 `typeit` 指定相同的 `group` 名称后，动画会按顺序依次播放。

使用 `group` 的示例：

```markdown
{{</* typeit group=paragraph */>}}
**首先**，这个段落开始
{{</* /typeit */>}}

{{</* typeit group=paragraph */>}}
**然后**，这个段落开始
{{</* /typeit */>}}
```

呈现的输出效果如下：

{{< typeit group=paragraph >}}
**首先**，这个段落开始
{{< /typeit >}}

{{< typeit group=paragraph >}}
**然后**，这个段落开始
{{< /typeit >}}
