---
weight: 307
title: "Markdown"
description: "使用标准 Markdown 以及提示块、emoji 和图标。"
---

使用标准 Markdown 以及提示块、emoji 和图标。

## Markdown 基本语法 {#basic-markdown-syntax}

常用语法见文章[《Markdown：写给人，也写给 AI》](/markdown-for-people-and-ai/)。

## Markdown 扩展语法 {#extended-markdown-syntax}

主题还支持以下内容。[字符注音](/docs/shortcodes/ruby/)等其他内容请使用 [shortcode](/docs/shortcodes/)。

{{< version 1.0.0 deleted >}} 主题自创的注音、图标、分数和转义语法不再有效，见[替换已移除的 Markdown 语法](/docs/upgrade/from-0-4/#markdown-syntax)。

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

在[网站配置](/docs/configuration/reference/)中启用后，可以用 emoji 代码输入表情：

```toml
enableEmoji = true
```

代码以冒号开头和结尾：

```markdown
去露营啦！:tent: 很快就回来。

真开心！:joy:
```

效果：

去露营啦！:tent: 很快就回来。

真开心！:joy:

全部代码见 [Hugo 的 emoji 列表](https://gohugo.io/quick-reference/emojis/)。直接输入 emoji 字符（如 ⛺）不需要这项设置。

### 图标 {#icons}

用 [`icon` shortcode](/docs/shortcodes/icon/) 插入 [Lucide](https://lucide.dev/icons/)、[Simple Icons](https://simpleicons.org/) 或[其他图标库](/docs/shortcodes/icon/#other-libraries)的图标：

```markdown
去露营啦！{{</* icon "lucide:tent" */>}} 很快就回来。
```

效果：

去露营啦！{{< icon "lucide:tent" >}} 很快就回来。

#### Font Awesome {#fontawesome}

已有的 [Font Awesome](https://fontawesome.com/) 图标仍可使用，但需注意以下几点。

{{< version 0.4.4 changed >}} 图标（含 `<i class="fas fa-campground"></i>`）默认内联为 SVG，不加载 Font Awesome 样式和字体。
{{< version 1.0.0 changed >}} 只有在前置参数中设置 `fontawesomeCSS: true`，或在 `[params.page]` 中为整个网站设置 `fontawesomeCSS = true`，才会加载样式和字体。`"auto"` 不再有效。

没有加载时，以下无法内联的图标不会显示，构建时也没有警告：

* **带修饰类**，如 `fa-spin`、`fa-2x`。去掉修饰类，或改用[自己的类名和样式](/docs/customization/styles/)。
* **带 `style` 等其他 HTML 属性**，或写在 `<i>` 以外的元素上。改用 [`icon` shortcode](/docs/shortcodes/icon/)，并附加自己的类名（如 `lucide:star my-icon`），或把属性写在外层元素上。
* **位于 `raw` shortcode 内**。在其中改用 `icon` shortcode。
* **由自己的布局、`head-end.html` 或脚本添加**。布局中可改用 `{{ dict "Class" "lucide:star" | partial "plugin/icon.html" }}`。

如果这类图标出现在摘要中，列出该页面的首页或栏目页也需要设置 `fontawesomeCSS`。
升级前可用以下命令查找修饰类，路径按网站实际情况调整。结果中也会有少数无需修改的图标，如 `fa-rotate`、`fa-border-all`。

```bash
grep -rnsE 'fa-(2xs|xs|sm|lg|xl|2xl|[0-9]+x|spin|pulse|beat|bounce|buzz|fade|flip|float|jello|shake|swing|wag|rotate|stack|ul|li|border|inverse|pull|width)([^a-z]|$)' content layouts assets config hugo.toml
```

### 转义字符 {#escape-character}

在字符前加反斜杠，可避免它被当作 Markdown 语法处理：

```markdown
\:joy: 和 \*星号\*
```

效果：

\:joy: 和 \*星号\*

如需展示 shortcode（包括在代码中），请写 `{{</*/* name */*/>}}`。这类示例须放在 `admonition` 等会二次渲染正文的 shortcode 之外。
