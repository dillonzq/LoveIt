---
weight: 207
title: "SEO and Sharing"
description: "Control crawler indexing, robots.txt, JSON-LD structured data, and social sharing images."
---

Control how search engines index your site, customize JSON-LD structured data, and choose images for social sharing cards.

## Search Engines and robots.txt {#robots}

{{< version 0.4.3 >}}

Outside the `production` [environment](https://gohugo.io/methods/hugo/environment/), for example a staging site built with `hugo --environment staging`,
every page and alias redirect has `<meta name="robots" content="noindex, nofollow">`,
so that search engines that crawl a preview deployment keep it out of their results.
Deploy only `production` builds as the public website. Hugo builds in the `production` environment by default.

{{< admonition warning "Search engines must be able to crawl the pages" >}}
A search engine only sees the `noindex` meta tag of a page it may crawl.
The `robots.txt` of the theme lets crawlers crawl every page, also outside the `production` environment; a `Disallow` rule for a page could leave its URL in search results.
A preview that must stay private needs a password or another kind of authentication on the host: `noindex` only keeps public pages out of search results.
The meta tag does not cover files such as images and PDFs either; for public files that must stay out of search results, have the host send an `X-Robots-Tag: noindex` header.
{{< /admonition >}}

In the `production` environment, a page with `hiddenFromSearchEngines: true` in its front matter has `<meta name="robots" content="noindex">` and is left out of `sitemap.xml`, including the `hreflang` alternates of its translations.
Set `hiddenFromSearchEngines = true` in `[params.page]` to hide every page by default, then `hiddenFromSearchEngines: false` in the front matter of a page to show it again.
A page with `sitemap.disable: true` in its front matter has no entry of its own in `sitemap.xml`, but it can still appear as an alternate of its translations, as in Hugo.

With `enableRobotsTXT = true`, `robots.txt` allows all crawlers.
In the `production` environment it also links the sitemap at the `baseURL`, named after the `filename` of the [sitemap configuration](https://gohugo.io/configuration/sitemap/) (`sitemap.xml` by default).
Crawlers only read `robots.txt` at the root of a host: when the `baseURL` has a path, such as `https://example.org/project/`, put the rules and the `Sitemap` line in the `robots.txt` at the root of the host instead.
To add your own rules, or to drop the `Sitemap` line when you turn off the sitemap, copy `layouts/robots.txt` of the theme to `layouts/robots.txt` in your project and edit it.

## Structured data {#structured-data}

{{< version 0.4.5 >}}

Every page except the 404 page has one [JSON-LD](https://json-ld.org/) `@graph` for search engines: the site author (`params.author`) as a `Person`, the `WebSite`,
the page itself, its breadcrumbs (except on the home page), and for a post a `BlogPosting`. The nodes name each other by `@id`, so search engines see the posts and pages of the site as the work of the same person.
The home page, sections, taxonomies and terms are a `CollectionPage`, but [landing pages](/docs/content/home-and-landing/#landing-pages) and a home page without posts from your own [template](/docs/content/home-and-landing/#home-template) are a `WebPage`; the home page, sections and terms name the posts of the page as an `ItemList`.
The image of the `Person` is `params.author.avatar`, or else the avatar of the home profile when it is enabled.
A post links its Markdown as a `MediaObject` when it has a Markdown [output format](https://gohugo.io/configuration/output-formats/).

A page that is no post is a `WebPage`; `seo.schemaType` in the front matter chooses another type, such as `AboutPage`, `ContactPage` or `ProfilePage`. It has no effect on a post or a list page, and prints a warning there.
A `ProfilePage` is about the site author.

`seo.schema` in the front matter adds nodes to the graph. On a page that is no post, the first one is the main entity of the page, unless the page has one already: a `ProfilePage` is about the site author, and a list has its `ItemList`.
A node without `@id` gets the URL of the page with `#schema-1`, `#schema-2` and so on. Write the `@id` of the site author, the root URL of the site with `#person`, to name it:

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
`seo.schema` must be a list, `[[seo.schema]]` in TOML or `schema: [...]` under `seo:` in YAML: Hugo writes the keys of a map in the front matter in lower case, and schema.org keys such as `sameAs` are case-sensitive. A map or a single value prints a warning.
{{< /admonition >}}

## Images for social sharing and structured data {#social-images}

{{< version 0.4.1 changed >}}

The images shown when a page is shared on social networks, and the images in its structured data,
come from the first of these that is set:

1. `seo.images` in the front matter
2. `images` in the front matter
3. the featured image: the `featured-image` resource or `featuredImage`, otherwise the `featured-image-preview` resource or `featuredImagePreview`
4. an image in the page bundle whose name contains `feature`, `cover` or `thumbnail`
5. `params.page.seo.images`, then `params.images`, then `params.seo.image` in the site configuration

Each image can be a page resource, the path of a file under `assets/` or `static/`, or a URL.
SVG images are left out of Open Graph and Twitter Cards because social networks cannot show them.

[Troubleshoot share images, Bluesky buttons and PDF links](/docs/troubleshooting/#sharing-and-files).
