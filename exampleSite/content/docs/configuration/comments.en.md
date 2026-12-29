---
weight: 204
title: "Comments"
description: "Enable and choose a comment system under params.page.comment."
---

Configure comments under `[params.page.comment]` in `hugo.toml`; comments load only in the `production` [environment](/docs/getting-started/deployment/#environments). See [Complete Configuration](/docs/configuration/reference/) for the full options of each comment system.

## One comment system per page {#one-system}

{{< version 0.4.3 changed >}}

A page shows one comment system: the one that `type` names, with the options in its own section.
The other sections can stay in the configuration; they are not used.
A page can choose another comment system with `comment.type` in its front matter,
and `comment: false` (or `enable: false` under `comment`) hides the comments of a page.
`comment: true` shows them on a page even where `enable = false` in the site configuration.

```toml
[params.page.comment]
  enable = true
  type = "giscus"
  [params.page.comment.giscus]
    repo = "owner/repo"
    # ...
```

{{< version 0.4.4 changed >}} The comment system loads when the reader gets near the comments, so a visit that leaves earlier
downloads none of it. It loads at once for a link to one comment, and when the reader comes back from signing in
to Gitalk, giscus or utterances. A script of your own that uses the library of a comment system, such as `twikoo` or `Waline`,
needs to load it itself.

{{< version 1.0.0 deleted >}} The `enable` that each comment system used to have [no longer works](/docs/upgrade/deprecated-options/): set `type` instead.

## Notes about comment systems {#choose}

For a new site, [giscus](https://giscus.app/) is recommended.
It stores comments in GitHub Discussions and does not need any secret in your site.
The notes below were checked on November 26, 2026.

**Gitalk**: the theme bundles Gitalk 1.8.0, which logs visitors in with a GitHub OAuth App.
The `clientSecret` you configure is written into each page that renders Gitalk,
so anyone can read it in the page source.
When a visitor logs in, Gitalk 1.x also sends the login code and this secret to GitHub
through a CORS proxy run by a third party (`cors-anywhere.azm.workers.dev`),
and the theme has no option to change this proxy.
The [Gitalk repository](https://github.com/gitalk/gitalk) now marks the 1.x line as end-of-life.
If you keep Gitalk, use an OAuth App that is only used for these comments.

**Commento**: {{< version 0.4.3 changed >}} the theme no longer includes Commento, and its `type = "commento"` shows no comments and prints a build warning.
The theme loaded its script from commento.io, which no longer provides the service.
[Comentario](https://comentario.app/), a maintained fork of Commento ([see below](#comentario)),
and [Remark42](https://remark42.com/) ([see below](#remark42)) can import the comments of Commento.

**Valine**: {{< version 0.4.3 changed >}} the theme no longer includes Valine, and its `type = "valine"` shows no comments and prints a build warning.
Valine stores its comments in a [LeanCloud](https://docs.leancloud.cn/) app,
and LeanCloud [will shut down all public services](https://docs.leancloud.cn/en/sdk/announcements/sunset-announcement/)
on January 12, 2027, after which it says it will permanently destroy or anonymize the user data it retains.
Export your comments before that date and move to another comment system:
[Twikoo](https://twikoo.js.org/) and [Waline](https://waline.js.org/en/migration/valine.html) can import the comments of Valine.

**Facebook comments**: {{< version 0.4.3 changed >}} the theme no longer includes Facebook comments, and its `type = "facebook"` shows no comments and prints a build warning.
Meta [discontinued the Comments plugin](https://developers.facebook.com/docs/plugins/comments/) on February 10, 2026:
it shows nothing on other websites since then, and Meta provides no replacement.
Use another comment system.

## Twikoo comments {#twikoo}

{{< version 0.4.3 >}}

[Twikoo](https://twikoo.js.org/) needs a Twikoo server, which you deploy yourself
(see the [Twikoo documentation](https://twikoo.js.org/backend.html)).
Set `envId` to the URL of the server, or to the ID of the environment for a server on Tencent CloudBase:

```toml
[params.page.comment]
  enable = true
  type = "twikoo"
  [params.page.comment.twikoo]
    envId = "https://twikoo.example.com"
    pageview = true
```

The theme bundles the Twikoo client, which it serves from `assets/lib/twikoo/`, or loads from the CDN that `params.cdn.data` configures.
For an `envId` that is not an `http://` or `https://` URL, it loads the larger build with the Tencent CloudBase SDK.
The client is shown in the language of the page when Twikoo has a translation for it
(English, Simplified and Traditional Chinese, Japanese, Korean, Vietnamese or Indonesian), and in English otherwise.
Set `lang` to choose another translation, such as `zh-HK` or `uz-UZ`.
A client served from the site imports the translations other than English and Simplified Chinese
from `lib/twikoo/locales/`, which the theme deploys with it.

Set `pageview = true` to show the page views at the end of a post.
The Twikoo server counts them by the path of the page, and the number shown does not include the current one.
{{< version 0.4.4 changed >}} A view counts when the comments load, as the reader gets near them, and no longer when the page opens.
The views are neither counted nor shown on `localhost`, so check them on a deployed site.
See [Hugo environments](/docs/getting-started/deployment/#environments) and [troubleshooting page views and GA4](/docs/troubleshooting/#views-and-analytics).

## Mastodon comments {#mastodon}

{{< version 0.4.2 >}}

With `type = "mastodon"`, the comments of a page are the public replies to a post
on [Mastodon](https://joinmastodon.org/) or another Fediverse server with the Mastodon API.
Publish a post about the page, then set its URL in the front matter of the page:

```yaml
comment:
  enable: true
  type: mastodon
  mastodon:
    url: https://mastodon.social/@user/113456789012345678
```

Visitors comment by replying to that post from their own Fediverse account; the page has no comment form.
When the comments come into view, the browser of the visitor reads the post and its replies
from the server in the URL (`/api/v1/statuses/:id` and `/api/v1/statuses/:id/context`),
so that server sees the visitor's IP address.
Only the public and unlisted replies that this server knows of are shown,
and a server that requires a login for its API cannot be used.
The replies are sanitized with [DOMPurify](https://github.com/cure53/DOMPurify),
which the theme serves from `assets/lib/dompurify/`, or loads from the CDN that `params.cdn.data` configures.
With `params.fingerprint` set, a CDN URL of the bundled version (`dompurify@<version>/dist/purify.min.js`, as in the theme's CDN data files) is checked against the bundled file with SRI.

## Comentario comments {#comentario}

{{< version 0.4.3 >}}

[Comentario](https://comentario.app/) is an open source comment server that you run yourself.
It can import comments from Commento, Disqus and WordPress.
Register the domain of your site in the Comentario administration UI, then set the URL of your server:

```toml
[params.page.comment]
  enable = true
  type = "comentario"
  [params.page.comment.comentario]
    url = "https://comments.example.com"
```

The theme loads `comentario.js` from that URL and shows the comments in a `<comentario-comments>` element,
so the browser of each visitor connects to your Comentario server.
Comentario keeps the comments of a page by the path of its URL, so each translation of a page has its own comments.
The `theme` attribute of the element follows the theme of the site.
Comentario 3.18.0 or later repaints the comments when the theme switches; an older server shows the new theme after a reload.
With `lang` empty, Comentario uses the language of the page and falls back to English if it does not support that language.
A URL that is not the http(s) URL of a server (with no user, query or fragment) prints a build warning and no comments are shown.

## Remark42 comments {#remark42}

{{< version 0.4.3 >}}

[Remark42](https://remark42.com/) is an open source comment server that you run yourself (version 1.17.0 or later).
It can import comments from Disqus, WordPress and Commento.
Set the URL of your server (its `REMARK_URL`), and its `SITE` if that is not the default `remark`.
If the server sets `ALLOWED_HOSTS`, it must include the domain of your site.

```toml
[params.page.comment]
  enable = true
  type = "remark42"
  [params.page.comment.remark42]
    host = "https://remark42.example.com"
    siteId = "remark"
```

The theme loads `web/embed.mjs` from that URL, which shows the comments in an iframe,
so the browser of each visitor connects to your Remark42 server.
Remark42 serves `web/embed.mjs` since 1.17.0; an older server, or a proxy or CDN that only serves `web/embed.js`, shows no comments.
Remark42 keeps the comments of a page by its permalink, so each translation of a page has its own comments.
The comments follow the theme of the site, also when it switches.
With `locale` empty, Remark42 uses the language of the page, and English if it does not support that language.
A URL that is not the http(s) URL of a server (with no user, query or fragment) prints a build warning and no comments are shown.
