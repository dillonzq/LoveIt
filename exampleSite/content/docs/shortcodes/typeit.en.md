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

* **code-link** {{< version 1.0.0 deleted >}}

    Remove it, and put links [outside the code](/docs/upgrade/from-0-4/#typeit).

* **group** *[optional]*

    Group name. Blocks in the same group are typed one after another; see [Group Content](#group-content).

## Simple Content {#simple-content}

Supports simple `Markdown` content, but **not** rich block elements such as images.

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

By default, all typing animations start at the same time. To play several `typeit` blocks one after another, give them the same `group` name.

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
