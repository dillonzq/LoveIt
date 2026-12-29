---
weight: 307
title: "Markdown"
description: "使用标准 Markdown 以及 LoveIt 提供的提示块、emoji、字符注音、分数、图标和转义等扩展语法。"
---

使用标准 Markdown 以及主题扩展的提示块、emoji、字符注音、分数、Font Awesome 图标和转义语法。

## Markdown 基本语法 {#basic-markdown-syntax}

见 [Markdown 基本语法页面](/basic-markdown-syntax/)。

## Markdown 扩展语法 {#extended-markdown-syntax}

主题提供以下扩展语法。

### 提示（Alert）{#alerts}

{{< version 0.4.0 >}}

以提示类型开头的引用块与 [`admonition` shortcode](/docs/shortcodes/admonition/) 样式一致，支持相同类型。

```markdown
> [!NOTE]
> 使用默认标题的提示。

> [!TIP] 自定义标题
> 使用自定义标题的提示。

> [!WARNING]- 默认折叠
> 在类型后加 `-` 使提示默认折叠，加 `+` 则保持展开。
```

效果：

> [!NOTE]
> 使用默认标题的提示。

> [!TIP] 自定义标题
> 使用自定义标题的提示。

> [!WARNING]- 默认折叠
> 在类型后加 `-` 使提示默认折叠，加 `+` 则保持展开。

### Emoji 支持 {#emoji}

见 [Emoji 支持页面](/emoji-support/)。

### 字符注音或者注释 {#ruby}

按以下格式编写**字符注音**：

```markdown
[Hugo]^(一个开源的静态网站生成工具)
```

效果：

[Hugo]^(一个开源的静态网站生成工具)

### 分数 {#fraction}

{{< version 0.2.0 >}}

按以下格式编写**分数**：

```markdown
[浅色]/[深色]

[99]/[100]
```

效果：

[浅色]/[深色]

[99]/[100]

### Font Awesome {#fontawesome}

主题使用 [Font Awesome](https://fontawesome.com/) 图标库。
可用下方语法或 [`icon` shortcode](/docs/shortcodes/icon/) 插入图标。

在 [Font Awesome 网站](https://fontawesome.com/icons?d=gallery)查找图标的 `class`。

```markdown
去露营啦！:(fas fa-campground): 很快就回来。

真开心！:(far fa-grin-tears):
```

效果：

去露营啦！:(fas fa-campground): 很快就回来。

真开心！:(far fa-grin-tears):

{{< version 0.4.4 changed >}} 图标（含 `<i class="fas fa-campground"></i>`）默认内联为 SVG，不加载 Font Awesome 样式和字体。
仅无法内联的图标会加载它们：带 `fa-spin`、`fa-2x` 等 [Font Awesome 修饰类](https://docs.fontawesome.com/web/style/basics)、带 `style` 等额外 HTML 属性，或位于 `raw`、`typeit` shortcode 内。
若自定义脚本会动态添加图标，在前置参数中设 `fontawesomeCSS: true`。

### 转义字符 {#escape-character}

当正文与 Markdown 或扩展语法冲突时，用 `{?X}` 转义：

```markdown
{?X} -> X
```

例如避免两个 `:` 触发 emoji：

```markdown
{?:}joy:
```

效果：

**{?:}joy{?:}** 而不是 **:joy:**

{{< admonition tip >}}
用于绕过尚未解决的 **[Hugo issue #4978](https://github.com/gohugoio/hugo/issues/4978)**。
{{< /admonition >}}

{{< admonition note >}}
转义、注音、分数和 Font Awesome 扩展语法不作用于代码块、行内代码、HTML 属性、`<script>`、`<style>`、`<svg>` 和数学公式内部。
{{< version 1.0.0 changed >}} `{?X}` 不再作用于代码，直接写原字符即可。在普通 Markdown 代码块中展示 shortcode 请用 Hugo 原生的 `{{</*/* name */*/>}}` 写法（须放在 `admonition` 等会二次渲染正文的 shortcode 之外，否则其中的 shortcode 会被执行）。
{{< /admonition >}}

另一示例：

```markdown
[link{?]}(#escape-character)
```

效果：

**[link{?]}(#escape-character)** 而不是 **[link](#escape-character)**。
