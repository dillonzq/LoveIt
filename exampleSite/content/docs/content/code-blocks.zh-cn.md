---
weight: 308
title: "代码块"
description: "配置代码块的行号、自动换行、标题、语言图标和复制按钮。"
---

{{< version 0.4.2 >}} 代码块标题栏提供两个按钮，分别切换行号显示与长行换行。按钮高亮表示已开启。

`lineNos` 和 `wrap` 设置页面加载时的默认状态。
优先级为：代码块选项 > 页面前置参数（`code.lineNos` / `code.wrap`）> [网站配置](/docs/configuration/reference/)中 `[params.page.code]` 的 `lineNos` / `wrap`。
默认均关闭。

````markdown
```bash {lineNos=true wrap=true}
echo "这一行很长，会自动换行而不是横向滚动"
```
````

效果：

```bash {lineNos=true wrap=true}
echo "这一行很长，会自动换行而不是横向滚动：敏捷的棕色狐狸跳过了懒狗，敏捷的棕色狐狸跳过了懒狗，敏捷的棕色狐狸跳过了懒狗，敏捷的棕色狐狸跳过了懒狗"
```

{{< version 1.0.0 >}} `title`（如文件名）会替代标题栏中的语言名。标题宜简短，过长时末尾会截断。

````markdown
```toml {title="hugo.toml"}
theme = "LoveIt"
```
````

效果：

```toml {title="hugo.toml"}
theme = "LoveIt"
```

{{< version 1.0.0 >}} 标题栏还会显示语言图标（取决于语言而非 `title`）。在 `[params.page.code]` 或前置参数 `code` 中将 `icon` 设为 `false` 可隐藏。

[`highlight` shortcode](/docs/shortcodes/built-in/#highlight) 的选项字符串支持相同参数，如 `"lineNos=true,wrap=true"`。
其中的 `title` 不加引号且不含逗号，如 `"title=hugo.toml,lineNos=true"`。

## 长代码块 {#long-code}

{{< version 1.0.0 changed >}} 代码块最多显示 `maxShownLines` 行（默认 20，自动换行产生的行也算），超过时在块内滚动，复制按钮仍会复制全部代码。
在 `hugo.toml` 中设置：

```toml
[params.page.code]
  maxShownLines = 30
```

设为 `0` 时，所有代码块默认折叠；设为 `-1` 时，代码块显示全部代码。

前置参数 `code.maxShownLines` 优先于网站配置。用主题的文章模板新建的文章带有这一项，删除后才会使用网站配置。

## 代码块没有复制按钮 {#copy-code}

代码块默认显示复制按钮；折叠时不显示，点击标题栏即可展开。
如果展开后仍没有按钮，请检查 `[params.page.code]` 或前置参数 `code` 中的 `copy` 是否为 `false`。
若仍无按钮，请在[讨论区](https://github.com/dillonzq/LoveIt/discussions)提供 LoveIt 版本、`hugo version` 输出、完整代码块和最小复现配置。
