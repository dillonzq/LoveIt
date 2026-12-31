---
weight: 101
title: "Installation"
description: "Check version requirements, create a Hugo project, and install the LoveIt theme."
---

Follow these steps to create a site with LoveIt. New to Hugo? Read its [quick start](https://gohugo.io/getting-started/quick-start/) first.

## Requirements {#requirements}

Install [{{< icon "far fa-file-archive" >}} Hugo](https://gohugo.io/installation/) **0.163.0 or later**.

[Hugo Modules](#hugo-module) (recommended) need [Go](https://go.dev/doc/install) and [Git](https://git-scm.com/downloads). The [release .zip file](#release-zip) needs neither.

Install [Dart Sass](https://gohugo.io/functions/css/sass/#dart-sass) only if you still use deprecated [Sass custom styles](/docs/upgrade/from-0-4/#sass-to-css). Hugo extended does not replace it.

Upgrading from an earlier version of LoveIt? Read the [upgrade guides](/docs/upgrade/) first.

{{< admonition note "LoveIt theme's compatibility" >}}

| LoveIt branch or version | Supported Hugo versions |
|:-------------------------|:-----------------------:|
| master(Unstable)         |        ≥ 0.163.0        |
| **0.4.X(Recommended)**   |        ≥ 0.146.0        |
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

{{< /admonition >}}

## Create Your Project {#create-your-project}

Create a site with the `hugo new site` command:

```bash
hugo new site my_website
cd my_website
```

## Install the Theme {#install-the-theme}

Repository: [https://github.com/dillonzq/LoveIt](https://github.com/dillonzq/LoveIt).

Each method below installs a released version.
The `release` branch always points to the latest release.
The `master` branch is for development and may contain unreleased changes.
For later updates, see [Upgrade the Theme](/docs/upgrade/upgrade-the-theme/).

### Hugo Module (Recommended) {#hugo-module}

[Hugo Modules](https://gohugo.io/hugo-modules/) download the theme and pin its version in `go.mod`. You do not store a copy of the theme in your site. This requires [Go](https://go.dev/doc/install) and [Git](https://git-scm.com/downloads).

Initialize your site with any module path (such as your repository path), then get the theme. Hugo picks the latest release:

```bash
hugo mod init github.com/username/my_website
hugo mod get github.com/dillonzq/LoveIt
```

Commit `go.mod` and `go.sum` with your site.
[Basic Configuration](/docs/getting-started/first-site/#basic-configuration) uses `theme = "github.com/dillonzq/LoveIt"`.

The other methods place the theme in `themes/LoveIt`.
Use `theme = "LoveIt"` with them.

### Git Submodule {#git-submodule}

Initialize a Git repository and add the `release` branch as a submodule:

```bash
git init
git submodule add -b release https://github.com/dillonzq/LoveIt.git themes/LoveIt
```

Your repository records the theme version. The `-b release` flag lets you [upgrade](/docs/upgrade/upgrade-the-theme/) to future releases.

### Release .zip File {#release-zip}

Open the [latest release](https://github.com/dillonzq/LoveIt/releases/latest) and download {{< icon "far fa-file-archive" >}} **Source code (zip)**.
Extract it, move `LoveIt-x.y.z` (`x.y.z` is the version) into `themes`, and rename it to `LoveIt`.
Theme files should live directly in `themes/LoveIt`.

### Git Clone {#git-clone}

Clone the `release` branch into `themes`:

```bash
git clone -b release https://github.com/dillonzq/LoveIt.git themes/LoveIt
```

{{< admonition warning "Deploying from a Git repository" >}}
Netlify, Vercel, Cloudflare Pages, and GitHub Actions build from your Git repository.
Add the theme as a Hugo Module, a submodule, or committed files from a release .zip.
Hugo Modules also require Go on the build service.

If you commit a `git clone` inside `themes/`, Git stores only a link to the nested repo, not its files.
Your site builds locally but fails on the build service with errors such as `template for shortcode "typeit" not found` or `found no layout file for "html" for kind "home"`.

To convert an existing clone into a submodule on `release` (`git submodule add` reuses the clone and records its commit):

```bash
git -C themes/LoveIt fetch origin
git -C themes/LoveIt checkout -B release origin/release
git rm --cached themes/LoveIt
git submodule add -b release https://github.com/dillonzq/LoveIt.git themes/LoveIt
git commit -m "Add LoveIt as a submodule"
```

If you modified the theme in that clone, push your commits to a fork and use the fork URL. Build services can only fetch commits present in the submodule repository.

If you use a submodule with GitHub Actions, set `submodules: true` on `actions/checkout`.
Also set a supported Hugo version on the service (such as `HUGO_VERSION` on Netlify and Vercel). Older Hugo versions trigger the same `found no layout file` warnings.
{{< /admonition >}}
