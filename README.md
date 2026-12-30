<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="exampleSite/assets/images/loveit-animated.svg#dark">
    <img src="exampleSite/assets/images/loveit-animated.svg" alt="LoveIt Theme | Hugo" width="560">
  </picture>
</h1>

<div align="center">

English | [简体中文](README.zh-cn.md)

**Write it. Read it. Love it.**<br>
A Clean, Elegant and Powerful [Hugo](https://gohugo.io/) Theme

[![Release](https://img.shields.io/github/v/release/dillonzq/LoveIt?style=flat&logo=github&logoColor=white&labelColor=334155&label=Release&color=2563eb)](https://github.com/dillonzq/LoveIt/releases)
[![Hugo](https://img.shields.io/badge/Hugo-0.163.0%2B-db2777?style=flat&logo=hugo&logoColor=white&labelColor=334155)](https://gohugo.io/)
[![License](https://img.shields.io/github/license/dillonzq/LoveIt?style=flat&logo=opensourceinitiative&logoColor=white&labelColor=334155&label=License&color=7c3aed)](https://github.com/dillonzq/LoveIt/blob/master/LICENSE)
[![CI](https://img.shields.io/github/actions/workflow/status/dillonzq/LoveIt/ci.yml?style=flat&logo=githubactions&logoColor=white&labelColor=334155&label=CI&branch=master&event=push)](https://github.com/dillonzq/LoveIt/actions/workflows/ci.yml)
[![Nightly](https://img.shields.io/github/actions/workflow/status/dillonzq/LoveIt/nightly.yml?style=flat&logo=githubactions&logoColor=white&labelColor=334155&label=Nightly&branch=master&event=schedule)](https://github.com/dillonzq/LoveIt/actions/workflows/nightly.yml)
[![Netlify](https://img.shields.io/netlify/e60303f2-862c-4342-bf59-7c9adb10812e?style=flat&logo=netlify&logoColor=white&labelColor=334155&label=Netlify)](https://app.netlify.com/sites/hugo-loveit/deploys)
[![Lighthouse](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fmetrics.hugoloveit.com%2Flighthouse%2Fsummary.json&query=%24%5B%27lighthouse%27%2C%27lighthouseDesktop%27%5D%5B0%5D.scores.performance&style=flat&logo=lighthouse&logoColor=white&labelColor=334155&label=Lighthouse&color=16a34a "Lighthouse performance on the home page (mobile, desktop)")](https://metrics.hugoloveit.com/)

[Demo](https://hugoloveit.com/) · [Highlights](#why-loveit) · **[Quick start](#quick-start)** · [Docs](https://hugoloveit.com/categories/documentation/)

</div>

<p align="center">
  <a href="https://hugoloveit.com/">
    <img src="images/Apple-Devices-Preview.png" alt="LoveIt on desktop and mobile" width="800">
  </a>
</p>

## Why LoveIt?

* **Out of the box.** Multilingual support, archives, search, social sharing and a choice of comment systems.
* **Technical writing.** Write code, equations and flowcharts in Markdown. Readers can copy code in one click.
* **Comfortable reading.** Responsive layouts, clean typography, dark mode, syntax highlighting and a table of contents that expands as you scroll.
* **Performance first.** Responsive images and on-demand scripts speed up page loads.
* **AI-ready.** Each language has its own [`llms.txt`](https://llmstxt.org/) index and Markdown output for AI agents.
* **Easy to extend.** Customize styles, override templates and add shortcodes without editing the theme.

## Quick Start

Install [Hugo](https://gohugo.io/installation/) 0.163.0 or later, then create a site with LoveIt as a [Hugo Module](https://gohugo.io/hugo-modules/):

```bash
hugo new site my_website
cd my_website
hugo mod init github.com/username/my_website
hugo mod get github.com/dillonzq/LoveIt
```

Add `theme = "github.com/dillonzq/LoveIt"` at the top level of `hugo.toml`. Then create your first post and preview it:

```bash
hugo new posts/hello.md
hugo server -D
```

Open [http://localhost:1313/](http://localhost:1313/) and edit `content/posts/hello.md`. The preview updates when you save the file.

Hugo Modules use Go and Git. For a `.zip` file that needs neither, other methods and configuration, see the [installation guide](https://hugoloveit.com/theme-documentation-basics/#2-installation).

## Features

### Appearance and Layout

* **Responsive layouts** for desktop and mobile
* **Light and dark modes**
* A consistent **design language** across pages
* **Pagination** for post lists
* **Multilingual** sites and internationalization
* Support for **right-to-left** languages
* **CSS animations**

### Writing and Reading

* **Syntax highlighting** for code blocks
* **Copy code** with one click
* **Math formulas** with [KaTeX](https://katex.org/)
* **Flowcharts and sequence diagrams** rendered by [Pele](https://github.com/obsidianmd/pele) or [Mermaid](https://github.com/mermaid-js/mermaid)
* **Interactive charts** with [ECharts](https://echarts.apache.org/)
* **Image lightbox** with [PhotoSwipe](https://photoswipe.com/)
* A **table of contents** that expands as you scroll
* **Site search** with [Fuse.js](https://fusejs.io/), [Algolia](https://www.algolia.com/), [Pagefind](https://pagefind.app/) or the [search of Hugo](https://gohugo.io/configuration/search/)

### Performance and Standards

* LoveIt is optimized for **performance** on mobile and desktop. See the demo site’s [Lighthouse performance scores](https://metrics.hugoloveit.com/).
  * Home [![Home page performance on mobile][score-home-mobile]](https://metrics.hugoloveit.com/lighthouse/home-mobile.html) · [![Home page performance on desktop][score-home-desktop]](https://metrics.hugoloveit.com/lighthouse/home-desktop.html)
  * Post [![Post performance on mobile][score-post-mobile]](https://metrics.hugoloveit.com/lighthouse/post-mobile.html) · [![Post performance on desktop][score-post-desktop]](https://metrics.hugoloveit.com/lighthouse/post-desktop.html)
* **Responsive images** support WebP and native lazy loading. Image dimensions reserve space to reduce layout shifts.
* Third-party libraries load from **your site** by default. LoveIt has built-in support for switching to a **CDN**.
* **Accessibility.** Readers can skip to the main content, search and copy code with the keyboard. LoveIt respects reduced motion preferences.
* LoveIt supports [Content Security Policy (CSP)](https://hugoloveit.com/theme-documentation-basics/#csp) and Subresource Integrity (SRI).
* The [full reports](https://metrics.hugoloveit.com/) also show accessibility, best practices and SEO scores, plus the number of agentic browsing checks passed.

[score-home-mobile]: https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fmetrics.hugoloveit.com%2Flighthouse%2Fsummary.json&query=%24.lighthouse%5B0%5D.scores.performance&suffix=%2F100&style=flat&labelColor=334155&label=Mobile&color=16a34a
[score-home-desktop]: https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fmetrics.hugoloveit.com%2Flighthouse%2Fsummary.json&query=%24.lighthouseDesktop%5B0%5D.scores.performance&suffix=%2F100&style=flat&labelColor=334155&label=Desktop&color=16a34a
[score-post-mobile]: https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fmetrics.hugoloveit.com%2Flighthouse%2Fsummary.json&query=%24.lighthouse%5B1%5D.scores.performance&suffix=%2F100&style=flat&labelColor=334155&label=Mobile&color=16a34a
[score-post-desktop]: https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fmetrics.hugoloveit.com%2Flighthouse%2Fsummary.json&query=%24.lighthouseDesktop%5B1%5D.scores.performance&suffix=%2F100&style=flat&labelColor=334155&label=Desktop&color=16a34a

### AI and SEO

* LoveIt can generate an [`llms.txt`](https://hugoloveit.com/llms.txt) index for each language, grouping pages by section so AI agents can find them.
* With [Markdown output](https://hugoloveit.com/theme-documentation-basics/#llms-txt) enabled, AI agents can read [each page as Markdown](https://hugoloveit.com/theme-documentation-basics/index.md), with the shortcodes rendered. An optional `llms-full.txt` holds every page in one file.
* **JSON-LD structured data**, canonical URLs and `hreflang` help search engines identify pages and their translations.
* **Open Graph** and **Twitter Cards** provide titles, descriptions and cover images for link previews.
* LoveIt supports **site verification** for Google, Bing, Yandex and Baidu.

### Social and Comments

* **[Gravatar](https://gravatar.com)** and **local avatars** supported
* Up to **84** social links supported
* Up to **30** share sites supported
* **[Disqus](https://disqus.com)** comment system supported
* **[Gitalk](https://github.com/gitalk/gitalk)** comment system supported
* **[Telegram](https://comments.app/)** comment system supported
* **[utterances](https://utteranc.es/)** comment system supported
* **[giscus](https://giscus.app/)** comment system supported
* **[Waline](https://waline.js.org/)** comment system supported
* **[Twikoo](https://twikoo.js.org/)** comment system supported
* **[Mastodon](https://joinmastodon.org/)** comment system supported
* **[Comentario](https://comentario.app/)** comment system supported
* **[Remark42](https://remark42.com/)** comment system supported

### Web Analytics

* **[Google Analytics](https://analytics.google.com/analytics)** supported
* **[Fathom Analytics](https://usefathom.com/)** supported
* **[Plausible Analytics](https://plausible.io/)** supported
* **[Yandex Metrica](https://metrica.yandex.com/)** supported

### Extended Features

* Extended Markdown syntax for **[Font Awesome](https://fontawesome.com/) icons**
* Extended Markdown syntax for **ruby annotation**
* Extended Markdown syntax for **fraction**
* **Mapbox** shortcode supported by [Mapbox GL JS](https://docs.mapbox.com/mapbox-gl-js)
* **Music player** shortcode for local music and, through a [Meting](https://github.com/metowolf/Meting) API, songs from platforms such as NetEase Cloud Music
* **Bilibili player** shortcode
* **Video** shortcode for video files
* Kinds of **admonitions** shortcode
* **Tabs** shortcode
* **Cards** shortcode
* **Steps** shortcode
* **Icon** shortcode
* **Code file** shortcode
* **Custom style** shortcode
* **Custom script** shortcode
* **Animated typing** shortcode
* **Cookie consent** dialog that can keep analytics off until the reader allows them
* **Person** shortcode
* ...

## [Documentation](https://hugoloveit.com/categories/documentation/)

[Basic configuration](https://hugoloveit.com/theme-documentation-basics/#basic-configuration) · [Troubleshooting](https://hugoloveit.com/theme-documentation-basics/#troubleshooting) · [Upgrade the theme](https://hugoloveit.com/theme-documentation-basics/#upgrade-the-theme)

To preview the documentation locally, use the Node.js version in `.nvmrc` and run these commands from the root of the LoveIt repository.

```bash
npm ci --ignore-scripts
npm run dev
```

Development uses `.hvm` to pin Hugo and npm to provide Dart Sass. Run `npm run build` for production; see the [development guide](docs/development.md) for version overrides, search and tests.

## Compatibility

| LoveIt branch or version | Supported Hugo versions |
|:-------------------------|:-----------------------:|
| master(Unstable)         |       >= 0.163.0        |
| **0.4.X(Recommended)**   |       >= 0.146.0        |
| 0.3.X(Outdated)          |    0.128.0 - 0.145.0    |
| 0.2.X(Outdated)          |    0.68.0 - 0.127.0     |

The master branch supports these browsers and later versions (Safari on macOS, iOS and iPadOS):

| Browser | Released |
|:-:|:-:|
| [![Chrome 131+][browser-chrome]](https://developer.mozilla.org/en-US/docs/Glossary/Google_Chrome) | 2024-11-12 |
| [![Edge 131+][browser-edge]](https://developer.mozilla.org/en-US/docs/Glossary/Microsoft_Edge) | 2024-11-14 |
| [![Firefox 132+][browser-firefox]](https://developer.mozilla.org/en-US/docs/Glossary/Mozilla_Firefox) | 2024-10-29 |
| [![Safari 18+][browser-safari]](https://developer.mozilla.org/en-US/docs/Glossary/Apple_Safari) | 2024-09-16 |

[browser-chrome]: https://img.shields.io/badge/Chrome-131%2B-4285f4?style=flat&logo=googlechrome&logoColor=white&labelColor=334155
[browser-edge]: https://img.shields.io/badge/Edge-131%2B-0078d7?style=flat&logo=data:image/svg%2bxml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA1MTIgNTEyIj48cGF0aCBmaWxsPSIjZmZmIiBkPSJNMTIwLjEgMzcuNGM0MS0yNS4yIDg3LjYtMzguMiAxMzQuOS0zNy40IDE2OCAwIDI1NyAxMjMuOCAyNTcgMjE5LjUtLjEgMzIuNy0xMyA2My45LTM1LjkgODcuMi0yMi45IDIzLjItNTQgMzYuNS04Ni43IDM3LTc1LjIgMC05MS41LTIzLjEtOTEuNS0zMiAwLTMuOCAxLjItNi4yIDQuOC05LjRsMS0xLjIgLjQtMS42YzEwLjUtMTEuNSAxNS45LTI2LjIgMTUuOS00MS42IDAtNzguNy04Mi4yLTE0Mi43LTE4NC0xNDIuNy0zNy41LS4zLTc0LjUgOC45LTEwNy41IDI2LjkgMjctNTcuNSA4Mi43LTk3LjYgOTEuMy0xMDMuOCAuOC0uNiAuMy0uOCAuMy0uOHptMTUuNiAzMTguMWMtMS40IDMwIDQuNiA2MCAxNi40IDg3LjIgMTMuNiAyNi40IDMyLjcgNTEgNTYuNSA2OS4zLTU5LjUtMTEuNS0xMTEuNS00My45LTE0OS40LTg5LjMtMzguMS00Ni40LTU5LjItMTA0LjMtNTkuMi0xNjQuOCAwLTUxLjIgNjIuNC05NC40IDEzNi05NC40IDM2LjYtLjYgNzIuNCAxMC45IDEwMS44IDMyLjdsLTMuNiAxLjJjLTUxLjUgMTcuNi05OC41IDkwLjctOTguNSAxNTguMXpNNDY5LjggNDAwbC0uNyAuMWMtMTEuOCAxOC44LTI1LjkgMzUuMS00Mi4yIDQ5LjUtMzAuOCAyOC02OC4xIDQ1LjUtMTA4LjggNDkuOS0xOC42IC4zLTM2LjgtMy4yLTUzLjgtMTEuNC0yNS42LTEwLjMtNDcuMS0zMC02MS42LTUzLTE0LjQtMjMuOS0yMS4xLTUxLjctMTktNzkuNi0uNi0yMC4xIDUuNC00MC4zIDE1LTU4LjIgMTMuOSAzMy4xIDM3LjUgNjEuMyA2Ny42IDgwLjhzNjUuNSAyOS41IDEwMS40IDI4LjZjMzEgLjMgNjIuMS02LjcgOTAuMi0yMC41bDEuOS0uOWMzLjktMi4zIDcuNy0zLjkgMTEuNiAwIDQuNSA0LjkgMS44IDkuMi0xLjIgMTQtLjIgLjItLjMgLjUtLjQgLjd6Ii8%2BPC9zdmc%2B&logoColor=white&labelColor=334155
[browser-firefox]: https://img.shields.io/badge/Firefox-132%2B-ff7139?style=flat&logo=firefoxbrowser&logoColor=white&labelColor=334155
[browser-safari]: https://img.shields.io/badge/Safari-18%2B-006cff?style=flat&logo=safari&logoColor=white&labelColor=334155

## Multilingual and i18n

LoveIt supports the following languages:

* English
* Simplified Chinese
* Traditional Chinese
* French
* Polish
* Portuguese (Brazil)
* Italian
* Spanish
* German
* Serbian
* Russian
* Romanian
* Vietnamese
* Arabic
* Catalan
* Thai
* Telugu
* Indonesian
* Turkish
* Korean
* Hindi
* Dutch
* Bengali
* Japanese
* Swedish
* Ukrainian
* [Contribute with a new language](https://github.com/dillonzq/LoveIt/pulls)

[Languages Compatibility](https://hugoloveit.com/theme-documentation-basics/#language-compatibility)

## Questions, ideas, bugs, pull requests

Ask questions and share ideas in [Discussions](https://github.com/dillonzq/LoveIt/discussions). Before reporting a bug, search [existing issues](https://github.com/dillonzq/LoveIt/issues).

Before opening a pull request, read the [contributing guide](CONTRIBUTING.md). Report security vulnerabilities privately as described in the [security policy](SECURITY.md). Changes between versions are listed in the [changelog](CHANGELOG.md).

## License

LoveIt is licensed under the **MIT** license. Check the [LICENSE file](https://github.com/dillonzq/LoveIt/blob/master/LICENSE) for details.

The MIT license covers the theme's own code only. Bundled third-party libraries keep their own licenses, listed in [`assets/lib/VERSION.md`](https://github.com/dillonzq/LoveIt/blob/master/assets/lib/VERSION.md). One of them is not permissive:

* [Mapbox GL JS](https://docs.mapbox.com/mapbox-gl-js) is proprietary and follows the Mapbox Terms of Service.

## Star History

<p align="center">
  <a href="https://www.star-history.com/?repos=dillonzq%2FLoveIt&amp;type=date&amp;legend=top-left">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=dillonzq/LoveIt&amp;type=date&amp;theme=dark&amp;legend=top-left">
      <img src="https://api.star-history.com/chart?repos=dillonzq/LoveIt&amp;type=date&amp;legend=top-left" alt="GitHub stars over time for LoveIt" width="640">
    </picture>
  </a>
</p>

## Special Thanks

LoveIt is based on [LeaveIt](https://github.com/liuzc/LeaveIt) and [KeepIt](https://github.com/Fastbyte01/KeepIt). Thank you to the authors of both themes for sharing the designs and code that gave LoveIt its start.

We also thank the authors of the following projects used in LoveIt:

* [Font Awesome](https://fontawesome.com/)
* [Simple Icons](https://github.com/simple-icons/simple-icons)
* [algoliasearch](https://github.com/algolia/algoliasearch-client-javascript)
* [Fuse.js](https://fusejs.io/)
* [Pagefind](https://pagefind.app/)
* [PhotoSwipe](https://photoswipe.com/)
* [KaTeX](https://katex.org/)
* [mermaid](https://github.com/mermaid-js/mermaid)
* [Pele](https://github.com/obsidianmd/pele)
* [ECharts](https://echarts.apache.org/)
* [Mapbox GL JS](https://docs.mapbox.com/mapbox-gl-js)
* [Meting](https://github.com/metowolf/Meting)
* [Gitalk](https://github.com/gitalk/gitalk)
* [Waline](https://waline.js.org/)
* [Twikoo](https://twikoo.js.org/)
* [DOMPurify](https://github.com/cure53/DOMPurify)

## Author

[Dillon](https://dillonzq.com)
