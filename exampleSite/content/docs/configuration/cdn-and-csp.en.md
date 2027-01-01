---
weight: 209
title: "CDN and CSP"
description: "Load bundled libraries from a CDN and configure a Content-Security-Policy meta tag."
---

Serve third-party libraries from a CDN under `[params.cdn]`, and restrict resource origins with a `Content-Security-Policy` meta tag under `[params.security]`.

## CDN {#cdn}

{{< version 0.4.3 changed >}}

```toml
[params.cdn]
  # CDN data file name; "" serves bundled local files
  # ["jsdelivr.yml", "jsdelivr.fastly.yml", "jsdelivr.cloudflare.yml", "unpkg.yml"]
  data = ""
```

By default, the theme serves bundled third-party libraries from your site without a CDN.
Set `data = "jsdelivr.yml"` (or another CDN data file) to load them from a CDN instead.
CDNs apply only in `production`; other environments always use local files.
Built-in CDN data files live in the theme's `assets/data/cdn/` directory. Place custom files in your project's `assets/data/cdn/`.
If `data` points to a missing file, the build warns and falls back to bundled files.

## Content-Security-Policy (CSP) {#csp}

{{< version 0.4.4 >}}

If your host cannot send a `Content-Security-Policy` header, the theme can add a [meta tag](https://content-security-policy.com/examples/meta/) to every page.
Set `contentSecurityPolicy` under `[params.security]` to a string for one site-wide policy.
To relax rules on specific pages (for example `'wasm-unsafe-eval'` for WebAssembly, or an API origin), use a directive map instead and extend it in front matter:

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

That page gets `connect-src 'self' https://api.example.com; default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'; upgrade-insecure-requests`. Other pages keep the site policy.

* **Directive values**: Use a list of sources (one per entry), or `true` for valueless directives like `upgrade-insecure-requests`. Use `false` to omit a directive (such as per-language overrides merged by Hugo). Omitting a directive can widen access: without `object-src 'none'`, browsers fall back to `default-src`.
* **Page overrides**: Pages can only add sources or directives; they cannot remove or replace the site policy. Using a string, `false`, or an invalid directive in front matter prints a warning and is ignored, keeping valid additions.
* **Single-value directives**: `webrtc` and `report-to` accept one value. A page may set them if the site does not; conflicting values warn and are ignored.
* **Fallback replacement**: Adding a directive absent from the site policy replaces its fallback on that page. For example, adding `connect-src` overrides `default-src` for connections, so include every source needed (such as `'self'`). Adding another source drops `'none'`.
* **Validation**: Unknown directives (like `default_src`) or malformed sources (like two sources in one entry) in site config fail the build. Source values themselves are not validated; browsers ignore typos like `'selff'` and log console errors.
* **Unsupported meta directives**: Meta tags cannot set `frame-ancestors`, `report-uri`, or `sandbox`. The theme warns and drops them from directive maps (leaving policy strings untouched); send them via HTTP headers instead.
* **Live reload**: `hugo server` adds its WebSocket (`ws://localhost:*`) to `connect-src` so `--liveReloadPort` works. Without `connect-src`, it copies `default-src` plus the WebSocket. This requires a directive map; policy strings are left untouched.

A meta tag can only tighten a policy. If your host also sends a `Content-Security-Policy` header, browsers enforce both and pages cannot allow what the header blocks.
Allow every origin your site uses, including CDNs, analytics, and comment systems.

For the [`map` shortcode](/docs/shortcodes/map/) with its default styles, allow OpenFreeMap and the worker of the map library:

```toml
[params.security.contentSecurityPolicy]
  connect-src = ["'self'", "https://tiles.openfreemap.org"]
  img-src = ["'self'", "data:", "blob:"]
  worker-src = ["'self'"]
```

With a CDN, also add its origin to `script-src` and `style-src`, and use `worker-src blob:` with that origin.

Maps with a `width` or `height` of their own also need `'self'` and `'unsafe-inline'` in `style-src`.

If `style-src` blocks inline styles, a positive `maxShownLines` falls back to 20, and line numbers start from 1.
