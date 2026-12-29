---
weight: 417
title: "style, script, raw"
description: "Insert scoped CSS styles, page-level JavaScript, or unescaped raw HTML and Markdown in a page."
math:
  enable: true
---

Use `style`, `script`, and `raw` to add scoped CSS, page-level JavaScript, or unescaped HTML and Markdown directly inside content files.

## style {#style}

{{< version 1.0.0 changed >}}

`style` is a shortcode to insert custom style in your page.

The `style` shortcode has two positional parameters.

The **first** one is the custom style content in CSS,
which supports [nested rules](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_nesting)
and `&` referring to this parent HTML element.

And the **second** one is the tag name of the HTML element wrapping the content you want to change style, and whose default value is `div`.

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
{{< version 1.0.0 deprecated >}} Sass syntax that is not CSS, such as `$variables`, `&-suffix`, `//` comments and `mix()`, still works in most cases, with [Dart Sass](https://gohugo.io/functions/css/sass/#dart-sass) and a warning, until 1.1.0 removes it.
Put `@keyframes` and `@font-face` in [`assets/css/custom.css`](/docs/customization/styles/). Sums such as `10px + 5px` need `calc()`.
{{< /admonition >}}

## script {#script}

{{< version 0.2.8 >}}

`script` is a shortcode to insert custom **:(fab fa-js): Javascript** in your page.

{{< admonition >}}
The script content can be guaranteed to be executed in order after all third-party libraries are loaded. So you are free to use third-party libraries.
{{< /admonition >}}

Example `script` input:

```markdown
{{</* script */>}}
console.log('Hello LoveIt!');
{{</* /script */>}}
```

You can see the output in the console of the developer tool.

{{< script >}}
console.log('Hello LoveIt!');
{{< /script >}}

## raw {#raw}

{{< version 0.2.11 >}}

`raw` is a shortcode to insert raw **:(fab fa-html5): HTML** content in your page.
This is useful when you want to include some Markdown content to **avoid being rendered or escaped** by Hugo.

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
