---
weight: 417
title: "style, script, raw"
description: "在页面中插入局部 CSS 样式, 页面级 JavaScript 或不经转义的原始 HTML 与 Markdown."
math:
  enable: true
---

使用 `style`, `script` 和 `raw` 在内容文件中直接插入局部 CSS 样式, 页面级 JavaScript 或不经转义的原始 HTML 与 Markdown.

## style {#style}

{{< version 1.0.0 changed >}}

`style` shortcode 用来在你的页面中插入自定义样式.

`style` shortcode 有两个位置参数.

第一个参数是自定义样式的内容, 使用 CSS 编写. 它支持 [嵌套规则](https://developer.mozilla.org/zh-CN/docs/Web/CSS/CSS_nesting),
并且 `&` 指代这个父元素.

第二个参数是包裹你要更改样式的内容的 HTML 标签, 默认值是 `div`.

一个 `style` 示例:

```markdown
{{</* style "text-align:right; strong{color:#00b1ff;}" */>}}
This is a **right-aligned** paragraph.
{{</* /style */>}}
```

呈现的输出效果如下:

{{< style "text-align:right; strong{color:#00b1ff;}" >}}
This is a **right-aligned** paragraph.
{{< /style >}}

{{< admonition warning "已弃用: Sass 语法" >}}
{{< version 1.0.0 deprecated >}} 不属于 CSS 的 Sass 语法, 例如 `$变量`, `&-后缀`, `//` 注释和 `mix()`, 在大多数情况下仍然有效, 但需要 [Dart Sass](https://gohugo.io/functions/css/sass/#dart-sass) 并会产生警告, 1.1.0 将移除它.
请把 `@keyframes` 和 `@font-face` 写在 [`assets/css/custom.css`](/docs/customization/styles/) 中. `10px + 5px` 这样的运算需要使用 `calc()`.
{{< /admonition >}}

## script {#script}

{{< version 0.2.8 >}}

`script` shortcode 用来在你的页面中插入 **:(fab fa-js): Javascript** 脚本.

{{< admonition >}}
脚本内容可以保证在所有的第三方库加载之后按顺序执行.
所以你可以自由地使用第三方库.
{{< /admonition >}}

一个 `script` 示例:

```markdown
{{</* script */>}}
console.log('Hello LoveIt!');
{{</* /script */>}}
```

你可以在开发者工具的控制台中看到输出.

{{< script >}}
console.log('Hello LoveIt!');
{{< /script >}}

## raw {#raw}

{{< version 0.2.11 >}}

`raw` shortcode 用来在你的页面中插入原始 **:(fab fa-html5): HTML** 内容.

一个 `raw` 示例:

```markdown
行内公式: {{</* raw */>}}\(\mathbf{E}=\sum_{i} \mathbf{E}_{i}=\mathbf{E}_{1}+\mathbf{E}_{2}+\mathbf{E}_{3}+\cdots\){{</* /raw */>}}

公式块:

{{</* raw */>}}
\[ a=b+c \\ d+e=f \]
{{</* /raw */>}}

原始的带有 Markdown 语法的内容: {{</* raw */>}}**Hello**{{</* /raw */>}}
```

呈现的输出效果如下:

行内公式: {{< raw >}}\(\mathbf{E}=\sum_{i} \mathbf{E}_{i}=\mathbf{E}_{1}+\mathbf{E}_{2}+\mathbf{E}_{3}+\cdots\){{< /raw >}}

公式块:

{{< raw >}}
\[ a=b+c \\ d+e=f \]
{{< /raw >}}

原始的带有 Markdown 语法的内容: {{< raw >}}**Hello**{{< /raw >}}
