---
weight: 204
title: "Comments"
description: "Enable and choose a comment system under params.page.comment."
---

Configure comments under `[params.page.comment]` in `hugo.toml`. Comments load only in `production` ([environments](/docs/getting-started/deployment/#environments)). See [Complete Configuration](/docs/configuration/reference/) for all options.

## One comment system per page {#one-system}

{{< version 0.4.3 changed >}}

Each page renders one comment system: the one named in `type`, using its own subtable.
Unused comment tables can remain in `hugo.toml`.
Override per page in front matter with `comment.type`, hide comments with `comment: false` (or `enable: false` under `comment`), or force them on with `comment: true` even when site `enable = false`.

```toml
[params.page.comment]
  enable = true
  type = "giscus"
  [params.page.comment.giscus]
    repo = "owner/repo"
    # ...
```

{{< version 0.4.4 changed >}} Comments lazy-load as readers scroll near them, so quick visits download nothing.
They load immediately when following a comment link or returning from Gitalk, giscus, or utterances login.
Custom scripts using a comment library (like `twikoo` or `Waline`) must load it themselves.

{{< version 1.0.0 deleted >}} Per-provider `enable` keys [no longer work](/docs/upgrade/deprecated-options/). Use `type` instead.

## Notes about comment systems {#choose}

For new sites, [giscus](https://giscus.app/) is recommended. It uses GitHub Discussions and needs no client secret.
Notes below were verified on November 26, 2026.

**Gitalk**: LoveIt bundles Gitalk 1.8.0, which uses a GitHub OAuth App.
Your `clientSecret` is embedded in the HTML of every page with Gitalk, where anyone can read it.
During login, Gitalk 1.x sends the OAuth code and secret through a third-party CORS proxy (`cors-anywhere.azm.workers.dev`) that cannot be changed.
The [Gitalk repository](https://github.com/gitalk/gitalk) marks 1.x end-of-life. If you keep it, dedicate an OAuth App solely to comments.

**Commento**: {{< version 0.4.3 changed >}} Removed; `type = "commento"` renders nothing and prints a build warning.
commento.io no longer runs. [Comentario](https://comentario.app/) ([below](#comentario)) and [Remark42](https://remark42.com/) ([below](#remark42)) can import Commento data.

**Valine**: {{< version 0.4.3 changed >}} Removed; `type = "valine"` renders nothing and prints a build warning.
Valine depends on [LeanCloud](https://docs.leancloud.cn/), which [shuts down public services](https://docs.leancloud.cn/en/sdk/announcements/sunset-announcement/) on January 12, 2027, and will destroy or anonymize stored data.
Export comments beforehand; [Twikoo](https://twikoo.js.org/) and [Waline](https://waline.js.org/en/migration/valine.html) can import them.

**Facebook comments**: {{< version 0.4.3 changed >}} Removed; `type = "facebook"` renders nothing and prints a build warning.
Meta [discontinued the plugin](https://developers.facebook.com/docs/plugins/comments/) on February 10, 2026, with no replacement. Choose another provider.

## Twikoo comments {#twikoo}

{{< version 0.4.3 >}}

[Twikoo](https://twikoo.js.org/) requires a self-hosted server (see [Twikoo docs](https://twikoo.js.org/backend.html)).
Set `envId` to your server URL, or to the environment ID on Tencent CloudBase:

```toml
[params.page.comment]
  enable = true
  type = "twikoo"
  [params.page.comment.twikoo]
    envId = "https://twikoo.example.com"
    pageview = true
```

LoveIt serves the bundled client from `assets/lib/twikoo/`, or from the CDN in `params.cdn.data`.
When `envId` does not start with `http://` or `https://`, it loads the larger Tencent CloudBase SDK build.
The UI follows the page language when supported (English, Simplified/Traditional Chinese, Japanese, Korean, Vietnamese, Indonesian) and falls back to English.
Set `lang` (e.g. `zh-HK` or `uz-UZ`) to override it. Without a CDN, languages other than English and Simplified Chinese load from `lib/twikoo/locales/` on your site; the theme deploys these files.

Set `pageview = true` to display views at the end of posts.
Twikoo counts views by page path and excludes the current visit.
{{< version 0.4.4 changed >}} Views count when comments lazy-load, not on initial page load.
Views are disabled on `localhost`; verify on a deployed site.
See [Hugo environments](/docs/getting-started/deployment/#environments) and [troubleshooting page views and GA4](/docs/troubleshooting/#views-and-analytics).

## Mastodon comments {#mastodon}

{{< version 0.4.2 >}}

`type = "mastodon"` displays public replies to a post on [Mastodon](https://joinmastodon.org/) or any Mastodon-API Fediverse server.
Publish a post about your page and add its URL in front matter:

```yaml
comment:
  enable: true
  type: mastodon
  mastodon:
    url: https://mastodon.social/@user/113456789012345678
```

Visitors reply from their own Fediverse account; no form appears on the page.
When comments scroll into view, the visitor's browser fetches `/api/v1/statuses/:id` and `/api/v1/statuses/:id/context` from that server, exposing the visitor's IP to it.
Only public and unlisted replies known to that server appear; servers requiring login for API access do not work.
Replies are sanitized with [DOMPurify](https://github.com/cure53/DOMPurify) from `assets/lib/dompurify/` or your configured `params.cdn.data`.
With `params.fingerprint`, bundled-version CDN URLs (`dompurify@<version>/dist/purify.min.js`) include SRI hashes checked against the bundled file.

## Comentario comments {#comentario}

{{< version 0.4.3 >}}

[Comentario](https://comentario.app/) is a self-hosted open-source comment server supporting imports from Commento, Disqus, and WordPress.
Register your site domain in Comentario, then configure its server URL:

```toml
[params.page.comment]
  enable = true
  type = "comentario"
  [params.page.comment.comentario]
    url = "https://comments.example.com"
```

The theme loads `comentario.js` into `<comentario-comments>`, so visitors' browsers connect to your server.
Comments are keyed by URL path, separating translations automatically.
The `theme` attribute tracks light/dark mode; Comentario 3.18.0+ repaints live, while older versions require a reload.
Leave `lang` empty to follow the page language (fallback: English).
Invalid server URLs (non-http(s), or containing userinfo, query, or fragment) warn and render no comments.

## Remark42 comments {#remark42}

{{< version 0.4.3 >}}

[Remark42](https://remark42.com/) is a self-hosted open-source comment server (v1.17.0+) supporting imports from Disqus, WordPress, and Commento.
Configure your server URL (`REMARK_URL`) and `SITE` (if not `remark`). Include your site domain in `ALLOWED_HOSTS` if set.

```toml
[params.page.comment]
  enable = true
  type = "remark42"
  [params.page.comment.remark42]
    host = "https://remark42.example.com"
    siteId = "remark"
```

The theme loads `web/embed.mjs` in an iframe, connecting visitors' browsers to your server.
`web/embed.mjs` requires Remark42 1.17.0+; older servers or proxies exposing only `web/embed.js` will not render comments.
Comments are keyed by permalink (separating translations) and follow light/dark theme switches live.
Leave `locale` empty to follow the page language (fallback: English).
Invalid server URLs (non-http(s), or containing userinfo, query, or fragment) warn and render no comments.
