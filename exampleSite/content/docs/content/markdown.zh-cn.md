---
weight: 307
title: "Markdown"
description: "使用标准 Markdown 以及 LoveIt 提供的提示块, emoji, 字符注音, 分数, 图标和转义等扩展语法."
---

使用标准 Markdown 以及 LoveIt 扩展的提示块, emoji, 字符注音, 分数, Font Awesome 图标和转义字符语法.

## Markdown 基本语法 {#basic-markdown-syntax}

这部分内容在 [Markdown 基本语法页面](/basic-markdown-syntax/) 中介绍.

## Markdown 扩展语法 {#extended-markdown-syntax}

**LoveIt** 主题提供了一些扩展的语法便于你撰写内容.

### 提示 (Alert) {#alerts}

{{< version 0.4.0 >}}

以提示类型开头的引用块, 会以和 [`admonition` shortcode](/docs/shortcodes/admonition/) 相同的样式渲染, 支持的类型也相同.

```markdown
> [!NOTE]
> 使用默认标题的提示.

> [!TIP] 自定义标题
> 使用自定义标题的提示.

> [!WARNING]- 默认折叠
> 在类型后加 `-` 使提示默认折叠, 加 `+` 则保持展开.
```

呈现的输出效果如下:

> [!NOTE]
> 使用默认标题的提示.

> [!TIP] 自定义标题
> 使用自定义标题的提示.

> [!WARNING]- 默认折叠
> 在类型后加 `-` 使提示默认折叠, 加 `+` 则保持展开.

### Emoji 支持 {#emoji}

这部分内容在 [Emoji 支持页面](/emoji-support/) 中介绍.

### 字符注音或者注释 {#ruby}

**LoveIt** 主题支持一种 **字符注音或者注释** Markdown 扩展语法:

```markdown
[Hugo]^(一个开源的静态网站生成工具)
```

呈现的输出效果如下:

[Hugo]^(一个开源的静态网站生成工具)

### 分数 {#fraction}

{{< version 0.2.0 >}}

**LoveIt** 主题支持一种 **分数** Markdown 扩展语法:

```markdown
[浅色]/[深色]

[99]/[100]
```

呈现的输出效果如下:

[浅色]/[深色]

[99]/[100]

### Font Awesome {#fontawesome}

**LoveIt** 主题使用 [Font Awesome](https://fontawesome.com/) 作为图标库.
你同样可以在页面中轻松使用这些图标, 可以使用下面的语法, 也可以使用 [`icon` shortcode](/docs/shortcodes/icon/).

从 [Font Awesome 网站](https://fontawesome.com/icons?d=gallery) 上获取所需的图标 `class`.

```markdown
去露营啦! :(fas fa-campground): 很快就回来.

真开心! :(far fa-grin-tears):
```

呈现的输出效果如下:

去露营啦! :(fas fa-campground): 很快就回来.

真开心! :(far fa-grin-tears):

{{< version 0.4.4 changed >}} 图标会内联为 SVG, 写成 `<i class="fas fa-campground"></i>` 的图标也一样,
因此页面不会加载 Font Awesome 的样式和字体.
只有无法内联的图标仍会加载它们: 带有 `fa-spin`, `fa-2x` 等
[Font Awesome 修饰类](https://docs.fontawesome.com/web/style/basics) 的图标,
带有 `style` 等其它 HTML 属性的图标, 以及 `raw` 和 `typeit` shortcode 中的图标.
如果你自己的脚本会向页面添加图标, 请在前置参数中设置 `fontawesomeCSS: true`.

### 转义字符 {#escape-character}

在某些特殊情况下 (编写这个主题文档时 :(far fa-grin-squint-tears):),
你的内容会与 Markdown 的基本或者扩展语法冲突, 并且无法避免.

转义字符语法可以帮助你渲染出想要的内容:

```markdown
{?X} -> X
```

例如, 两个 `:` 会启用 emoji 语法. 但有时候这不是你想要的结果. 可以像这样使用转义字符语法:

```markdown
{?:}joy:
```

呈现的输出效果如下:

**{?:}joy{?:}** 而不是 **:joy:**

{{< admonition tip >}}
这个方法可以间接解决一个还未解决的 **[Hugo 的 issue](https://github.com/gohugoio/hugo/issues/4978)**.
{{< /admonition >}}

{{< admonition note >}}
转义字符语法、上标注释、分数与 Font Awesome 扩展语法不会作用于代码块、行内代码、HTML 属性、`<script>`、`<style>`、`<svg>` 和数学公式内部.
{{< version 1.0.0 changed >}} 转义字符语法 `{?X}` 不再作用于代码, 请直接书写原字符. 在普通 Markdown 代码块中展示 shortcode 示例请使用 Hugo 原生的 `{{</*/* name */*/>}}` 写法 (请将这类示例放在 `admonition` 等会二次渲染正文的 shortcode 之外, 否则其中的 shortcode 会被执行).
{{< /admonition >}}

另一个例子是:

```markdown
[link{?]}(#escape-character)
```

呈现的输出效果如下:

**[link{?]}(#escape-character)** 而不是 **[link](#escape-character)**.
