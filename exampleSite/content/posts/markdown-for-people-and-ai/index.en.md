---
title: "Markdown: Written for People, Read by AI"
date: 2026-12-31T09:00:00+08:00
lastmod: 2026-12-31T09:00:00+08:00
draft: false
author: "Dillon"
description: "The Markdown syntax bloggers use most, where it came from, why AI tools use it too, and how to have LoveIt output Markdown and llms.txt."
images: []
resources:
- name: "featured-image"
  src: "featured-image.png"

tags: ["Markdown", "AI"]
categories: ["Markdown"]
---

If you have ever pasted a paragraph into a rich-text editor and ended up with three font sizes, you know why many bloggers prefer Markdown. It is plain text with a few marks for headings, links, and lists. You can read it in any editor, and it converts to clean HTML.

Language models and coding agents now read and write a lot of Markdown too. This post covers where it came from, the syntax you need day to day, why AI tools use it, and how LoveIt publishes a Markdown version of each page.

<!--more-->

## The Origin of Markdown {#origin}

John Gruber released Markdown in 2004 with Aaron Swartz; version 1.0.1 is dated December 17, 2004. Writing the same post in HTML means wrapping every paragraph in `<p>` and every list item in `<li>`. On the [original project page](https://daringfireball.net/projects/markdown/), Gruber put readability first: a Markdown file should look fine published straight as plain text, without looking marked up with tags or formatting codes. Much of the syntax comes from plain-text email habits, like asterisks for emphasis and `>` for quotes.

The first write-up left edge cases open, and parsers handled them differently. Starting in 2014, John MacFarlane, Jeff Atwood, and others built [CommonMark](https://spec.commonmark.org/0.31.2/), an unambiguous spec backed by a test suite; version 0.31.2 arrived on January 28, 2024.

[GitHub Flavored Markdown (GFM)](https://github.github.com/gfm/) extends CommonMark as a strict superset, adding tables, task lists, strikethrough, autolinks, and filtering for certain raw HTML tags. In March 2016, [RFC 7763](https://www.rfc-editor.org/rfc/rfc7763) registered `text/markdown` as an official media type for HTTP headers and content negotiation.

Hugo uses Goldmark, which follows CommonMark and enables tables, task lists, strikethrough, autolinks, and footnotes by default, so everything below works without setup.

## Common Syntax {#syntax}

The syntax below covers most posts. Each section shows the source first and the result under it, except headings and images, which show source only.

### Headings {#headings}

Start a line with one to six `#` signs and a space for `<h1>` through `<h6>`. Themes usually reserve `<h1>` for the post title, so start body sections at `##` and step down in order. Jumping from `##` straight to `####` breaks the table of contents and confuses screen-reader users who navigate by headings.

In Goldmark, append `{#custom-id}` to keep a stable anchor ID even if you rename the heading later:

```markdown
## Saturday Trail Plan {#trail-plan}
### Morning Route
#### Backup Café
```

### Paragraphs and Line Breaks {#paragraphs}

Newcomers often press Enter, preview the page, and find both lines still joined. Consecutive lines merge into one paragraph; **a blank line starts a new paragraph**.

To break a line inside one paragraph, say for an address or short verse, end it with a backslash `\` (or two trailing spaces). Trailing spaces are invisible, and many editors strip them on save. At least you can see a backslash.

```markdown
Meet at the ferry dock at 8:15 a.m.,\
or at the corner bakery if rain starts early.

Leave a blank line, and a new paragraph begins.
```

Meet at the ferry dock at 8:15 a.m.,\
or at the corner bakery if rain starts early.

Leave a blank line, and a new paragraph begins.

### Emphasis {#emphasis}

Wrap text in `*` for italics, `**` for bold, and `~~` for strikethrough, and combine them when needed. Go easy on bold: once half a paragraph is bold, nothing stands out.

```markdown
Keep Saturday *unhurried*, **pack a light jacket**, forget the ~~5 a.m. hike~~, and skip the ~~**portable espresso machine**~~.
```

Keep Saturday *unhurried*, **pack a light jacket**, forget the ~~5 a.m. hike~~, and skip the ~~**portable espresso machine**~~.

### Lists {#lists}

Use `-`, `*`, or `+` plus a space for unordered lists, and a number with a period for ordered lists. Nest an item by indenting it to where its parent's text starts. GFM adds task lists with `- [x]` and `- [ ]`.

```markdown
- Daypack basics
  - Power bank and cable
  - Fold-up rain shell
- Extra dry socks

1. Check the tide chart Friday night
2. Save the trail map offline
3. Lock the back door

- [x] Book the ferry tickets
- [ ] Charge the camera battery
```

- Daypack basics
  - Power bank and cable
  - Fold-up rain shell
- Extra dry socks

1. Check the tide chart Friday night
2. Save the trail map offline
3. Lock the back door

- [x] Book the ferry tickets
- [ ] Charge the camera battery

### Links {#links}

Write inline links as `[text](url)`, add an optional hover title in quotes after the URL, jump to a same-page heading with `#heading-id`, or wrap a bare URL in angle brackets. Make the link text say where it leads. A page full of "click here" tells nobody anything.

```markdown
- Basic link: [CommonMark spec](https://spec.commonmark.org/0.31.2/)
- With a title: [Markdown overview](https://daringfireball.net/projects/markdown/ "John Gruber's original documentation")
- Heading link: jump back to [The Origin of Markdown](#origin)
- Angle-bracket URL: <https://www.rfc-editor.org/rfc/rfc7763>
```

- Basic link: [CommonMark spec](https://spec.commonmark.org/0.31.2/)
- With a title: [Markdown overview](https://daringfireball.net/projects/markdown/ "John Gruber's original documentation")
- Heading link: jump back to [The Origin of Markdown](#origin)
- Angle-bracket URL: <https://www.rfc-editor.org/rfc/rfc7763>

### Images {#images}

Images use link syntax with a leading exclamation mark: `![alt text](path "optional title")`. The text in brackets is the `alt` text, so don't leave it empty or just type "screenshot". It appears when the image fails to load, and screen readers and text-only tools rely on it.

```markdown
![Wooden trail sign at a foggy pine ridge](morning-trail.jpg "North ridge trailhead")
```

### Blockquotes {#blockquotes}

Start lines with `>` to quote a source, set off an aside, or pull out a reminder. Stacking `>>` nests quotes, though past two levels it starts to look like a forwarded email chain.

```markdown
> Fog rolls over the ridge fast after 4 p.m., so aim for the lower loop before dusk.
>
> > The last ferry back leaves at 7:30 p.m., and there is no bridge.
```

> Fog rolls over the ridge fast after 4 p.m., so aim for the lower loop before dusk.
>
> > The last ferry back leaves at 7:30 p.m., and there is no bridge.

### Code {#code}

Wrap inline code in single backticks, like `` `hugo server` ``, or double backticks if the snippet itself contains one. Multi-line blocks use a three-backtick fence plus a language name for syntax highlighting.

To show a fenced block inside another, give the outer fence four backticks:

````markdown
Enable Markdown output in `hugo.toml`:

```toml
[outputs]
  page = ["HTML", "markdown"]
```
````

Enable Markdown output in `hugo.toml`:

```toml
[outputs]
  page = ["HTML", "markdown"]
```

### Tables {#tables}

There is no need to line up every `|` with spaces. As long as pipes separate the cells and a row of hyphens sits under the header, ragged source renders fine.

Colons in that separator row set alignment: plain `---` (or `:---`) aligns left, colons on both sides (`:---:`) center, and a colon on the right (`---:`) aligns right, which suits numbers.

```markdown
| Stop | Activity | Minutes |
| :--- | :---: | ---: |
| North ridge | Loop trail | 150 |
| Harbor café | Lunch break | 60 |
| South cove | Walk to the dock | 90 |
```

| Stop | Activity | Minutes |
| :--- | :---: | ---: |
| North ridge | Loop trail | 150 |
| Harbor café | Lunch break | 60 |
| South cove | Walk to the dock | 90 |

### Footnotes {#footnotes}

Footnotes are for asides that would interrupt a sentence. Put `[^label]` inline and define `[^label]: note text` elsewhere in the file. Labels cannot have spaces and need not be numbers. Goldmark numbers footnotes sequentially from 1 at the bottom of the page, so adding or dropping one never forces renumbering.

```markdown
Take the west fork after the bridge[^fork].

[^fork]: Longer than the east fork, but shaded most of the way.
```

Take the west fork after the bridge[^fork].

[^fork]: Longer than the east fork, but shaded most of the way.

## Markdown and AI {#ai}

### Document Structure and Token Count {#structure}

Open "View Page Source" on a blog post and you will find the writing somewhere among navigation bars, sidebars, CSS classes, and scripts. Give a model the raw HTML and much of its context window goes to those. Strip out every tag and you lose the headings, list levels, table columns, and code boundaries.

Markdown keeps that structure in a few characters. On February 12, 2026, Cloudflare reported in [Markdown for Agents](https://blog.cloudflare.com/markdown-for-agents/) that one of its blog posts took 16,180 tokens as HTML and 3,150 as Markdown, 80% fewer. That is a single page; the saving depends on how heavy a site's HTML template is relative to its body text.

### Instruction Files for Coding Agents {#agent-files}

If you use a coding agent on a blog or codebase, you don't want to explain the folder layout and style rules in every chat. You can write them down in Markdown files in the repository for the tool to read:

- [`AGENTS.md`](https://agents.md/) is an open format, a README for coding agents, stewarded by the Agentic AI Foundation under the Linux Foundation.
- `CLAUDE.md` holds persistent project instructions for Claude Code.
- [`SKILL.md`](https://agentskills.io/) pairs YAML front matter with Markdown to define a reusable skill and its procedure.

A short `AGENTS.md` for a Hugo blog repository might look like this:

```markdown
# AGENTS.md

## Commands
- Local preview: `hugo server`
- Production build check: `hugo --gc --minify`

## Content Layout
- Posts live in `content/posts/<slug>/` with `index.en.md` and `index.zh-cn.md`.
- Keep post images in the same page bundle and link them with relative paths.

## Style Rules
- Start body headings at `##` and assign explicit English IDs in Chinese posts.
- Verify external links, dates, and version numbers against primary sources.
```

Keep these files short, and give commands that run, exact paths, and rules that can be checked. "Write clean posts" won't help.

### llms.txt and Content Negotiation {#for-websites}

On September 3, 2024, Jeremy Howard published the [`llms.txt` proposal](https://llmstxt.org/): a Markdown file at the site root listing pages worth reading and linking to their Markdown versions. It is still a proposal, not a standard, and adding one does not guarantee that AI companies or search engines will read or follow it.

HTTP content negotiation is another route: a client sends `Accept: text/markdown`, and a server that supports it returns Markdown at the same URL.

### Writing Tips {#writing-tips}

You do not need a separate style for machines. What helps a tired reader usually helps a model too:

| Habit | Why it helps people and models |
| :--- | :--- |
| Descriptive headings, no skipped levels | Shows what the post covers, and lets tools find the right section |
| Link text that names the destination | Nobody has to guess from nearby text |
| Language tags on code fences | Turns on syntax highlighting and tells tools what language it is |
| Meaningful `alt` text on images | Describes the image to screen readers and text-only tools |
| Tables only for tabular data | Layout tables have rows and columns that mean nothing |
| Fact-check AI-drafted text | Tidy Markdown can still be wrong; verify every claim, quote, and URL |

## Markdown Support in LoveIt {#in-loveit}

LoveIt can publish a Markdown version of every page, and an `llms.txt`:

- With `page = ["HTML", "markdown"]` under `[outputs]`, an `index.md` appears beside the `index.html` of each page. The theme's own shortcodes convert to Markdown too.
- Enable `linkToMarkdown` in `[params.page]` to show a "Read Markdown" link in the footer.
- `llms.txt` lists the pages of the site, and `llms-full.txt` joins their text into one file.

See [Markdown Output and llms.txt](/docs/configuration/markdown-and-llms/) for the setup.

The theme also supports some [extended syntax](/docs/content/markdown/#extended-markdown-syntax), such as GitHub-style [alerts](/docs/content/markdown/#alerts). In the source an alert is a blockquote. Rendered, it looks like this:

> [!TIP]
> Click "Read Markdown" in the footer to see the Markdown version of this post.
