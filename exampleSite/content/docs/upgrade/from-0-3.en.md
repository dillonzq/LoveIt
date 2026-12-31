---
weight: 603
title: "Upgrade from 0.3.X to 0.4.X"
description: "Required steps, behavior changes, and new features when upgrading from LoveIt 0.3.X to 0.4.X."
---

{{< version 0.4.0 >}}

Review these items when upgrading from **LoveIt 0.3.X** to **0.4.X**.

## What You Must Do {#must-do}

* **Upgrade Hugo to 0.146.0 or later.** LoveIt 0.3.X supported Hugo 0.128.0–0.145.0.
* **Install [Dart Sass](https://gohugo.io/functions/css/sass/#dart-sass) if needed.** The theme no longer compiles with LibSass, so Hugo extended alone is not enough. From 0.4.3 onward, Dart Sass is required only for custom styles and the `style` shortcode; from 1.0.0 onward, only for [Sass syntax in them](/docs/upgrade/from-0-4/#sass-to-css). Install it on your build service (Netlify, Vercel, GitHub Actions, etc.) as well.
* **Check custom styles.** `assets/css/_override.scss` and `assets/css/_custom.scss` still work, but Dart Sass compiles them and may warn about or reject syntax that LibSass accepted.
* **Check template overrides.** Theme templates now use Hugo's [new template system](https://gohugo.io/templates/lookup-order/) under `layouts/_partials`, `layouts/_shortcodes`, and `layouts/_markup`. Compare any overridden templates against the new ones.

## What Has Changed {#changed}

* **Language configuration.** On Hugo 0.158.0 or later, use `locale` and `label` instead of the deprecated `languageCode` and `languageName`.
* **Polyfill.** In 0.4.X, `params.compatibility.polyfill` loads from `cdnjs.cloudflare.com` instead of `polyfill.io`. LoveIt 0.4.2 removes the Polyfill service; see [Deprecated Options](/docs/upgrade/deprecated-options/).
* **Music.** The default Meting API has changed. Set `api` under `[params.page.music]` to use your own.
* **Waline.** The bundled client is Waline v3 and requires Waline server v1.27.1 or later.

## What Is New {#new}

* [Fuse.js and Pagefind](/docs/configuration/search/) search engines
* [Content-Security-Policy](/docs/configuration/cdn-and-csp/#csp) meta tag (`[params.security]`)
* Server-side math rendering, Markdown table render hooks, and blockquote alert render hooks
* Extra text below the home page profile subtitle (`extra` under `[params.home.profile]`)
