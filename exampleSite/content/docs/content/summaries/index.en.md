---
weight: 303
title: "Content Summaries"
description: "Control post summaries with automatic splitting, manual dividers, front matter, or descriptions."
lightbox: true
---

LoveIt displays post summaries on the home page. Hugo can generate them in four ways.

![Summary Preview](summary.png "Summary Preview")

## Automatic Summary Splitting {#automatic}

By default, Hugo takes the first 70 words as the summary.

Change the length with `summaryLength` in [site configuration](/docs/configuration/reference/).

For Chinese, Japanese and Korean (CJK) content, set `hasCJKLanguage` to `true` in [site configuration](/docs/configuration/reference/) so word counting works properly.

## Manual Summary Splitting {#manual}

Insert `<!--more-->` where you want the summary to end. Everything before it becomes the summary.

{{< admonition >}}
Type `<!--more-->` in lowercase with no spaces.
{{< /admonition >}}

## Front Matter Summary {#front-matter-summary}

To write a summary separate from the opening text, set `summary` in front matter.

## Use Description as Summary {#description}

To use the front matter `description` as the summary, put `<!--more-->` at the very start of the body with nothing before it.

## Priority Order of Summary Selection {#priority}

Hugo resolves summaries in this order:

1. Text before a `<!--more-->` divider, if present and non-empty.
2. Front matter `summary`, if set.
3. Automatic splitting (first 70 words) if there is no `<!--more-->` divider.
4. Front matter `description` if the summary is still empty (for example, an empty leading `<!--more-->` with no `summary`).

`description` is only a fallback: front matter `summary` always overrides it, even with an empty leading `<!--more-->`.

{{< admonition >}}
Avoid block elements (code blocks, images, tables) in summaries, as they can break layout.
{{< /admonition >}}
