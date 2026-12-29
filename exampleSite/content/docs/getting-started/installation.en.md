---
weight: 101
title: "Installation"
description: "Check version requirements, create a Hugo project, and install the LoveIt theme."
---

These steps create a new site with the theme. If you are new to Hugo, read its [quick start](https://gohugo.io/getting-started/quick-start/) first.

## Requirements {#requirements}

Install [:(far fa-file-archive): Hugo](https://gohugo.io/installation/) **0.163.0 or later**.

[Hugo Modules](#hugo-module), the recommended way to install the theme, use [Go](https://go.dev/doc/install) and [Git](https://git-scm.com/downloads). The [release .zip file](#release-zip) needs neither.

Install [Dart Sass](https://gohugo.io/functions/css/sass/#dart-sass) only if you still have [custom styles in Sass](/docs/upgrade/sass-to-css/), which are deprecated. The extended edition of Hugo does not replace it.

If you are upgrading from LoveIt 0.3.X, read [Upgrade from 0.3.X](/docs/upgrade/from-0-3/) first.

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

The **LoveIt** theme's repository is: [https://github.com/dillonzq/LoveIt](https://github.com/dillonzq/LoveIt).

Install a released version of the theme, as each method below does.
The `release` branch always points to the latest release.
The `master` branch is where the theme is developed, so it may contain unreleased and unstable changes.
To upgrade the theme later, see [Upgrade the Theme](/docs/upgrade/upgrade-the-theme/).

### Hugo Module (Recommended) {#hugo-module}

With [Hugo Modules](https://gohugo.io/hugo-modules/), Hugo downloads the theme itself and records its version in `go.mod`,
so you do not keep a copy of the theme in your site. This needs [Go](https://go.dev/doc/install) and [Git](https://git-scm.com/downloads).
Make your site a Hugo Module with any module path, such as the path of your repository, then get the theme.
Hugo picks its latest release:

```bash
hugo mod init github.com/username/my_website
hugo mod get github.com/dillonzq/LoveIt
```

Commit `go.mod` and `go.sum` with your site.
The [basic configuration](/docs/getting-started/first-site/#basic-configuration) uses the theme with `theme = "github.com/dillonzq/LoveIt"`.

The following methods put the theme in the `themes/LoveIt` directory instead.
With them, set `theme = "LoveIt"` in the basic configuration.

### Git Submodule {#git-submodule}

Make your site directory a Git repository and add the `release` branch of the theme as a submodule:

```bash
git init
git submodule add -b release https://github.com/dillonzq/LoveIt.git themes/LoveIt
```

Your site repository records the version of the theme, and `-b release` lets you [upgrade it](/docs/upgrade/upgrade-the-theme/) to the next release.

### Release .zip File {#release-zip}

Open the [latest release](https://github.com/dillonzq/LoveIt/releases/latest) of the theme
and download its **:(far fa-file-archive): Source code (zip)**.
The archive extracts to a `LoveIt-x.y.z` directory (`x.y.z` is the version):
move it to the `themes` directory and rename it to `LoveIt`, so that the theme files are directly in `themes/LoveIt`.

### Git Clone {#git-clone}

Or, clone the `release` branch of this repository to the `themes` directory:

```bash
git clone -b release https://github.com/dillonzq/LoveIt.git themes/LoveIt
```

{{< admonition warning "Deploying from a Git repository" >}}
Build services such as Netlify, Vercel, Cloudflare Pages and GitHub Actions build from your site's repository,
so the theme must be in it as a Hugo Module, a submodule or the committed files of a release .zip, as above.
A Hugo Module also needs Go on the build service.
If you `git clone` the theme into `themes/` inside your site repository and commit it,
Git records only a reference to the nested repository, not its files.
The site then builds on your computer but not on the service,
which reports errors such as `template for shortcode "typeit" not found`
or `found no layout file for "html" for kind "home"`.
If you have already committed such a clone, switch it to the `release` branch and turn it into a submodule
(`git submodule add` reuses the existing clone and records the commit it has checked out):

```bash
git -C themes/LoveIt fetch origin
git -C themes/LoveIt checkout -B release origin/release
git rm --cached themes/LoveIt
git submodule add -b release https://github.com/dillonzq/LoveIt.git themes/LoveIt
git commit -m "Add LoveIt as a submodule"
```

If you changed the theme in that clone, push your commits to a fork and use the fork's URL instead:
a build service can only fetch commits that exist in the submodule's repository.

With GitHub Actions, check out the submodules too (`submodules: true` for `actions/checkout`).
Also set the Hugo version the service uses (for example the `HUGO_VERSION` environment variable on Netlify and Vercel)
to one this theme supports: older Hugo versions report the same `found no layout file` warnings.
{{< /admonition >}}
