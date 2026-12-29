---
weight: 405
title: "tabs"
description: "将同一内容的不同版本组织为可同步切换的选项卡."
---

{{< version 1.0.0 >}}

`tabs` shortcode 用一组选项卡展示同一内容的不同版本, 例如不同操作系统的命令. 其中的每个 `tab` shortcode 是一个选项卡.

*选项卡的内容支持 Markdown 格式和其它 shortcode.*

`tabs` shortcode 有以下命名参数:

* **group** *[可选]*

    同一页面中 `group` 相同的选项卡会一起切换到标题相同的一项.

* **label** *[可选]*

    提供给屏幕阅读器的这组选项卡的名称.

`tab` shortcode 有以下命名参数:

* **title** *[必需]* (**第一个**位置参数)

    选项卡的标题, 在同一组选项卡中不能重复.

* **open** *[可选]* (**第二个**位置参数)

    是否默认选中这个选项卡, 默认选中第一个.

一个 `tabs` 示例:

````markdown
{{</* tabs group="os" label="操作系统" */>}}
{{</* tab "macOS" */>}}
```bash
brew install hugo
```
{{</* /tab */>}}
{{</* tab title="Windows" open=true */>}}
```powershell
winget install Hugo.Hugo.Extended
```
{{</* /tab */>}}
{{</* tab "Linux" */>}}
从 [发布页面](https://github.com/gohugoio/hugo/releases) 下载安装包, 或者使用 Snap:

```bash
sudo snap install hugo
```
{{</* /tab */>}}
{{</* /tabs */>}}
````

呈现的输出效果如下:

{{< tabs group="os" label="操作系统" >}}
{{< tab "macOS" >}}
```bash
brew install hugo
```
{{< /tab >}}
{{< tab title="Windows" open=true >}}
```powershell
winget install Hugo.Hugo.Extended
```
{{< /tab >}}
{{< tab "Linux" >}}
从 [发布页面](https://github.com/gohugoio/hugo/releases) 下载安装包, 或者使用 Snap:

```bash
sudo snap install hugo
```
{{< /tab >}}
{{< /tabs >}}

设置了相同 `group` 的另一组选项卡会一起切换:

{{< tabs group="os" label="操作系统" >}}
{{< tab "macOS" >}}
在 **终端** 中运行 `hugo version`.
{{< /tab >}}
{{< tab title="Windows" open=true >}}
在 **PowerShell** 中运行 `hugo version`.
{{< /tab >}}
{{< tab "Linux" >}}
在 **shell** 中运行 `hugo version`.
{{< /tab >}}
{{< /tabs >}}

使用选项卡时请注意:

* 请将 `tabs` 中的内容全部写在 `tab` 中, 否则构建会报错.
* 选项卡中的标题不会出现在目录中, 脚注也不会生效.
* 不同选项卡中有相同的标题时, 请为它们设置不同的 ID, 例如 `### 安装 {#install-linux}`.
* 要在选项卡中使用其它 shortcode, 请设置 `markup.goldmark.renderer.unsafe = true`.
* 请使用 `{{</* tabs */>}}`, 而不是 `{{%/* tabs */%}}`.
* 请将 shortcode 写法的示例 (`{{</*/* name */*/>}}`) 放在选项卡之外, 否则其中的 shortcode 会被执行.
