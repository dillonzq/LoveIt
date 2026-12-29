---
weight: 406
title: "steps"
description: "Number headings inside a block to display a sequence of steps."
---

{{< version 1.0.0 >}}

The `steps` shortcode numbers the headings in it, for instructions to follow one by one. Each level 3 heading is a step. Headings of other levels have no number.

The `steps` shortcode has the following named parameters:

* **level** *[optional]* (**first** positional parameter)

    Level of the headings that are steps, from `2` to `6`, by default `3`.

* **start** *[optional]*

    Number of the first step, from `0` to `99`. A letter from `a` to `z` numbers the steps with letters. The default value is `1`.

* **style** *[optional]*

    Look of the numbers, in a filled circle (`solid`) or a hollow one (`outline`). The default value is `solid`, and `outline` for steps in other steps.

Example `steps` input:

````markdown
{{%/* steps */%}}

### Install Hugo

Download the **extended** edition of Hugo from its [releases](https://github.com/gohugoio/hugo/releases), then check the version:

```bash
hugo version
```

### Create a site

{{</* steps 4 */>}}

#### Start a project

```bash
hugo new site my-site
```

#### Set up a Git repository

Run `git init` in the root of the project.

{{</* /steps */>}}

### Preview the site

Run `hugo server` and open `http://localhost:1313/`.

{{</* admonition tip */>}}
The page reloads when you save a file.
{{</* /admonition */>}}

{{%/* /steps */%}}
````

The rendered output looks like this:

{{% steps %}}

### Install Hugo

Download the **extended** edition of Hugo from its [releases](https://github.com/gohugoio/hugo/releases), then check the version:

```bash
hugo version
```

### Create a site

{{< steps 4 >}}

#### Start a project

```bash
hugo new site my-site
```

#### Set up a Git repository

Run `git init` in the root of the project.

{{< /steps >}}

### Preview the site

Run `hugo server` and open `http://localhost:1313/`.

{{< admonition tip >}}
The page reloads when you save a file.
{{< /admonition >}}

{{% /steps %}}

Steps that start at a given number and look different:

```markdown
{{%/* steps start="a" style="outline" */%}}

### Build the site

### Upload the `public` directory

{{%/* /steps */%}}
```

The rendered output looks like this:

{{% steps start="a" style="outline" %}}

### Build the site

### Upload the `public` directory

{{% /steps %}}

Keep in mind:

* Nest steps at most two levels deep. Deeper ones are narrow on phones.
* Use `{{%/* steps */%}}`, not `{{</* steps */>}}`, otherwise the Markdown in it is not rendered. It is the other way round in another `steps`, a `tab` or an `admonition`: use `{{</* steps */>}}` there.
* Set `markup.goldmark.renderer.unsafe = true`, otherwise the steps have no numbers and the content of other shortcodes in them is lost.
* Leave a blank line after other shortcodes in the steps, otherwise the Markdown right after them is not rendered.
* When steps in a `tab` or an `admonition` have the same heading as others on the page, give each its own ID, such as `### Install {#install-linux}`.
* The numbers are not in the table of contents, RSS feeds and Markdown output, so refer to a step by its heading, not its number.
* Place text that belongs to no step outside `steps`. If a post begins with steps, add `<!--more-->` before them.
