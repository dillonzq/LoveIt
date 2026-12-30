---
weight: 417
title: "typeit"
description: "Animate text, headings, or code blocks with a typing effect."
---

The `typeit` shortcode adds typing animation to text or code blocks.

The `typeit` shortcode accepts these named parameters:

* **tag** *[optional]*

    Wrapper HTML tag. Defaults to `div`.

* **class** *[optional]*

    Extra CSS class name(s) added to the wrapper element.

* **code** *[optional]*

    Code language for syntax highlighting; see [Code Content](#code-content).

* **code-link** *[optional]*

    Requires `code`. Renders `[text](url)` inside highlighted tokens (such as comments or strings) as clickable links.

* **group** *[optional]*

    Group name whose elements type sequentially; see [Group Content](#group-content).

## Simple Content {#simple-content}

Simple `Markdown` content is supported, **without** rich block elements such as images.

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

You can also specify a custom **HTML tag**.

Example with `h4`:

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

Pass `code` with a language name to syntax-highlight code content.

Example with `code`:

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

Typing animations start simultaneously by default. Assign the same `group` name to play a sequence of `typeit` blocks one after another.

Example with `group`:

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
