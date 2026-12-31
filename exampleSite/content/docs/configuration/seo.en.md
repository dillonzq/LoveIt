---
weight: 207
title: "SEO and Sharing"
description: "Control crawler indexing, robots.txt, JSON-LD structured data, and social sharing images."
---

Control search engine indexing, customize JSON-LD structured data, and pick images for social sharing cards.

## Search Engines and robots.txt {#robots}

{{< version 0.4.3 >}}

Outside `production` (such as staging built with `hugo --environment staging` — see [Hugo environments](https://gohugo.io/methods/hugo/environment/)), every page and alias redirect adds `<meta name="robots" content="noindex, nofollow">`.
This keeps preview deployments out of search results.
Deploy only `production` builds publicly. Hugo uses `production` by default.

{{< admonition warning "Search engines must be able to crawl the pages" >}}
Crawlers see `noindex` only if they can fetch the page.
The theme's `robots.txt` allows crawling in all environments; blocking a page with `Disallow` can still leave its URL in search results.
To keep a preview private, add authentication on your host. `noindex` only keeps pages out of search results; anyone can still open them.
Meta tags do not cover files like images or PDFs. For those, send an `X-Robots-Tag: noindex` HTTP header.
{{< /admonition >}}

In `production`, setting `hiddenFromSearchEngines: true` in front matter adds `<meta name="robots" content="noindex">`.
It also removes the page from `sitemap.xml` and from its translations' `hreflang` links.
Set `hiddenFromSearchEngines = true` in `[params.page]` to hide all pages by default, and `hiddenFromSearchEngines: false` in front matter to opt individual pages back in.
Setting `sitemap.disable: true` removes a page's own entry from `sitemap.xml`, though Hugo may still list it as a translation alternate.

With `enableRobotsTXT = true`, `robots.txt` allows all crawlers.
In `production`, it also links the sitemap at `baseURL` using the `filename` in [sitemap configuration](https://gohugo.io/configuration/sitemap/) (default `sitemap.xml`).
Crawlers read `robots.txt` only at the host root. If `baseURL` includes a subpath (such as `https://example.org/project/`), place the rules and `Sitemap` line in the root `robots.txt`.
To customize rules or drop `Sitemap`, copy `layouts/robots.txt` from the theme into your project's `layouts/robots.txt`.

## Structured data {#structured-data}

{{< version 0.4.5 >}}

Every page except 404 outputs a [JSON-LD](https://json-ld.org/) `@graph`:

* Site author (`params.author`) as `Person`, and `WebSite`
* The page itself and its breadcrumbs (omitted on the home page)
* `BlogPosting` for posts

Posts are the pages in `content/posts` and those with `type: posts` or `type: post`, except landing and [documentation](/docs/content/documentation/) pages. Only they are `article` in Open Graph; other pages are `website`.

Nodes reference each other by `@id`, linking all pages to the site author.
Home, section, taxonomy, and term pages use `CollectionPage` (with posts listed as `ItemList` on home, section, and term pages).
[Landing pages](/docs/content/home-and-landing/#landing-pages) and custom [home templates](/docs/content/home-and-landing/#home-template) without posts use `WebPage`.
The `Person` image uses `params.author.avatar`, falling back to the home profile avatar when enabled.
Posts with Markdown [output format](https://gohugo.io/configuration/output-formats/) link their Markdown as a `MediaObject`.

Non-post pages default to `WebPage`. Set `seo.schemaType` in front matter to another type (such as `AboutPage`, `ContactPage`, or `ProfilePage`). It has no effect on posts or list pages and prints a warning there. `ProfilePage` represents the site author.

Use `seo.schema` in front matter to append custom nodes to the graph. On non-post pages, the first node becomes the main entity unless one exists (`ProfilePage` uses the author; lists use `ItemList`).
Nodes without `@id` receive the page URL plus `#schema-1`, `#schema-2`, and so on. To reference the site author, use the site root URL plus `#person`:

```toml
+++
title = "My App"
[[seo.schema]]
"@type" = "SoftwareApplication"
name = "My App"
applicationCategory = "DeveloperApplication"
operatingSystem = "Web browser"
sameAs = ["https://github.com/me/my-app"]
author = { "@id" = "https://example.com/#person" }
+++
```

{{< admonition warning >}}
`seo.schema` must be a list (`[[seo.schema]]` in TOML or `schema: [...]` under `seo:` in YAML). Hugo lowercases front matter map keys, whereas schema.org keys like `sameAs` are case-sensitive. A map or single value triggers a warning.
{{< /admonition >}}

## Images for social sharing and structured data {#social-images}

{{< version 0.4.1 changed >}}

Social share cards and structured data pick the first available image in this order:

1. `seo.images` in front matter
2. `images` in front matter
3. Featured image: `featured-image` resource or `featuredImage`, then `featured-image-preview` resource or `featuredImagePreview`
4. A bundle image whose filename contains `feature`, `cover`, or `thumbnail`
5. `params.page.seo.images`, then `params.images`, then `params.seo.image` in site configuration

Each entry can be a page resource, a path under `assets/` or `static/`, or a URL.
SVG images are skipped in Open Graph and Twitter Cards because social networks do not display them.

[Troubleshoot share images, Bluesky buttons, and PDF links](/docs/troubleshooting/#sharing-and-files).
