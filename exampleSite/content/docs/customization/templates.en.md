---
weight: 502
title: "Templates"
description: "Inject custom HTML into head, content, and footer slots using partials in layouts/_partials/custom/."
---

{{< version 1.0.0 >}}

To add your own HTML to the pages without copying a template of the theme, create any of these files in `layouts/_partials/custom/` of **your project root directory**:

| File | Where its content goes | Pages | Use cases |
|:---- |:---------------------- |:----- |:--------- |
| `head-end.html` | At the end of `<head>` | All pages except redirects | Analytics or chat scripts that the theme does not include, extra `<meta>` tags |
| `content-begin.html` | After the table of contents, right before the content | Posts and other single pages, [landing pages](/docs/content/home-and-landing/#landing-pages) | Notices about outdated posts, announcements, introductions to a series |
| `content-end.html` | Right after the content, before the license and tags of a post | The same | Donation buttons, QR codes, related posts |
| `footer-begin.html` | At the start of the footer, before `params.footer.custom` | Pages with a footer | Links to other sites, badges, content that depends on the page. For one fixed line, `params.footer.custom` is enough |

The blue parts show where they go in a post:

{{< style `
display: grid;
gap: 0.75rem;
max-width: 30rem;
margin: 1rem 0;
color: var(--global-font-secondary-color);
font-size: 0.875rem;
div { display: grid; gap: 0.5rem; padding: 0.75rem; background-color: var(--code-background-color); border-radius: 0.5rem; }
div div, p, span { margin: 0; padding: 0.375rem 0.75rem; background-color: var(--global-background-color); border-radius: 0.375rem; }
div div { padding-bottom: 0.75rem; }
div div span { padding: 0; }
p::after { content: ""; display: block; height: 3.5rem; margin: 0.5rem 0; background: repeating-linear-gradient(var(--table-thead-color) 0 0.5rem, transparent 0.5rem 1rem); }
b { padding: 0.375rem 0.75rem; color: var(--single-link-color); font-family: var(--code-font-family); background-color: var(--admonition-note-background-color); border: 1px dashed; border-radius: 0.375rem; }
` >}}
<div>&lt;head&gt;
  <span>title, meta tags</span>
  <b>head-end.html</b>
</div>
<div>&lt;body&gt;
  <span>header</span>
  <span>post title, table of contents</span>
  <b>content-begin.html</b>
  <p>content</p>
  <b>content-end.html</b>
  <span>license, tags, comments</span>
  <div>footer
    <b>footer-begin.html</b>
    <span>params.footer.custom, copyright</span>
  </div>
</div>
{{< /style >}}

These files are [Hugo templates](https://gohugo.io/templates/introduction/) and get the current page as `.`. For example, this `content-begin.html` warns about posts published over a year ago:

```go-html-template
{{ if and (eq .Type "posts") .PublishDate (lt .PublishDate (now.AddDate -1 0 0)) }}
  <div class="content">
    {{ .RenderString (dict "display" "block") "> [!WARNING]\n> This post was published over a year ago and may be outdated." }}
  </div>
{{ end }}
```

And this `head-end.html` loads a script, which `defer` runs once the page is parsed:

```html
<script defer src="https://example.com/widget.js" data-id="my-site"></script>
```

* `<div class="content">` gives your HTML the styles of the content, which admonitions need. Leave it out for buttons and other elements with styles of their own.
* The home page and sections have no `content-begin.html` and `content-end.html`, unless they are landing pages: write in their `_index.md` instead. A section that only shows its content can use the layout of single pages, with `layout: single` in its `_index.md`, or under `cascade` for its subsections and pages too.
* Font Awesome icons such as `<i class="fas fa-heart"></i>` become inline SVG in all files but `head-end.html`. For those with modifiers such as `fa-spin` or attributes such as `title`, set `fontawesomeCSS = true` in `[params.page]`.
* The lightbox only opens images of the content, and Mermaid diagrams, formulas and the like may not work in `footer-begin.html`. Give your headings IDs that the content does not use.
* Search, RSS feeds and Markdown output leave this content out.
* [Cookie consent](/docs/configuration/analytics-and-consent/#cookie-consent) does not cover scripts you add here. With a [Content-Security-Policy](/docs/configuration/cdn-and-csp/#csp), allow their sources.
* If your site has its own copy of `baseof.html`, `single.html`, `posts/single.html` or `_partials/footer.html`, add the calls of these files from the theme's version.
