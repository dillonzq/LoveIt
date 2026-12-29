---
weight: 405
title: "tabs"
description: "Organize alternative content variants into synchronized, switchable tabs."
---

{{< version 1.0.0 >}}

The `tabs` shortcode groups alternative versions of content into tabs, such as commands per operating system. Each nested `tab` defines one tab.

*Tab content supports Markdown and other shortcodes.*

The `tabs` shortcode accepts these named parameters:

* **group** *[optional]*

    Tabs with the same `group` on a page synchronize and switch together to matching titles.

* **label** *[optional]*

    Accessible label for screen readers.

The `tab` shortcode accepts these named parameters:

* **title** *[required]* (**first** positional parameter)

    Tab title. Must be unique within the same `tabs` block.

* **open** *[optional]* (**second** positional parameter)

    Selects this tab initially. Defaults to selecting the first tab.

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

* Place all content inside `tab` shortcodes; content directly inside `tabs` fails the build.
* Headings inside tabs are excluded from the table of contents, and footnotes do not work there.
* If tabs share the same heading text, give each a unique ID such as `### Install {#install-linux}`.
* Using other shortcodes inside a tab requires `markup.goldmark.renderer.unsafe = true`.
* Always write `{{</* tabs */>}}`, not `{{%/* tabs */%}}`.
* Keep escaped shortcode syntax examples (`{{</*/* name */*/>}}`) outside tabs, or Hugo will execute them.
