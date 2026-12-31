---
weight: 406
title: "steps"
description: "为块内的标题自动编号，用来展示一组有序步骤。"
---

{{< version 1.0.0 >}}

`steps` shortcode 为块内的标题自动编号，用来展示操作步骤。默认将三级标题作为步骤，其他级别标题不编号。

`steps` shortcode 支持以下命名参数：

* **level** *[可选]*（**第一个**位置参数）

    作为步骤的标题级别，范围 `2` 到 `6`，默认为 `3`。

* **start** *[可选]*

    起始编号，支持 `0` 到 `99` 的数字或 `a` 到 `z` 的字母，默认为 `1`。

* **style** *[可选]*

    编号外观：实心圆圈 `solid` 或空心圆圈 `outline`。默认为 `solid`，嵌套在另一个 `steps` 中时默认为 `outline`。

一个 `steps` 示例：

````markdown
{{%/* steps */%}}

### 安装 Hugo

从 [发布页面](https://github.com/gohugoio/hugo/releases) 下载 Hugo **extended** 版本，然后检查版本：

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

在项目的根目录运行 `git init`。

{{</* /steps */>}}

### 预览网站

运行 `hugo server`，然后打开 `http://localhost:1313/`。

{{</* admonition tip */>}}
保存文件后，页面会自动刷新。
{{</* /admonition */>}}

{{%/* /steps */%}}
````

呈现的输出效果如下：

{{% steps %}}

### 安装 Hugo

从 [发布页面](https://github.com/gohugoio/hugo/releases) 下载 Hugo **extended** 版本，然后检查版本：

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

在项目的根目录运行 `git init`。

{{< /steps >}}

### 预览网站

运行 `hugo server`，然后打开 `http://localhost:1313/`。

{{< admonition tip >}}
保存文件后，页面会自动刷新。
{{< /admonition >}}

{{% /steps %}}

从指定编号开始，并改变外观的步骤：

```markdown
{{%/* steps start="a" style="outline" */%}}

### 构建网站

### 上传 `public` 目录

{{%/* /steps */%}}
```

呈现的输出效果如下：

{{% steps start="a" style="outline" %}}

### 构建网站

### 上传 `public` 目录

{{% /steps %}}

注意事项：

* 最多嵌套两层，更深的嵌套在手机上会过于狭窄。
* 顶层请使用 `{{%/* steps */%}}`（用 `{{</* steps */>}}` 不会渲染内部 Markdown）。嵌套在 `steps`、`tab` 或 `admonition` 中时相反，需使用 `{{</* steps */>}}`。
* 必须设置 `markup.goldmark.renderer.unsafe = true`，否则步骤无编号，且内部其他 shortcode 的输出会丢失。
* 在步骤内的其他 shortcode 后留一个空行，否则紧接其后的 Markdown 不会被渲染。
* `tab` 或 `admonition` 中的步骤与页面其他标题重名时，请分别指定唯一 ID，例如 `### 安装 {#install-linux}`。
* 编号不出现在目录、RSS 和 Markdown 输出中，引用步骤时请使用标题而非编号。
* 不属于步骤的文字应放在 `steps` 之外。若文章以步骤开头，需在其前添加 `<!--more-->`。
