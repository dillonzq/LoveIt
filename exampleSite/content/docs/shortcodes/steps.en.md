---
weight: 406
title: "steps"
description: "Number headings inside a block to display a sequence of steps."
---

{{< version 1.0.0 >}}

The `steps` shortcode numbers headings inside it as sequential steps. By default, each level-3 heading is a step, while other heading levels remain unnumbered.

The `steps` shortcode accepts these named parameters:

* **level** *[optional]* (**first** positional parameter)

    Heading level treated as steps, from `2` to `6`. Defaults to `3`.

* **start** *[optional]*

    Starting step number (`0` to `99`) or letter (`a` to `z`). Defaults to `1`.

* **style** *[optional]*

    Marker style: filled circle (`solid`) or hollow circle (`outline`). Defaults to `solid`, or `outline` when nested inside another `steps` block.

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

* Nest steps at most two levels deep; deeper nesting gets cramped on phones.
* Use `{{%/* steps */%}}`, not `{{</* steps */>}}`, at the top level (otherwise Markdown is not rendered). Inside another `steps`, `tab`, or `admonition`, use `{{</* steps */>}}` instead.
* Set `markup.goldmark.renderer.unsafe = true`, or step numbers disappear and nested shortcode output is lost.
* Leave a blank line after nested shortcodes inside steps so following Markdown renders properly.
* If steps inside a `tab` or `admonition` duplicate a heading elsewhere on the page, give each a unique ID such as `### Install {#install-linux}`.
* Step numbers do not appear in the table of contents, RSS feeds, or Markdown output; reference steps by heading rather than number.
* Keep non-step text outside `steps`. If a post starts with steps, place `<!--more-->` before them.
