---
title: "About LoveIt"
date: 2019-08-02T11:04:49+08:00
draft: false
description: "Write it. Read it. Love it. LoveIt is a clean, elegant and powerful Hugo theme."

lightbox: true

math:
  enable: true
---

{{< style `
text-align: center;
a img { height: 1.25rem; vertical-align: middle; }
img[src*="loveit-animated"] {
  [theme=dark] & { content: url("../images/loveit-animated.svg#dark"); }
  /* Without scripts, the page has no theme attribute and follows the system. */
  @media screen and (prefers-color-scheme: dark) {
    body:not([theme]) & { content: url("../images/loveit-animated.svg#dark"); }
  }
}
` >}}
{{< image src="/images/loveit-animated.svg" alt="LoveIt Theme | Hugo" width="560" height="174" linked=false >}}

**Write it. Read it. Love it.**<br>
A Clean, Elegant and Powerful [Hugo](https://gohugo.io/) Theme

[![Release](https://img.shields.io/github/v/release/dillonzq/LoveIt?style=flat&logo=github&logoColor=white&labelColor=334155&label=Release&color=2563eb)](https://github.com/dillonzq/LoveIt/releases)
[![Hugo](https://img.shields.io/badge/Hugo-0.163.0%2B-db2777?style=flat&logo=hugo&logoColor=white&labelColor=334155)](https://gohugo.io/)
[![License](https://img.shields.io/github/license/dillonzq/LoveIt?style=flat&logo=opensourceinitiative&logoColor=white&labelColor=334155&label=License&color=7c3aed)](https://github.com/dillonzq/LoveIt/blob/master/LICENSE)
[![CI](https://img.shields.io/github/actions/workflow/status/dillonzq/LoveIt/ci.yml?style=flat&logo=githubactions&logoColor=white&labelColor=334155&label=CI&branch=master&event=push)](https://github.com/dillonzq/LoveIt/actions/workflows/ci.yml)
[![Nightly](https://img.shields.io/github/actions/workflow/status/dillonzq/LoveIt/nightly.yml?style=flat&logo=githubactions&logoColor=white&labelColor=334155&label=Nightly&branch=master&event=schedule)](https://github.com/dillonzq/LoveIt/actions/workflows/nightly.yml)
[![Netlify](https://img.shields.io/netlify/e60303f2-862c-4342-bf59-7c9adb10812e?style=flat&logo=netlify&logoColor=white&labelColor=334155&label=Netlify)](https://app.netlify.com/sites/hugo-loveit/deploys)
[![Lighthouse performance on the home page (mobile, desktop)](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fmetrics.hugoloveit.com%2Flighthouse%2Fsummary.json&query=%24%5B%27lighthouse%27%2C%27lighthouseDesktop%27%5D%5B0%5D.scores.performance&style=flat&logo=lighthouse&logoColor=white&labelColor=334155&label=Lighthouse&color=16a34a)](https://metrics.hugoloveit.com/)

[GitHub](https://github.com/dillonzq/LoveIt) · [Highlights](#why-loveit) · **[Quick start](/docs/getting-started/installation/)** · [Docs](/docs/)
{{< /style >}}

![LoveIt on desktop and mobile](/images/Apple-Devices-Preview.png "LoveIt theme preview")

## Why LoveIt?

* **Out of the box.** Multilingual support, archives, search, social sharing and a choice of comment systems.
* **Technical writing.** Write code, equations and flowcharts in Markdown. Readers can copy code in one click.
* **Comfortable reading.** Responsive layouts, clean typography, dark mode, syntax highlighting and a table of contents that expands as you scroll.
* **Performance first.** Responsive images and on-demand scripts speed up page loads.
* **AI-ready.** Each language has its own [`llms.txt`](https://llmstxt.org/) index and Markdown output for AI agents.
* **Easy to extend.** Customize styles, override templates and add shortcodes without editing the theme.

## Features

### Appearance and Layout

* :(fas fa-mobile-screen): **Responsive layouts** for desktop and mobile
* :(fas fa-circle-half-stroke): **Light and dark modes**
* :(fas fa-layer-group): A consistent **design language** across pages
* :(fas fa-ellipsis-h): **Pagination** for post lists
* :(fas fa-language): **Multilingual** sites and internationalization
* :(fas fa-text-width): Support for **right-to-left** languages
* :(fab fa-css3-alt): **CSS animations**

### Writing and Reading

* :(fas fa-code): **Syntax highlighting** for code blocks
* :(far fa-copy): **Copy code** with one click
* :(fas fa-square-root-alt): **Math formulas** with [$\KaTeX$](https://katex.org/)
* :(fas fa-project-diagram): **Flowcharts and sequence diagrams** rendered by [Pele](https://github.com/obsidianmd/pele) or [Mermaid](https://github.com/mermaid-js/mermaid)
* :(fas fa-chart-pie): **Interactive charts** with [ECharts](https://echarts.apache.org/)
* :(far fa-images): **Image lightbox** with [PhotoSwipe](https://photoswipe.com/)
* :(far fa-list-alt): A **table of contents** that expands as you scroll
* :(fas fa-search): **Site search** with [Fuse.js](https://fusejs.io/), [Algolia](https://www.algolia.com/), [Pagefind](https://pagefind.app/) or the [search of Hugo](https://gohugo.io/configuration/search/)

### Performance and Standards

* :(fas fa-rocket): LoveIt is optimized for **performance** on mobile and desktop. See the demo site’s [Lighthouse performance scores](https://metrics.hugoloveit.com/).
  * Home [![Home page performance on mobile][score-home-mobile]](https://metrics.hugoloveit.com/lighthouse/home-mobile.html) · [![Home page performance on desktop][score-home-desktop]](https://metrics.hugoloveit.com/lighthouse/home-desktop.html)
  * Post [![Post performance on mobile][score-post-mobile]](https://metrics.hugoloveit.com/lighthouse/post-mobile.html) · [![Post performance on desktop][score-post-desktop]](https://metrics.hugoloveit.com/lighthouse/post-desktop.html)
* :(fas fa-cloud-download-alt): **Responsive images** support WebP and native lazy loading. Image dimensions reserve space to reduce layout shifts.
* :(fas fa-tachometer-alt): Third-party libraries load from **your site** by default. LoveIt has built-in support for switching to a **CDN**.
* :(fas fa-universal-access): **Accessibility.** Readers can skip to the main content, search and copy code with the keyboard. LoveIt respects reduced motion preferences.
* :(fas fa-shield-halved): LoveIt supports [Content Security Policy (CSP)](/docs/configuration/cdn-and-csp/#csp) and Subresource Integrity (SRI).
* :(fas fa-list-check): The [full reports](https://metrics.hugoloveit.com/) also show accessibility, best practices and SEO scores, plus the number of agentic browsing checks passed.

[score-home-mobile]: https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fmetrics.hugoloveit.com%2Flighthouse%2Fsummary.json&query=%24.lighthouse%5B0%5D.scores.performance&suffix=%2F100&style=flat&labelColor=334155&label=Mobile&color=16a34a
[score-home-desktop]: https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fmetrics.hugoloveit.com%2Flighthouse%2Fsummary.json&query=%24.lighthouseDesktop%5B0%5D.scores.performance&suffix=%2F100&style=flat&labelColor=334155&label=Desktop&color=16a34a
[score-post-mobile]: https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fmetrics.hugoloveit.com%2Flighthouse%2Fsummary.json&query=%24.lighthouse%5B1%5D.scores.performance&suffix=%2F100&style=flat&labelColor=334155&label=Mobile&color=16a34a
[score-post-desktop]: https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fmetrics.hugoloveit.com%2Flighthouse%2Fsummary.json&query=%24.lighthouseDesktop%5B1%5D.scores.performance&suffix=%2F100&style=flat&labelColor=334155&label=Desktop&color=16a34a

### AI and SEO

* :(fas fa-robot): LoveIt can generate an [`llms.txt`](https://llmstxt.org/) index for each language, grouping pages by section so AI agents can find them. [View example](../llms.txt)
* :(fas fa-file-lines): With [Markdown output](/docs/configuration/markdown-and-llms/) enabled, AI agents can read the [page source](/docs/configuration/markdown-and-llms/index.md) directly.
* :(fab fa-searchengin): **JSON-LD structured data**, canonical URLs and `hreflang` help search engines identify pages and their translations.
* :(fas fa-share-nodes): **Open Graph** and **Twitter Cards** provide titles, descriptions and cover images for link previews.
* :(fas fa-sitemap): LoveIt supports **site verification** for Google, Bing, Yandex and Baidu.

### Social and Comments

* :(far fa-user): **[Gravatar](https://gravatar.com)** and **local avatars** supported
* :(far fa-id-card): Up to **84** social links supported
* :(fas fa-share-square): Up to **30** share sites supported
* :(far fa-comment): **[Disqus](https://disqus.com)** comment system supported
* :(far fa-comment-dots): **[Gitalk](https://github.com/gitalk/gitalk)** comment system supported
* :(fas fa-comment): **[Telegram](https://comments.app/)** comment system supported
* :(fas fa-comment-alt): **[utterances](https://utteranc.es/)** comment system supported
* :(fas fa-comments): **[giscus](https://giscus.app/)** comment system supported
* :(far fa-comment-dots): **[Waline](https://waline.js.org/)** comment system supported
* :(far fa-comments): **[Twikoo](https://twikoo.js.org/)** comment system supported
* :(fab fa-mastodon): **[Mastodon](https://joinmastodon.org/)** comment system supported
* :(fas fa-comment-dots): **[Comentario](https://comentario.app/)** comment system supported
* :(fas fa-comment-dots): **[Remark42](https://remark42.com/)** comment system supported

### Web Analytics

* :(fab fa-google): **[Google Analytics](https://analytics.google.com/analytics)** supported
* :(far fa-chart-bar): **[Fathom Analytics](https://usefathom.com/)** supported
* :(fas fa-chart-column): **[Plausible Analytics](https://plausible.io/)** supported
* :(fab fa-yandex-international): **[Yandex Metrica](https://metrica.yandex.com/)** supported

### Extended Features

* :(fab fa-font-awesome): Extended Markdown syntax for **[Font Awesome](https://fontawesome.com/) icons**
* :(fas fa-superscript): Extended Markdown syntax for **ruby annotation**
* :(fas fa-percentage): Extended Markdown syntax for **fraction**
* :(fas fa-map-marked-alt): **map** shortcode supported by [MapLibre GL JS](https://maplibre.org/maplibre-gl-js/docs/)
* :(fas fa-music): **Music player** shortcode for local music and, through a [Meting](https://github.com/metowolf/Meting) API, songs from platforms such as NetEase Cloud Music
* :(fab fa-bilibili): **Bilibili player** shortcode
* :(fas fa-film): **Video** shortcode for video files
* :(fas fa-note-sticky): Kinds of **admonitions** shortcode
* :(far fa-folder): **Tabs** shortcode
* :(fas fa-table-cells-large): **Cards** shortcode
* :(fas fa-list-ol): **Steps** shortcode
* :(fas fa-icons): **Icon** shortcode
* :(fas fa-language): **Ruby annotation** shortcode
* :(far fa-file-code): **Code file** shortcode
* :(fab fa-css3): **Custom style** shortcode
* :(fab fa-js-square): **Custom script** shortcode
* :(fas fa-i-cursor): **Animated typing** shortcode
* :(fas fa-cookie-bite): **Cookie consent** dialog that can keep analytics off until the reader allows them
* :(far fa-user-circle): **Person** shortcode
* ...

## License

LoveIt is licensed under the **MIT** license.

See the [theme license](https://github.com/dillonzq/LoveIt/blob/master/LICENSE) and the [separate licenses of bundled libraries](https://github.com/dillonzq/LoveIt/blob/master/assets/lib/VERSION.md).

## Special Thanks

LoveIt is based on [LeaveIt](https://github.com/liuzc/LeaveIt) and [KeepIt](https://github.com/Fastbyte01/KeepIt). Thank you to the authors of both themes for sharing the designs and code that gave LoveIt its start.

We also thank the authors of the following projects used in LoveIt:

* [Font Awesome](https://fontawesome.com/)
* [Simple Icons](https://github.com/simple-icons/simple-icons)
* [algoliasearch](https://github.com/algolia/algoliasearch-client-javascript)
* [Fuse.js](https://fusejs.io/)
* [Pagefind](https://pagefind.app/)
* [PhotoSwipe](https://photoswipe.com/)
* [$\KaTeX$](https://katex.org/)
* [mermaid](https://github.com/mermaid-js/mermaid)
* [Pele](https://github.com/obsidianmd/pele)
* [ECharts](https://echarts.apache.org/)
* [MapLibre GL JS](https://maplibre.org/maplibre-gl-js/docs/)
* [Meting](https://github.com/metowolf/Meting)
* [Gitalk](https://github.com/gitalk/gitalk)
* [Waline](https://waline.js.org/)
* [Twikoo](https://twikoo.js.org/)
* [DOMPurify](https://github.com/cure53/DOMPurify)

## Author

{{< person "https://dillonzq.com/" Dillon "author of the LoveIt theme" "/Dillon.png" >}}
