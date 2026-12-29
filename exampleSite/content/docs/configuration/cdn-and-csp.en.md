---
weight: 209
title: "CDN and CSP"
description: "Load bundled libraries from a CDN and configure a Content-Security-Policy meta tag."
---

Switch bundled third-party libraries to a CDN under `[params.cdn]`, or restrict allowed resource origins with a `Content-Security-Policy` meta tag under `[params.security]`.

## CDN {#cdn}

{{< version 0.4.3 changed >}}

```toml
[params.cdn]
  # CDN data file name, default is "" (serve the library files bundled with the theme)
  # ["jsdelivr.yml", "jsdelivr.fastly.yml", "jsdelivr.cloudflare.yml", "unpkg.yml"]
  data = ""
```

By default, the theme serves the third-party library files bundled with it from your site, so pages load no library from a CDN.
Set `data = "jsdelivr.yml"` (or another CDN data file) to load them from a CDN instead.
The CDN is used only in the `production` environment; other environments always serve the bundled files.
The default CDN data files are located in the `assets/data/cdn/` directory of the theme.
You can store your own data file in the same path under your project: `assets/data/cdn/`.
If `data` names a file that does not exist, the build prints a warning and the bundled local files are used.

## Content-Security-Policy (CSP) {#csp}

{{< version 0.4.4 >}}

When your host cannot send a `Content-Security-Policy` header, the theme can write the policy into a [meta tag](https://content-security-policy.com/examples/meta/) of every page.
A string in `contentSecurityPolicy` of `[params.security]` is one policy for the whole site.
Some pages need more than the others, such as a page with a WebAssembly demo that needs `'wasm-unsafe-eval'`, or a page that calls an API.
To allow that only on those pages, set `contentSecurityPolicy` to a map of directives instead, and add sources to them in the front matter of a page:

```toml
[params.security.contentSecurityPolicy]
  default-src = ["'self'"]
  script-src = ["'self'", "'unsafe-inline'"]
  upgrade-insecure-requests = true
```

```yaml
security:
  contentSecurityPolicy:
    script-src: ["'wasm-unsafe-eval'"]
    connect-src: ["'self'", "https://api.example.com"]
```

The page then has `connect-src 'self' https://api.example.com; default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'; upgrade-insecure-requests`, and every other page the policy of the site.

* A directive is a list of sources, one source per entry, or `true` for a directive without sources, such as `upgrade-insecure-requests`. `false` leaves a directive out, for example in the configuration of one language, which Hugo merges with the map of the site. Leaving out a directive can allow more: without `object-src 'none'`, the browser uses `default-src` for it.
* A page can only add sources and directives, not remove a directive or replace the policy. A string or `false` instead of the map, or a directive that is `false` or invalid, warns and is ignored: the page keeps the policy of the site, with its valid additions.
* `webrtc` and `report-to` take a single value. A page can set them when the site does not, but a value other than the one of the site warns and is ignored.
* A directive that a page adds and the site does not set replaces its fallback on that page, as in any policy: without `connect-src`, the browser uses `default-src` for it, and with it, only its own sources. List every source the page needs, such as `'self'` in the example. `'none'` is dropped once a directive has another source.
* An unknown directive (such as `default_src`) or malformed sources (such as two sources in one entry) in the configuration of the site fail the build: leaving out a directive could allow more than you want. The theme does not check the values themselves: browsers ignore a misspelled one, such as `'selff'`, and report it in the console.
* A meta tag cannot set `frame-ancestors`, `report-uri` or `sandbox`, and browsers ignore them there. The theme warns and leaves them out of a map of directives, and keeps a policy string as it is; send them in a header if you need them.
* `hugo server` adds the WebSocket of its live reload to `connect-src`, with any port (such as `ws://localhost:*`), so that `--liveReloadPort` works too. Without `connect-src`, it adds `connect-src` with the sources of `default-src` and the WebSocket. This needs a map of directives: a policy string is used as it is, so allow the WebSocket there yourself if your browser needs it.

A meta tag can only make the policy stricter. When your host also sends a `Content-Security-Policy` header, the browser enforces both, and a page cannot allow anything that the header blocks.
The policy must allow what the theme and your configuration load, such as the scripts and styles of a CDN, analytics and comment systems.
