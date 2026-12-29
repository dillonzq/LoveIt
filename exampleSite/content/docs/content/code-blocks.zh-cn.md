---
weight: 308
title: "代码块"
description: "配置代码块的行号, 自动换行, 标题, 语言图标和复制按钮."
---

{{< version 0.4.2 >}} 代码块的标题栏中有两个按钮, 读者可以用它们显示或隐藏行号, 以及切换长行是否自动换行.
按钮高亮表示对应功能已开启.

`lineNos` 和 `wrap` 选项决定了页面加载时代码块的状态.
代码块的选项会覆盖页面前置参数中的 `code.lineNos` / `code.wrap`,
后者又会覆盖 [网站配置](/docs/configuration/reference/) 中 `[params.page.code]` 下的 `lineNos` / `wrap`.
默认不显示行号, 并且不自动换行.

````markdown
```bash {lineNos=true wrap=true}
echo "这一行很长, 会自动换行而不是横向滚动"
```
````

呈现的输出效果如下:

```bash {lineNos=true wrap=true}
echo "这一行很长, 会自动换行而不是横向滚动: 敏捷的棕色狐狸跳过了懒狗, 敏捷的棕色狐狸跳过了懒狗, 敏捷的棕色狐狸跳过了懒狗, 敏捷的棕色狐狸跳过了懒狗"
```

{{< version 1.0.0 >}} `title` 选项 (例如文件名) 会代替标题栏中的语言名. 标题应尽量简短, 过长时末尾会被截断.

````markdown
```toml {title="hugo.toml"}
theme = "LoveIt"
```
````

呈现的输出效果如下:

```toml {title="hugo.toml"}
theme = "LoveIt"
```

{{< version 1.0.0 >}} 标题栏中还会显示一个图标, 它取决于语言而不是标题. 要隐藏它, 请在 `[params.page.code]` 下或者页面前置参数的 `code` 中将 `icon` 设置为 `false`.

[`highlight` shortcode](/docs/shortcodes/built-in/#highlight) 在其选项字符串中接受同样的选项, 例如 `"lineNos=true,wrap=true"`.
在该字符串中, `title` 不要加引号, 也不能包含逗号, 例如 `"title=hugo.toml,lineNos=true"`.

## 代码块没有复制按钮 {#copy-code}

默认情况下，展开的代码块会显示复制按钮。折叠的代码块不显示按钮，点击标题栏即可展开。
`maxShownLines` 默认为 50，超过这个行数时，整个代码块会折叠，代码内容仍然完整。

要复现两种状态，在网站的 `hugo.toml` 中设置：

```toml
[params.page.code]
  copy = true
  maxShownLines = 2
```

将下面两个代码块放入文章正文。文章前置参数中的 `code` 设置优先，请先移除其中的 `copy` 和 `maxShownLines`。

````markdown
```bash
echo one
```

```bash
echo one
echo two
echo three
```
````

第一块默认展开，第二块默认折叠。展开第二块，点击复制，粘贴后应有三行。
如果展开后仍看不到按钮，请在[讨论区](https://github.com/dillonzq/LoveIt/discussions)附上 LoveIt 版本、`hugo version` 输出、完整的代码围栏和能复现问题的最小配置。
