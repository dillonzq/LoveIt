---
weight: 103
title: "Deployment"
description: "Build the site for hosting and control which features run in each Hugo environment."
---

Build static files for deployment and check how Hugo environments affect comments, CDN, and analytics.

## Build the Website {#build}

Build the site when ready to deploy:

```bash
hugo
```

Hugo outputs static files to `public`. Deploy that directory to any web server.

{{< admonition tip >}}
You can automate deployment with [Netlify](https://gohugo.io/host-and-deploy/deploy-to-netlify/),
[GitHub Pages](https://gohugo.io/host-and-deploy/deploy-to-github-pages/), [AWS Amplify](https://gohugo.io/host-and-deploy/deploy-to-aws-amplify/),
[Render](https://gohugo.io/host-and-deploy/deploy-to-render/), and [other hosts](https://gohugo.io/host-and-deploy/).
Follow those guides to install Go for a Hugo Module, and Dart Sass if your site [needs it](/docs/getting-started/installation/#requirements).
{{< /admonition >}}

## Hugo environments {#environments}

`hugo server` uses `development` by default; `hugo` uses `production`.
Comments, CDN, fingerprinting, and `[params.analytics]` run only in `production`.
{{< version 0.4.3 >}} Other environments (including `staging`) ask search engines [not to index pages](/docs/configuration/seo/#robots).

Run `hugo server -e production` to preview production features locally. See [troubleshooting page views and GA4](/docs/troubleshooting/#views-and-analytics).
