---
weight: 415
title: "ruby"
description: "Show the pronunciation or a note above text."
---

{{< version 1.0.0 >}}

The `ruby` shortcode shows small text above other text, such as Chinese pinyin or the reading of Japanese kanji.

The `ruby` shortcode requires two parameters, passed by position or by name:

* **text** *[required]* (**first** positional parameter)

    Text to annotate.

* **annotation** *[required]* (**second** positional parameter)

    Pronunciation or note shown above the text.

Both are plain text. Put emphasis or links around the shortcode.

Example `ruby` input:

```markdown
{{</* ruby "漢字" "かんじ" */>}}を{{</* ruby "読" "よ" */>}}む

**{{</* ruby text="汉语拼音" annotation="hàn yǔ pīn yīn" */>}}**
```

The rendered output looks like this:

{{< ruby "漢字" "かんじ" >}}を{{< ruby "読" "よ" >}}む

**{{< ruby text="汉语拼音" annotation="hàn yǔ pīn yīn" >}}**

Annotate whole words, with spaces between pinyin syllables, so that search finds the word. To align each character exactly, use one shortcode per character.

Markdown output, the search index and feed readers without ruby support show the annotation in parentheses, such as `漢字(かんじ)`.

[In headings](/docs/shortcodes/built-in/#headings), use `{{%/* ruby */%}}`, which also processes Markdown in the parameters. The generated heading ID includes the annotation, so set one yourself, such as `{#kanji}`.
