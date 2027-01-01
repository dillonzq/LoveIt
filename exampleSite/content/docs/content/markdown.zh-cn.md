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

### 转义字符 {#escape-character}

在字符前加反斜杠，可避免它被当作 Markdown 语法处理：

```markdown
\:joy: 和 \*星号\*
```

效果：

\:joy: 和 \*星号\*

如需展示 shortcode（包括在代码中），请写 `{{</*/* name */*/>}}`。这类示例须放在 `admonition` 等会二次渲染正文的 shortcode 之外。
