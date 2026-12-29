---
weight: 405
title: "tabs"
description: "将同一内容的不同版本组织为可同步切换的选项卡。"
---

{{< version 1.0.0 >}}

`tabs` shortcode 用选项卡展示同一内容的不同版本，例如各操作系统的命令。内部的每个 `tab` 定义一个选项卡。

*选项卡内容支持 Markdown 和其他 shortcode。*

`tabs` shortcode 支持以下命名参数：

* **group** *[可选]*

    同页中 `group` 相同的选项卡会联动切换到同名项。

* **label** *[可选]*

    供屏幕阅读器朗读的选项卡组名称。

`tab` shortcode 支持以下命名参数：

* **title** *[必需]*（**第一个**位置参数）

    选项卡标题，同组内不可重复。

* **open** *[可选]*（**第二个**位置参数）

    是否默认选中该选项卡。未指定时默认选中第一个。

一个 `tabs` 示例：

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
从 [发布页面](https://github.com/gohugoio/hugo/releases) 下载安装包，或者使用 Snap：

```bash
sudo snap install hugo
```
{{</* /tab */>}}
{{</* /tabs */>}}
````

呈现的输出效果如下：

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
从 [发布页面](https://github.com/gohugoio/hugo/releases) 下载安装包，或者使用 Snap：

```bash
sudo snap install hugo
```
{{< /tab >}}
{{< /tabs >}}

设置了相同 `group` 的另一组选项卡会一起切换：

{{< tabs group="os" label="操作系统" >}}
{{< tab "macOS" >}}
在 **终端** 中运行 `hugo version`。
{{< /tab >}}
{{< tab title="Windows" open=true >}}
在 **PowerShell** 中运行 `hugo version`。
{{< /tab >}}
{{< tab "Linux" >}}
在 **shell** 中运行 `hugo version`。
{{< /tab >}}
{{< /tabs >}}

注意事项：

* `tabs` 内所有内容都必须放在 `tab` 中，否则构建报错。
* 选项卡中的标题不会加入目录，脚注也不生效。
* 不同选项卡包含相同标题时，请分别指定唯一 ID，例如 `### 安装 {#install-linux}`。
* 在选项卡中嵌套其他 shortcode 需要设置 `markup.goldmark.renderer.unsafe = true`。
* 请使用 `{{</* tabs */>}}`，不要用 `{{%/* tabs */%}}`。
* 转义的 shortcode 语法示例（`{{</*/* name */*/>}}`）需放在选项卡之外，否则会被执行。
