---
weight: 418
title: "style, script, raw"
description: "Insert scoped CSS styles, page-level JavaScript, or unescaped raw HTML and Markdown in a page."
math:
  enable: true
---

Use `style`, `script`, and `raw` to add scoped CSS, page-level JavaScript, or unescaped HTML and Markdown directly inside content files.

## style {#style}

{{< version 1.0.0 changed >}}

The `style` shortcode applies scoped CSS to wrapped content using two positional parameters:

* **First parameter**: CSS rules. Supports [nested rules](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_nesting) and `&` for the wrapper element.
* **Second parameter** *[optional]*: Wrapper HTML tag name. Defaults to `div`.

Example `style` input:

```markdown
{{</* style "text-align:right; strong{color:#00b1ff;}" */>}}
This is a **right-aligned** paragraph.
{{</* /style */>}}
```

The rendered output looks like this:

{{< style "text-align:right; strong{color:#00b1ff;}" >}}
This is a **right-aligned** paragraph.
{{< /style >}}

{{< admonition warning "Deprecated: Sass syntax" >}}
{{< version 1.0.0 deprecated >}} Non-CSS Sass syntax (`$variables`, `&-suffix`, `//` comments, `mix()`) still works in most cases with [Dart Sass](https://gohugo.io/functions/css/sass/#dart-sass) and a warning, until 1.1.0 removes it.
Put `@keyframes` and `@font-face` in [`assets/css/custom.css`](/docs/customization/styles/). Expressions like `10px + 5px` require `calc()`.
{{< /admonition >}}

## script {#script}

{{< version 0.2.8 >}}

The `script` shortcode inserts custom {{< icon "simple-icons:javascript" >}} **JavaScript** into a page.

{{< admonition >}}
Scripts run in order after all third-party libraries have loaded, so you can safely use those libraries.
{{< /admonition >}}

Example `script` input:

```markdown
{{</* script */>}}
console.log('Hello LoveIt!');
{{</* /script */>}}
```

Check the browser developer console to see the output.

{{< script >}}
console.log('Hello LoveIt!');
{{< /script >}}

## raw {#raw}

{{< version 0.2.11 >}}

The `raw` shortcode inserts raw {{< icon "simple-icons:html5" >}} **HTML**, preventing Hugo from rendering or escaping Markdown syntax inside it. The content is added with JavaScript, so it does not show when JavaScript is disabled.

Example `raw` input:

```markdown
Inline Formula: {{</* raw */>}}\(\mathbf{E}=\sum_{i} \mathbf{E}_{i}=\mathbf{E}_{1}+\mathbf{E}_{2}+\mathbf{E}_{3}+\cdots\){{</* /raw */>}}

Block Formula:

{{</* raw */>}}
\[ a=b+c \\ d+e=f \]
{{</* /raw */>}}

Raw content using Markdown syntax: {{</* raw */>}}**Hello**{{</* /raw */>}}
```

The rendered output looks like this:

Inline Formula: {{< raw >}}\(\mathbf{E}=\sum_{i} \mathbf{E}_{i}=\mathbf{E}_{1}+\mathbf{E}_{2}+\mathbf{E}_{3}+\cdots\){{< /raw >}}

Block Formula:

{{< raw >}}
\[ a=b+c \\ d+e=f \]
{{< /raw >}}

Raw content using Markdown syntax: {{< raw >}}**Hello**{{< /raw >}}
