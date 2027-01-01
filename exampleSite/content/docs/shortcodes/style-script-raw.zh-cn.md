---
weight: 418
title: "style, script, raw"
description: "在页面中插入局部 CSS 样式、页面级 JavaScript 或不经转义的原始 HTML 与 Markdown。"
math:
  enable: true
---

使用 `style`、`script` 和 `raw` 在内容文件中插入局部 CSS 样式、页面级 JavaScript 或不经转义的原始 HTML 与 Markdown。

## style {#style}

{{< version 1.0.0 changed >}}

`style` shortcode 为包裹内容添加局部样式，接受两个位置参数：

* **第一个参数**：CSS 规则，支持[嵌套规则](https://developer.mozilla.org/zh-CN/docs/Web/CSS/CSS_nesting)以及用 `&` 指代父元素。
* **第二个参数** *[可选]*：包裹内容的 HTML 标签名，默认为 `div`。

一个 `style` 示例：

```markdown
{{</* style "text-align:right; strong{color:#00b1ff;}" */>}}
This is a **right-aligned** paragraph.
{{</* /style */>}}
```

呈现的输出效果如下：

{{< style "text-align:right; strong{color:#00b1ff;}" >}}
This is a **right-aligned** paragraph.
{{< /style >}}

{{< admonition warning "已弃用：Sass 语法" >}}
{{< version 1.0.0 deprecated >}} 非 CSS 的 Sass 语法（如 `$变量`、`&-后缀`、`//` 注释、`mix()`）大多数情况下仍有效，但依赖 [Dart Sass](https://gohugo.io/functions/css/sass/#dart-sass) 并会触发警告，1.1.0 将移除。
`@keyframes` 和 `@font-face` 请写入 [`assets/css/custom.css`](/docs/customization/styles/)；`10px + 5px` 等运算需改用 `calc()`。
{{< /admonition >}}

## script {#script}

{{< version 0.2.8 >}}

`script` shortcode 在页面中插入自定义 {{< icon "simple-icons:javascript" >}} **JavaScript** 脚本。

{{< admonition >}}
脚本会在所有第三方库加载完成后按顺序执行，可直接调用第三方库。
{{< /admonition >}}

一个 `script` 示例：

```markdown
{{</* script */>}}
console.log('Hello LoveIt!');
{{</* /script */>}}
```

可在浏览器开发者工具的控制台中查看输出。

{{< script >}}
console.log('Hello LoveIt!');
{{< /script >}}

## raw {#raw}

{{< version 0.2.11 >}}

`raw` shortcode 插入原始 {{< icon "simple-icons:html5" >}} **HTML** 内容，避免其中的 Markdown 语法被 Hugo 渲染或转义。内容由 JavaScript 插入，禁用 JavaScript 时不会显示。

一个 `raw` 示例：

```markdown
行内公式：{{</* raw */>}}\(\mathbf{E}=\sum_{i} \mathbf{E}_{i}=\mathbf{E}_{1}+\mathbf{E}_{2}+\mathbf{E}_{3}+\cdots\){{</* /raw */>}}

公式块：

{{</* raw */>}}
\[ a=b+c \\ d+e=f \]
{{</* /raw */>}}

原始的带有 Markdown 语法的内容：{{</* raw */>}}**Hello**{{</* /raw */>}}
```

呈现的输出效果如下：

行内公式：{{< raw >}}\(\mathbf{E}=\sum_{i} \mathbf{E}_{i}=\mathbf{E}_{1}+\mathbf{E}_{2}+\mathbf{E}_{3}+\cdots\){{< /raw >}}

公式块：

{{< raw >}}
\[ a=b+c \\ d+e=f \]
{{< /raw >}}

原始的带有 Markdown 语法的内容：{{< raw >}}**Hello**{{< /raw >}}
