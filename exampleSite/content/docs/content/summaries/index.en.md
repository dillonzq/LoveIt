---
weight: 303
title: "Content Summaries"
description: "Control post summaries with automatic splitting, manual dividers, front matter, or descriptions."
lightbox: true
---

**LoveIt** theme uses the summary of the content to display abstract information in the home page. Hugo can generate summaries of your content.

![Summary Preview](summary.png "Summary Preview")

## Automatic Summary Splitting {#automatic}

By default, Hugo automatically takes the first 70 words of your content as its summary.

You may customize the summary length by setting `summaryLength` in the [site configuration](/docs/configuration/reference/).

If you are creating content in a [CJK]^(Chinese/Japanese/Korean) language and want to use Hugo’s automatic summary splitting, set `hasCJKLanguage` to `true` in your [site configuration](/docs/configuration/reference/).

## Manual Summary Splitting {#manual}

Alternatively, you may add the `<!--more-->` summary divider where you want to split the post.

Content that comes before the summary divider will be used as that content’s summary.

{{< admonition >}}
Be careful to enter `<!--more-->` exactly; i.e., all lowercase and with no whitespace.
{{< /admonition >}}

## Front Matter Summary {#front-matter-summary}

You might want your summary to be something other than the text that starts the post. In this case you can provide a separate summary in the `summary` variable of the post front matter.

## Use Description as Summary {#description}

You might want your description in the `description` variable of the post front matter as the summary.

You may add the `<!--more-->` summary divider at the start of the post. Keep content that comes before the summary divider empty. Then **LoveIt** theme will use your description as the summary.

## Priority Order of Summary Selection {#priority}

Because there are multiple ways in which a summary can be specified it is useful to understand the order. It is as follows:

1. If there is a `<!--more-->` summary divider present in the post with content before it, the text up to the divider will be provided as per the manual summary split method.
2. Otherwise, if there is a summary variable in the post front matter, the value of the variable will be provided as per the front matter summary method.
3. Otherwise, if there is no `<!--more-->` summary divider, the text at the start of the post will be provided as per the automatic summary split method.
4. If the summary is still empty (for example, a `<!--more-->` divider with no content before it and no `summary` in the front matter), the `description` will be used as the summary.

In other words, the `description` is only a fallback: a `summary` in the front matter takes precedence over it, even if the post starts with an empty `<!--more-->` divider.

{{< admonition >}}
It is not recommended to include rich text block elements in the summary, which will cause typographic errors. Such as code blocks, pictures, tables, etc.
{{< /admonition >}}
