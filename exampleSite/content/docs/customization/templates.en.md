---
weight: 502
title: "Templates"
description: "Inject custom HTML into head, content, and footer slots using partials in layouts/_partials/custom/."
---

{{< version 1.0.0 >}}

To add custom HTML without copying theme templates, create any of these files in `layouts/_partials/custom/` under **your project root**:

| File | Insertion point | Pages | Use cases |
|:---- |:--------------- |:----- |:--------- |
| `head-end.html` | End of `<head>` | All pages except redirects | Analytics or chat scripts not built into the theme, extra `<meta>` tags |
| `content-begin.html` | After the table of contents, right before the content | Posts, other single pages, [documentation](/docs/content/documentation/), [landing pages](/docs/content/home-and-landing/#landing-pages) | Outdated-post notices, announcements, series introductions |
| `content-end.html` | Right after the content, before the license and tags | Same as above | Donation buttons, QR codes, related posts |
| `footer-begin.html` | Start of the footer, before `params.footer.custom` | Pages with a footer | Links, badges, or page-specific content. For one fixed line, `params.footer.custom` is enough |

The blue boxes show where each partial appears in a post:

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

These files are [Hugo templates](https://gohugo.io/templates/introduction/) with the current page as `.`. For example, this `content-begin.html` warns when a post is over a year old:

```go-html-template
{{ if and (eq .Type "posts") .PublishDate (lt .PublishDate (now.AddDate -1 0 0)) }}
  <div class="content">
    {{ .RenderString (dict "display" "block") "> [!WARNING]\n> This post was published over a year ago and may be outdated." }}
  </div>
{{ end }}
```

This `head-end.html` loads a script with `defer`, running it once the page is parsed:

```html
<script defer src="https://example.com/widget.js" data-id="my-site"></script>
```

* `<div class="content">` applies content styles, which admonitions need. Omit it for elements with their own styles, such as buttons.
* The home page and regular section pages omit `content-begin.html` and `content-end.html` unless they are landing pages; write in their `_index.md` instead. Documentation sections include both. A regular section that displays only its own content can use `layout: single` in `_index.md` (or under `cascade` for subsections and pages too).
* [Icons](/docs/shortcodes/icon/#other-libraries) like `<i class="lucide:heart"></i>` become inline SVG in all slots except `head-end.html`. Other attributes, such as `title` or `style`, prevent this; set them on an element around the icon.
* The lightbox opens only images inside the content. Mermaid diagrams, math formulas, and similar features may not work in `footer-begin.html`. Give custom headings IDs that do not conflict with the content.
* Search, RSS feeds, and Markdown output exclude these partials.
* [Cookie consent](/docs/configuration/analytics-and-consent/#cookie-consent) does not cover scripts added here. If you use a [Content-Security-Policy](/docs/configuration/cdn-and-csp/#csp), allow their sources.
* If your site overrides `baseof.html`, `_partials/landing.html`, `_partials/single/page.html`, or `_partials/footer.html`, copy these partial calls from the theme's version.
* If your site has its own layout for posts or documentation pages, copy the `paginate` block of the theme's version. It sets the previous and next pages, for the links in the page and in `<head>`. The page tree and breadcrumbs of documentation pages need it too.
