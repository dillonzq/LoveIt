---
weight: 415
title: "ruby"
description: "在文字上方标注读音或注释。"
---

{{< version 1.0.0 >}}

`ruby` shortcode 在文字上方显示小字，例如汉语拼音或日语假名读音。

`ruby` shortcode 需要两个参数，可按位置或名称传入：

* **text** *[必需]*（**第一个**位置参数）

    要标注的文字。

* **annotation** *[必需]*（**第二个**位置参数）

    显示在文字上方的读音或注释。

两者都是纯文本。如需加粗或添加链接，请写在 shortcode 外面。

一个 `ruby` 示例：

```markdown
{{</* ruby "饕餮" "tāo tiè" */>}}是传说中的凶兽。

{{</* ruby "漢字" "かんじ" */>}}を{{</* ruby "読" "よ" */>}}む

**{{</* ruby text="重庆" annotation="chóng qìng" */>}}**是一座山城。
```

呈现的输出效果如下：

{{< ruby "饕餮" "tāo tiè" >}}是传说中的凶兽。

{{< ruby "漢字" "かんじ" >}}を{{< ruby "読" "よ" >}}む

**{{< ruby text="重庆" annotation="chóng qìng" >}}**是一座山城。

请按词标注，拼音的音节之间用空格隔开，这样才能搜索到整个词。需要严格逐字对齐时，为每个字单独使用一个 shortcode。

Markdown 输出、搜索索引和不支持注音的阅读器会把注音放在括号中，例如 `漢字(かんじ)`。

[在标题中](/docs/shortcodes/built-in/#headings)请用 `{{%/* ruby */%}}`，此时参数中的 Markdown 也会被解析。自动生成的标题 ID 会包含注音，请手动指定 ID，例如 `{#hanzi}`。
