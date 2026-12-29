---
weight: 602
title: "Upgrade from 0.3.X to 0.4.X"
description: "Required steps, behavior changes, and new features when upgrading from LoveIt 0.3.X to 0.4.X."
---

{{< version 0.4.0 >}}

Check the following when you upgrade from **LoveIt 0.3.X** to **0.4.X**.

## What You Must Do {#must-do}

* **Upgrade Hugo to 0.146.0 or later.** LoveIt 0.3.X supported Hugo 0.128.0 - 0.145.0.
* **Install [Dart Sass](https://gohugo.io/functions/css/sass/#dart-sass) if your site needs it.**
  The theme no longer compiles with LibSass, so the extended edition of Hugo alone is not enough to compile its styles.
  Since 0.4.3, Dart Sass is needed only for custom styles and the `style` shortcode, and since 1.0.0 only for [Sass syntax in them](/docs/upgrade/sass-to-css/);
  install it on your build service (Netlify, Vercel, GitHub Actions...) as well.
* **Check your custom styles.** `assets/css/_override.scss` and `assets/css/_custom.scss` work as before,
  but they are now compiled by Dart Sass, which may warn about or reject syntax that LibSass accepted.
* **Check your template overrides.** The theme templates now follow the [new template system](https://gohugo.io/templates/lookup-order/) of Hugo
  and live in `layouts/_partials`, `layouts/_shortcodes` and `layouts/_markup`.
  If your site overrides theme templates, compare them with the new ones.

## What Has Changed {#changed}

* **Language configuration.** On Hugo 0.158.0 or later, use `locale` and `label` instead of the deprecated `languageCode` and `languageName`.
* **Polyfill.** `params.compatibility.polyfill` loads from `cdnjs.cloudflare.com` instead of `polyfill.io` in 0.4.X. LoveIt 0.4.2 removes the Polyfill service, see [Deprecated Options](/docs/upgrade/deprecated-options/).
* **Music.** The default Meting API has been replaced. Set `api` in `[params.page.music]` to use your own.
* **Waline.** The bundled client is Waline v3, which requires a Waline server v1.27.1 or later.

## What Is New {#new}

* [Fuse.js and Pagefind](/docs/configuration/search/) search engines
* [Content-Security-Policy](/docs/configuration/cdn-and-csp/#csp) meta tag (`[params.security]`)
* Server-side rendering of mathematical formulas, Markdown table and blockquote alert render hooks
* Extra text below the subtitle of the home page profile (`extra` in `[params.home.profile]`)
