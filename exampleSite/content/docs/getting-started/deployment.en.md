---
weight: 103
title: "Deployment"
description: "Build the site for hosting and control which features run in each Hugo environment."
---

Build static files for deployment and check how Hugo environments enable production features such as comments, CDN, and analytics.

## Build the Website {#build}

When your site is ready to deploy, build it:

```bash
hugo
```

Hugo writes the site to the `public` directory, which you can deploy on any web server.

{{< admonition tip >}}
The website can be automatically published and hosted with [Netlify](https://gohugo.io/host-and-deploy/deploy-to-netlify/),
[GitHub Pages](https://gohugo.io/host-and-deploy/deploy-to-github-pages/), [AWS Amplify](https://gohugo.io/host-and-deploy/deploy-to-aws-amplify/),
[Render](https://gohugo.io/host-and-deploy/deploy-to-render/) and [more](https://gohugo.io/host-and-deploy/).
Set up Go on the service for a Hugo Module, and Dart Sass if the site [needs it](/docs/getting-started/installation/#requirements), as these guides describe.
{{< /admonition >}}

## Hugo environments {#environments}

`hugo server` defaults to `development` and `hugo` defaults to `production`.
The theme enables comments, CDN, fingerprinting and the settings under `[params.analytics]` only in `production`.
{{< version 0.4.3 >}} In other environments, including `staging`, pages ask search engines [not to index them](/docs/configuration/seo/#robots).

Use `hugo server -e production` for a local preview. See also [troubleshooting page views and GA4](/docs/troubleshooting/#views-and-analytics).
