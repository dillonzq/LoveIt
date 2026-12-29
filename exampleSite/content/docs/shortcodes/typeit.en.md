---
weight: 416
title: "typeit"
description: "Animate text, headings, or code blocks with a typing effect."
---

The `typeit` shortcode provides typing animation.

Just insert your content in the `typeit` shortcode and that’s it.

The `typeit` shortcode has the following named parameters:

* **tag** *[optional]*

    HTML tag that wraps the typing content, default value is `div`.

* **class** *[optional]*

    Extra CSS class name(s) added to the typing element.

* **code** *[optional]*

    Code language used to highlight the content, see [Code Content](#code-content).

* **code-link** *[optional]*

    Only applies together with `code`. When enabled, a link written as `[text](url)` inside a highlighted token (such as a comment or string) is rendered as a clickable link.

* **group** *[optional]*

    Name of the group whose contents start typing in sequence, see [Group Content](#group-content).

## Simple Content {#simple-content}

Simple content is allowed in `Markdown` format and **without** rich block content such as images and more...

Example `typeit` input:

```markdown
{{</* typeit */>}}
This is a *paragraph* with **typing animation** and a [link](https://github.com/dillonzq/LoveIt)...
{{</* /typeit */>}}
```

The rendered output looks like this:

{{< typeit >}}
This is a *paragraph* with **typing animation** and a [link](https://github.com/dillonzq/LoveIt)...
{{< /typeit >}}

Alternatively, you can use custom **HTML tags**.

Example `typeit` input with `h4` tag:

```markdown
{{</* typeit tag=h4 */>}}
This is a *paragraph* with **typing animation** and a [link](https://github.com/dillonzq/LoveIt)...
{{</* /typeit */>}}
```

The rendered output looks like this:

{{< typeit tag=h4 >}}
This is a *paragraph* with **typing animation** and a [link](https://github.com/dillonzq/LoveIt)...
{{< /typeit >}}

## Code Content {#code-content}

Code content is allowed and will be highlighted by named parameter `code` for the type of code language.

Example `typeit` input with `code`:

```markdown
{{</* typeit code=java */>}}
public class HelloWorld {
    public static void main(String []args) {
        System.out.println("Hello World");
    }
}
{{</* /typeit */>}}
```

The rendered output looks like this:

{{< typeit code=java >}}
public class HelloWorld {
    public static void main(String []args) {
        System.out.println("Hello World");
    }
}
{{< /typeit >}}

## Group Content {#group-content}

All typing animations start at the same time by default.
But sometimes you may want to start a set of `typeit` contents in order.

A set of `typeit` contents with the same value of named parameter `group` will start typing animation in sequence.

Example `typeit` input with `group`:

```markdown
{{</* typeit group=paragraph */>}}
**First** this paragraph begins
{{</* /typeit */>}}

{{</* typeit group=paragraph */>}}
**Then** this paragraph begins
{{</* /typeit */>}}
```

The rendered output looks like this:

{{< typeit group=paragraph >}}
**First** this paragraph begins
{{< /typeit >}}

{{< typeit group=paragraph >}}
**Then** this paragraph begins
{{< /typeit >}}
