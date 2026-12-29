---
weight: 406
title: "steps"
description: "为块内的标题自动编号, 用来展示一组有序步骤."
---

{{< version 1.0.0 >}}

`steps` shortcode 为其中的标题编号, 用来展示一组步骤. 每个三级标题是一个步骤, 其它级别的标题不编号.

`steps` shortcode 有以下命名参数:

* **level** *[可选]* (**第一个**位置参数)

    作为步骤的标题级别, 从 `2` 到 `6`, 默认为 `3`.

* **start** *[可选]*

    第一个步骤的编号, 从 `0` 到 `99`. 设为 `a` 到 `z` 的字母时使用字母编号. 默认为 `1`.

* **style** *[可选]*

    编号的外观, 实心圆圈 `solid` 或空心圆圈 `outline`. 默认为 `solid`, 嵌套在其它步骤中时为 `outline`.

一个 `steps` 示例:

````markdown
{{%/* steps */%}}

### 安装 Hugo

从 [发布页面](https://github.com/gohugoio/hugo/releases) 下载 Hugo **extended** 版本, 然后检查版本:

```bash
hugo version
```

### 创建网站

{{</* steps 4 */>}}

#### 新建项目

```bash
hugo new site my-site
```

#### 初始化 Git 仓库

在项目的根目录运行 `git init`.

{{</* /steps */>}}

### 预览网站

运行 `hugo server`, 然后打开 `http://localhost:1313/`.

{{</* admonition tip */>}}
保存文件后, 页面会自动刷新.
{{</* /admonition */>}}

{{%/* /steps */%}}
````

呈现的输出效果如下:

{{% steps %}}

### 安装 Hugo

从 [发布页面](https://github.com/gohugoio/hugo/releases) 下载 Hugo **extended** 版本, 然后检查版本:

```bash
hugo version
```

### 创建网站

{{< steps 4 >}}

#### 新建项目

```bash
hugo new site my-site
```

#### 初始化 Git 仓库

在项目的根目录运行 `git init`.

{{< /steps >}}

### 预览网站

运行 `hugo server`, 然后打开 `http://localhost:1313/`.

{{< admonition tip >}}
保存文件后, 页面会自动刷新.
{{< /admonition >}}

{{% /steps %}}

从指定编号开始, 并改变外观的步骤:

```markdown
{{%/* steps start="a" style="outline" */%}}

### 构建网站

### 上传 `public` 目录

{{%/* /steps */%}}
```

呈现的输出效果如下:

{{% steps start="a" style="outline" %}}

### 构建网站

### 上传 `public` 目录

{{% /steps %}}

使用步骤时请注意:

* 建议最多嵌套两层, 更深的步骤在手机上会很窄.
* 请使用 `{{%/* steps */%}}`, 而不是 `{{</* steps */>}}`, 否则其中的 Markdown 不会被渲染. 在另一个 `steps`, 或者 `tab` 和 `admonition` 中则相反, 请使用 `{{</* steps */>}}`.
* 请设置 `markup.goldmark.renderer.unsafe = true`, 否则步骤没有编号, 其中其它 shortcode 的内容也会丢失.
* 请在步骤里的其它 shortcode 之后留一个空行, 否则紧接着的 Markdown 不会被渲染.
* `tab` 或 `admonition` 中的步骤与页面上的其它标题相同时, 请为它们设置不同的 ID, 例如 `### 安装 {#install-linux}`.
* 编号不会出现在目录, RSS 和 Markdown 输出中, 因此请用标题而不是编号来引用步骤.
* 请将不属于任何步骤的文字放在 `steps` 之外. 如果文章以步骤开头, 请在它之前添加 `<!--more-->`.
