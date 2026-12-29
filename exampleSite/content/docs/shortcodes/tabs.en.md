---
weight: 405
title: "tabs"
description: "Organize alternative content variants into synchronized, switchable tabs."
---

{{< version 1.0.0 >}}

The `tabs` shortcode shows versions of the same content in tabs, such as the commands for each operating system. Each `tab` shortcode in it is a tab.

*The content of a tab supports Markdown and other shortcodes.*

The `tabs` shortcode has the following named parameters:

* **group** *[optional]*

    Tabs with the same `group` on a page switch together to the tab with the same title.

* **label** *[optional]*

    Name of the tabs for screen readers.

The `tab` shortcode has the following named parameters:

* **title** *[required]* (**first** positional parameter)

    Title of the tab, different from the others in the same `tabs`.

* **open** *[optional]* (**second** positional parameter)

    Whether the tab is selected at first, by default the first one is.

Example `tabs` input:

````markdown
{{</* tabs group="os" label="Operating system" */>}}
{{</* tab "macOS" */>}}
```bash
brew install hugo
```
{{</* /tab */>}}
{{</* tab title="Windows" open=true */>}}
```powershell
winget install Hugo.Hugo.Extended
```
{{</* /tab */>}}
{{</* tab "Linux" */>}}
Download a package from the [release page](https://github.com/gohugoio/hugo/releases), or use Snap:

```bash
sudo snap install hugo
```
{{</* /tab */>}}
{{</* /tabs */>}}
````

The rendered output looks like this:

{{< tabs group="os" label="Operating system" >}}
{{< tab "macOS" >}}
```bash
brew install hugo
```
{{< /tab >}}
{{< tab title="Windows" open=true >}}
```powershell
winget install Hugo.Hugo.Extended
```
{{< /tab >}}
{{< tab "Linux" >}}
Download a package from the [release page](https://github.com/gohugoio/hugo/releases), or use Snap:

```bash
sudo snap install hugo
```
{{< /tab >}}
{{< /tabs >}}

Other tabs with the same `group` switch with them:

{{< tabs group="os" label="Operating system" >}}
{{< tab "macOS" >}}
Run `hugo version` in **Terminal**.
{{< /tab >}}
{{< tab title="Windows" open=true >}}
Run `hugo version` in **PowerShell**.
{{< /tab >}}
{{< tab "Linux" >}}
Run `hugo version` in a **shell**.
{{< /tab >}}
{{< /tabs >}}

Keep in mind:

* Place all the content of `tabs` in `tab` shortcodes, otherwise the build fails.
* Headings in a tab are not in the table of contents, and footnotes do not work there.
* When tabs have the same heading, give each its own ID, such as `### Install {#install-linux}`.
* Other shortcodes in a tab need `markup.goldmark.renderer.unsafe = true`.
* Use `{{</* tabs */>}}`, not `{{%/* tabs */%}}`.
* Place examples of shortcode syntax (`{{</*/* name */*/>}}`) outside tabs, otherwise the shortcodes in them run.
