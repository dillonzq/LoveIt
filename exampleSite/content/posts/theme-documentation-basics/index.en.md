---
weight: 1
title: "Theme Documentation - Basics"
date: 2020-03-06T21:29:01+08:00
lastmod: 2020-03-06T21:29:01+08:00
draft: false
author: "Dillon"
description: "Install the LoveIt theme, configure and customize your site, and upgrade the theme later."
images: []
resources:
- name: "featured-image"
  src: "featured-image.jpg"

tags: ["installation", "configuration"]
categories: ["documentation"]

lightbox: true

toc:
  auto: false
---

Install the **LoveIt** theme, configure and customize your site, and upgrade the theme later.

<!--more-->

[Troubleshooting](#troubleshooting) · [Upgrade the theme](#upgrade-the-theme)

## 1 Requirements

Install [:(far fa-file-archive): Hugo](https://gohugo.io/installation/) **0.163.0 or later**.

[Hugo Modules](#hugo-module), the recommended way to install the theme, use [Go](https://go.dev/doc/install) and [Git](https://git-scm.com/downloads). The [release .zip file](#release-zip) needs neither.

Install [Dart Sass](https://gohugo.io/functions/css/sass/#dart-sass) only if you still have [custom styles in Sass](#migrate-from-sass), which are deprecated. The extended edition of Hugo does not replace it.

If you are upgrading from LoveIt 0.3.X, read [Upgrade from 0.3.X](#upgrade-from-0-3) first.

## 2 Installation

These steps create a new site with the theme. If you are new to Hugo, read its [quick start](https://gohugo.io/getting-started/quick-start/) first.

### 2.1 Create Your Project

Create a site with the `hugo new site` command:

```bash
hugo new site my_website
cd my_website
```

### 2.2 Install the Theme

The **LoveIt** theme's repository is: [https://github.com/dillonzq/LoveIt](https://github.com/dillonzq/LoveIt).

Install a released version of the theme, as each method below does.
The `release` branch always points to the latest release.
The `master` branch is where the theme is developed, so it may contain unreleased and unstable changes.
To upgrade the theme later, see [Upgrade the Theme](#upgrade-the-theme).

#### 2.2.1 Hugo Module (Recommended) {#hugo-module}

With [Hugo Modules](https://gohugo.io/hugo-modules/), Hugo downloads the theme itself and records its version in `go.mod`,
so you do not keep a copy of the theme in your site. This needs [Go](https://go.dev/doc/install) and [Git](https://git-scm.com/downloads).
Make your site a Hugo Module with any module path, such as the path of your repository, then get the theme.
Hugo picks its latest release:

```bash
hugo mod init github.com/username/my_website
hugo mod get github.com/dillonzq/LoveIt
```

Commit `go.mod` and `go.sum` with your site.
The [basic configuration](#basic-configuration) below uses the theme with `theme = "github.com/dillonzq/LoveIt"`.

The following methods put the theme in the `themes/LoveIt` directory instead.
With them, set `theme = "LoveIt"` in the basic configuration.

#### 2.2.2 Git Submodule

Make your site directory a Git repository and add the `release` branch of the theme as a submodule:

```bash
git init
git submodule add -b release https://github.com/dillonzq/LoveIt.git themes/LoveIt
```

Your site repository records the version of the theme, and `-b release` lets you [upgrade it](#upgrade-the-theme) to the next release.

#### 2.2.3 Release .zip File {#release-zip}

Open the [latest release](https://github.com/dillonzq/LoveIt/releases/latest) of the theme
and download its **:(far fa-file-archive): Source code (zip)**.
The archive extracts to a `LoveIt-x.y.z` directory (`x.y.z` is the version):
move it to the `themes` directory and rename it to `LoveIt`, so that the theme files are directly in `themes/LoveIt`.

#### 2.2.4 Git Clone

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

### 2.3 Basic Configuration {#basic-configuration}

Edit `hugo.toml` in the root of your site.

```toml
baseURL = "http://example.org/"

# Change the default theme to be used when building the site with Hugo
# the module path of the theme as a Hugo Module, or "LoveIt" for the theme in the "themes/LoveIt" directory
theme = "github.com/dillonzq/LoveIt"

# website title
title = "My New Hugo Site"

# language code ["en", "zh-CN", "fr", "pl", ...]
locale = "en"
# language name ["English", "简体中文", "Français", "Polski", ...]
label = "English"

# Menu config
[menu]
  [[menu.main]]
    weight = 1
    identifier = "posts"
    # you can add extra information before the name (HTML format is supported), such as icons
    pre = ""
    # you can add extra information after the name (HTML format is supported), such as icons
    post = ""
    name = "Posts"
    url = "/posts/"
    # title will be shown when you hover on this menu link
    title = ""
  [[menu.main]]
    weight = 2
    identifier = "tags"
    pre = ""
    post = ""
    name = "Tags"
    url = "/tags/"
    title = ""
  [[menu.main]]
    weight = 3
    identifier = "categories"
    pre = ""
    post = ""
    name = "Categories"
    url = "/categories/"
    title = ""

# Markup related configuration in Hugo
[markup]
  # Syntax Highlighting (https://gohugo.io/content-management/syntax-highlighting)
  [markup.highlight]
    # false is a necessary configuration (https://github.com/dillonzq/LoveIt/issues/158)
    noClasses = false
```

{{< admonition >}}
Set the theme in `hugo.toml`, as above, so that you do not need the `--theme` option for each command.
{{< /admonition >}}

### 2.4 Create Your First Post

Posts are in the `content/posts` directory. Create one:

```bash
hugo new posts/first_post.md
```

Open `content/posts/first_post.md`, change the `title` and write some content below the front matter.

Other pages, such as an about page, are outside `content/posts`: create one with `hugo new about.md`.
See [Contents Organization](../theme-documentation-content#contents-organization) for where to keep your files.

{{< admonition >}}
New pages, including posts, are drafts (`draft: true`), which Hugo leaves out of the site. To publish a page, set `draft: false` in its front matter.
{{< /admonition >}}

### 2.5 Launching the Website Locally

Start the local server:

```bash
hugo server -D
```

Open `http://localhost:1313`. The `-D` (`--buildDrafts`) flag includes drafts in the preview.

![Basic configuration preview](basic-configuration-preview.png "Basic configuration preview")

{{< admonition tip >}}
The page refreshes when you save a file.
{{< /admonition >}}

{{< admonition >}}
Some features of the theme use `.Scratch` in Hugo.
Add `--disableFastRender` for a reliable live preview of the page you are editing:

```bash
hugo server -D --disableFastRender
```

{{< /admonition >}}

### 2.6 Build the Website

When your site is ready to deploy, build it:

```bash
hugo
```

Hugo writes the site to the `public` directory, which you can deploy on any web server.

{{< admonition tip >}}
The website can be automatically published and hosted with [Netlify](https://gohugo.io/host-and-deploy/deploy-to-netlify/),
[GitHub Pages](https://gohugo.io/host-and-deploy/deploy-to-github-pages/), [AWS Amplify](https://gohugo.io/host-and-deploy/deploy-to-aws-amplify/),
[Render](https://gohugo.io/host-and-deploy/deploy-to-render/) and [more](https://gohugo.io/host-and-deploy/).
Set up Go on the service for a Hugo Module, and Dart Sass if the site [needs it](#1-requirements), as these guides describe.
{{< /admonition >}}

## 3 Configuration

### 3.1 Site Configuration {#site-configuration}

This sample `hugo.toml` combines [Hugo settings](https://gohugo.io/configuration/), [menus](#basic-configuration) and theme parameters. Copy only the parts you need. The example changes Git integration, output formats and permalinks, among other settings.

Please open the code block below to view the complete sample configuration :(far fa-hand-point-down)::

```toml
baseURL = "http://example.org/"

# Change the default theme to be used when building the site with Hugo
# the module path of the theme as a Hugo Module, or "LoveIt" for the theme in the "themes/LoveIt" directory
theme = "github.com/dillonzq/LoveIt"

# website title
title = "My New Hugo Site"

# language code ["en", "zh-CN", "fr", "pl", ...]
locale = "en"
# language name ["English", "简体中文", "Français", "Polski", ...]
label = "English"
# whether to include Chinese/Japanese/Korean
hasCJKLanguage = false

# copyright description used only for seo schema
copyright = ""

# whether to use robots.txt
enableRobotsTXT = true
# whether to use git commit log
enableGitInfo = true
# whether to use emoji code
enableEmoji = true

# Pagination config
[pagination]
  disableAliases = false
  pagerSize = 10
  path = "page"

# Menu config
[menu]
  [[menu.main]]
    weight = 1
    identifier = "posts"
    # you can add extra information before the name (HTML format is supported), such as icons
    pre = ""
    # you can add extra information after the name (HTML format is supported), such as icons
    post = ""
    name = "Posts"
    url = "/posts/"
    # title will be shown when you hover on this menu link
    title = ""
  [[menu.main]]
    weight = 2
    identifier = "tags"
    pre = ""
    post = ""
    name = "Tags"
    url = "/tags/"
    title = ""
  [[menu.main]]
    weight = 3
    identifier = "categories"
    pre = ""
    post = ""
    name = "Categories"
    url = "/categories/"
    title = ""

[params]
  # site default theme ["auto", "light", "dark"]
  defaultTheme = "auto"
  # public git repo url only then enableGitInfo is true
  gitRepo = ""
  # {{< version 0.1.1 >}} which hash function used for SRI, when empty, no SRI is used
  # ["sha256", "sha384", "sha512", "md5"]
  fingerprint = ""
  # {{< version 0.2.0 >}} date format
  dateFormat = "2006-01-02"
  # website title for Open Graph and Twitter Cards, used when the site has no title
  title = ""
  # website description for RSS, SEO, Open Graph and Twitter Cards
  description = "This is my new Hugo site"
  # default images for Open Graph and Twitter Cards when a page has none (path under "static/" or "assets/", or a URL)
  images = []

# Author config
  [params.author]
    name = "xxxx"
    email = ""
    link = ""
    # {{< version 0.4.2 >}} author avatar shown in the post meta instead of the user icon (path under "static/" or "assets/", or URL)
    avatar = ""
    # {{< version 0.4.3 >}} job title of the author in the structured data (JSON-LD)
    jobTitle = ""
    # {{< version 0.4.3 >}} profile URLs of the author in the structured data (JSON-LD), such as GitHub, LinkedIn or Mastodon
    sameAs = []
    # {{< version 0.4.5 >}} other name of the author in the structured data (JSON-LD), such as a nickname
    alternateName = ""

  # {{< version 0.4.3 >}} other authors, each referenced in the front matter by its key, such as "author: alice" or "authors: [alice, bob]"
  # with the options of params.author except email
  [params.authors.alice]
    name = "Alice"
    link = ""
    avatar = ""
    jobTitle = ""
    sameAs = []

  # Header config
  [params.header]
    # desktop header mode ["fixed", "normal", "auto"]
    desktopMode = "fixed"
    # mobile header mode ["fixed", "normal", "auto"]
    mobileMode = "auto"
    # {{< version 0.2.0 >}} Header title config
    [params.header.title]
      # URL of the LOGO
      logo = ""
      # {{< version 0.4.5 changed >}} title name, the site title when not set; an empty string shows no name
      # name = "My New Hugo Site"
      # you can add extra information before the name (HTML format is supported), such as icons
      pre = ""
      # you can add extra information after the name (HTML format is supported), such as icons
      post = ""
      # {{< version 0.2.5 >}} whether to use typeit animation for title name
      typeit = false

  # Footer config
  [params.footer]
    enable = true
    # {{< version 0.2.0 >}} Custom content (HTML format is supported)
    custom = ''
    # {{< version 0.2.0 >}} whether to show Hugo and theme info
    hugo = true
    # {{< version 0.2.0 >}} whether to show copyright info
    copyright = true
    # {{< version 0.2.0 >}} whether to show the author
    author = true
    # Site creation time
    since = 2022
    # ICP info only in China (HTML format is supported)
    icp = ""
    # license info (HTML format is supported)
    license = ""

  # {{< version 0.2.0 >}} Section page config
  [params.section]
    # {{< version 0.5.0 >}} how a section page lists its pages ("archive", "summary", "simple", "cards" or "none")
    listStyle = "archive"
    # number of pages listed on each section page
    paginate = 20
    # date format (month and day)
    dateFormat = "01-02"
    # number of RSS items
    rss = 10

  # {{< version 0.2.0 >}} List (category or tag) page config
  [params.list]
    # number of pages listed on each list page
    paginate = 20
    # date format (month and day)
    dateFormat = "01-02"
    # number of RSS items
    rss = 10

  # {{< version 0.2.0 >}} App icon config
  [params.app]
    # optional site title override for the app when added to an iOS home screen or Android launcher, the site title when empty
    title = ""
    # whether to omit favicon resource links
    noFavicon = false
    # modern SVG favicon to use in place of older style .png and .ico files
    svgFavicon = ""
    # browser theme color in the light theme
    themeColor = "#ffffff"
    # {{< version 0.4.3 >}} browser theme color in the dark theme
    themeColorDark = "#1b1c20"

  # {{< version 0.2.0 >}} Search config
  [params.search]
    enable = false
    # {{< version 0.4.3 changed >}} type of search engine ["fuse", "algolia", "pagefind", "hugo"]
    type = "fuse"
    # max index length of the chunked content
    contentLength = 4000
    # placeholder of the search bar
    placeholder = ""
    # {{< version 0.2.1 >}} max number of results length
    maxResultLength = 10
    # {{< version 0.2.3 >}} snippet length of the result
    snippetLength = 30
    # {{< version 0.2.1 >}} HTML tag name of the highlight part in results
    highlightTag = "em"
    # {{< version 0.2.4 >}} whether to use the absolute URL based on the baseURL in search index
    absoluteURL = false
    [params.search.algolia]
      index = ""
      appID = ""
      searchKey = ""
    # {{< version 0.4.0 >}} {{< link "https://fusejs.io/api/options.html" "Fuse.js" >}} options
    [params.search.fuse]
      isCaseSensitive = false
      minMatchCharLength = 2
      findAllMatches = false
      location = 0
      threshold = 0.3
      distance = 100
      ignoreLocation = true # {{< version 0.4.3 changed >}} match anywhere in the content
    # {{< version 0.4.0 >}} {{< link "https://pagefind.app/" "Pagefind" >}} config
    [params.search.pagefind]
      # directory of the Pagefind index, relative to the baseURL
      basePath = "/_pagefind/"

  # Home page config
  [params.home]
    # {{< version 0.5.0 >}} {{< link "../theme-documentation-content#home-template" "template of the home page" >}}:
    # "profile", "landing" or the name of your own
    template = "profile"
    # {{< version 0.2.0 >}} number of RSS items
    rss = 10
    # Home page profile
    [params.home.profile]
      enable = true
      # Gravatar Email for preferred avatar in home page
      gravatarEmail = ""
      # URL of avatar shown in home page
      avatarURL = ""
      # {{< version 0.2.7 changed >}} title shown in home page (HTML format is supported)
      title = ""
      # subtitle shown in home page (HTML format is supported)
      subtitle = "This is my new Hugo site"
      # whether to use typeit animation for subtitle
      typeit = true
      # {{< version 0.4.0 >}} extra text shown below the subtitle, such as a quote or a short summary (HTML format is supported)
      extra = ""
      # {{< version 0.4.0 >}} whether to show the extra text in italic
      extraItalic = true
      # {{< version 0.4.5 changed >}} whether to show social links,
      # or a list of the links to show in order, such as ["GitHub", "Email", "RSS"]
      social = true
      # {{< version 0.2.0 >}} disclaimer (HTML format is supported)
      disclaimer = ""
    # Home page posts
    [params.home.posts]
      enable = true
      # {{< version 0.5.0 >}} sections listed on the home page and in its RSS feed
      sections = ["posts"]
      # number of posts listed on each home page
      paginate = 6

  # Social config about the author
  [params.social]
    GitHub = ""
    Linkedin = ""
    X = "" # {{< version 0.3.1 >}}
    Twitter = "" # {{< version 0.3.1 deprecated >}}
    Instagram = ""
    Facebook = ""
    Telegram = ""
    Medium = ""
    Gitlab = ""
    Youtubelegacy = ""
    Youtubecustom = ""
    Youtubechannel = ""
    Tumblr = ""
    Quora = ""
    Keybase = ""
    Pinterest = ""
    Reddit = ""
    Codepen = ""
    FreeCodeCamp = ""
    Bitbucket = ""
    Stackoverflow = ""
    Weibo = ""
    Odnoklassniki = ""
    VK = ""
    Flickr = ""
    Xing = ""
    Snapchat = ""
    Soundcloud = ""
    Spotify = ""
    Bandcamp = ""
    Paypal = ""
    Fivehundredpx = ""
    Mix = ""
    Goodreads = ""
    Lastfm = ""
    Foursquare = ""
    Hackernews = ""
    Kickstarter = ""
    Patreon = ""
    Steam = ""
    Twitch = ""
    Strava = ""
    Skype = "" # {{< version 0.4.3 deleted >}}
    Whatsapp = ""
    Zhihu = ""
    Douban = ""
    Wellfound = "" # {{< version 0.4.3 changed >}} formerly Angellist, which still works
    Slideshare = ""
    Jsfiddle = ""
    Deviantart = ""
    Behance = ""
    Dribbble = ""
    Wordpress = ""
    Vine = "" # {{< version 0.4.3 deleted >}}
    Googlescholar = ""
    Researchgate = ""
    Mastodon = ""
    Thingiverse = ""
    Devto = ""
    Gitea = ""
    XMPP = ""
    Matrix = ""
    Bilibili = ""
    Discord = ""
    DiscordInvite = ""
    Lichess = ""
    ORCID = ""
    Pleroma = ""
    Kaggle = ""
    MediaWiki = ""
    Plume = ""
    HackTheBox = ""
    RootMe = ""
    Malt = "" # {{< version 0.3.0 >}}
    TikTok = "" # {{< version 0.3.0 >}}
    TryHackMe = "" # {{< version 0.3.0 >}}
    Codeberg = "" # {{< version 0.3.0 >}}
    HuggingFace = "" # {{< version 0.3.1 >}}
    Threads = "" # {{< version 0.3.1 >}}
    LeetCode = "" # {{< version 0.3.1 >}}
    LeetCodeCN = ""
    Bluesky = "" # {{< version 0.3.1 >}}
    Email = ""
    Phone = ""
    RSS = "" # {{< version 0.2.0 >}}

  # {{< version 0.4.3 >}} Image config
  [params.image]
    # widths in pixels of the WebP copies in the srcset of content images
    # (Markdown images, the image shortcode, featured images), smallest to largest;
    # widths not below the width of an image become one copy at its own width, and the largest width
    # caps the copies; the src is the widest copy of at most 1024 pixels (else the narrowest copy);
    # [] turns the copies off
    widths = [480, 768, 1024, 1440, 1920]
    # sizes attribute of those images, which tells the browser how wide the image is shown
    # ("" uses the width of the content column of the theme)
    sizes = ""

  # {{< version 0.2.0 changed >}} Page global config
  [params.page]
    # {{< version 0.2.0 >}} whether to hide a post from the home page
    hiddenFromHomePage = false
    # {{< version 0.2.0 >}} whether to hide a page from search results
    hiddenFromSearch = false
    # {{< version 0.4.3 >}} whether to ask search engines not to index a page, see "Search Engines and robots.txt" below
    hiddenFromSearchEngines = false
    # {{< version 0.4.5 >}} whether to open the linked images of the content (such as those with a caption) in a lightbox
    lightbox = false
    # {{< version 0.2.0 >}} whether to enable the ruby extended syntax
    ruby = true
    # {{< version 0.2.0 >}} whether to enable the fraction extended syntax
    fraction = true
    # {{< version 0.2.0 >}} whether to enable the fontawesome extended syntax
    fontawesome = true
    # {{< version 0.4.2 >}} when to load the Font Awesome stylesheet and webfonts ["auto", true, false]
    # "auto": only on pages with icons that cannot be inline SVG, such as "fas fa-spinner fa-spin";
    # true: always, e.g. for your own layouts or scripts that add Font Awesome classes; false: never
    fontawesomeCSS = "auto"
    # whether to show link to Raw Markdown content of the content
    linkToMarkdown = true
    # {{< version 0.5.0 >}} link to edit the source file of a post or a page of a documentation, such as "https://github.com/me/site/edit/main/{path}",
    # where {path} is the path of the file in the site, such as "content/posts/hello.md"; "" shows none
    editURL = ""
    # {{< version 0.4.3 >}} whether to show "Originally published at" with a link to canonicalURL in the front matter of a post
    linkToCanonical = true
    # {{< version 0.2.4 >}} whether to show the full text content in RSS
    rssFullText = false
    # {{< version 0.4.5 changed >}} share buttons of the posts, in order; [] shows none. The names are:
    # X, Threads, Facebook, Linkedin, Whatsapp, Viber, Pinterest, Tumblr, HackerNews, Reddit,
    # VK, Buffer, Xing, Line, Instapaper, Flipboard, Weibo, Blogger, Odnoklassniki, Evernote,
    # Trello, Diaspora, Mix, Telegram, Bluesky, Email, Douban, Qzone, Pinboard, WordPress
    share = ["X", "Threads", "Facebook", "HackerNews", "Line", "Weibo", "Diaspora", "Telegram"]
    # {{< version 0.2.0 >}} Table of the contents config
    [params.page.toc]
      # whether to enable the table of the contents of posts and documentation, other pages need `toc: true` in their front matter
      enable = true
      # {{< version 0.2.9 >}} whether to keep the static table of the contents in front of the content
      keepStatic = false
      # whether to make the table of the contents in the sidebar automatically collapsed
      auto = true
    # {{< version 0.2.0 changed >}} {{< link "https://katex.org/" KaTeX >}} mathematical formulas
    [params.page.math]
      enable = false
      # {{< version 0.2.11 changed >}} default inline delimiter is $ ... $ and \( ... \)
      inlineLeftDelimiter = ""
      inlineRightDelimiter = ""
      # {{< version 0.2.11 changed >}} default block delimiter is $$ ... $$, \[ ... \], \begin{equation} ... \end{equation} and some other functions
      blockLeftDelimiter = ""
      blockRightDelimiter = ""
      # KaTeX extension copy_tex
      copyTex = true
      # KaTeX extension mhchem
      mhchem = true
    # {{< version 0.2.0 >}} Code config
    [params.page.code]
      # whether to show the copy button of the code block
      copy = true
      # {{< version 0.5.0 >}} whether to show the icon of the language in the header of code blocks
      icon = true
      # collapse the whole block by default if it has more lines than this
      maxShownLines = 50
      # {{< version 0.4.2 >}} whether to show the line numbers of code blocks by default
      # readers can toggle them with a button in the header of a code block
      lineNos = false
      # {{< version 0.4.2 >}} whether to wrap the long lines of code blocks by default
      # readers can toggle it with a button in the header of a code block
      wrap = false
    [params.page.code.render]
      # whether to render goat diagrams in code blocks
      goat = true
      # whether to render mermaid diagrams in code blocks
      mermaid = true
      # {{< version 0.5.0 >}} whether to render echarts code blocks as charts
      echarts = true
    # {{< version 0.4.2 >}} Mermaid diagram config
    [params.page.mermaid]
      # renderer of the mermaid code blocks and shortcodes ["pele", "mermaid"]
      # "pele": the lightweight {{< link "https://pele.run" Pele >}} renderer, colors follow the theme without re-rendering,
      # but its layout differs from Mermaid and it has no HTML labels or click callbacks
      # "mermaid": the {{< link "https://mermaid.js.org" Mermaid >}} library
      renderer = "pele"
    # {{< version 0.2.0 >}} {{< link "https://docs.mapbox.com/mapbox-gl-js" "Mapbox GL JS" >}} config
    [params.page.mapbox]
      # access token of Mapbox GL JS
      accessToken = ""
      # style for the light theme
      lightStyle = "mapbox://styles/mapbox/light-v11?optimize=true"
      # style for the dark theme
      darkStyle = "mapbox://styles/mapbox/dark-v11?optimize=true"
      # whether to add {{< link "https://docs.mapbox.com/mapbox-gl-js/api#navigationcontrol" NavigationControl >}}
      navigation = true
      # whether to add {{< link "https://docs.mapbox.com/mapbox-gl-js/api#geolocatecontrol" GeolocateControl >}}
      geolocate = true
      # whether to add {{< link "https://docs.mapbox.com/mapbox-gl-js/api#scalecontrol" ScaleControl >}}
      scale = true
      # whether to add {{< link "https://docs.mapbox.com/mapbox-gl-js/api#fullscreencontrol" FullscreenControl >}}
      fullscreen = true
    # {{< version 0.4.0 >}} config of the music shortcode, which gets platform songs through a {{< link "https://github.com/metowolf/Meting" "Meting" >}} API
    [params.page.music]
      # Meting API URL, supports :server, :type, :id, :auth and :r placeholders
      api = "https://api.injahow.cn/meting/?server=:server&type=:type&id=:id&r=:r"
    # {{< version 0.2.0 changed >}} Comment config
    [params.page.comment]
      enable = false
      # {{< version 0.4.3 >}} the comment system of the pages, see "One comment system per page" below
      # one of "disqus", "gitalk", "telegram", "utterances",
      # "giscus", "waline", "twikoo", "mastodon", "comentario" and "remark42"; no comments are shown when empty
      type = ""
      # {{< link "https://disqus.com/" Disqus >}} comment config
      [params.page.comment.disqus]
        # Disqus shortname to use Disqus on pages
        shortname = ""
      # {{< link "https://github.com/gitalk/gitalk" Gitalk >}} comment config
      # clientSecret is published in any page with Gitalk enabled, see "Notes about comment systems" below
      [params.page.comment.gitalk]
        owner = ""
        repo = ""
        clientId = ""
        clientSecret = ""
      # {{< version 0.2.0 >}} {{< link "https://comments.app/" "Telegram comments" >}} config
      [params.page.comment.telegram]
        siteID = ""
        limit = 5
        height = ""
        color = ""
        colorful = true
        dislikes = false
        outlined = false
      # {{< version 0.2.5 >}} {{< link "https://utteranc.es/" "utterances" >}} comment config
      [params.page.comment.utterances]
        # owner/repo
        repo = ""
        issueTerm = "pathname"
        label = ""
        lightTheme = "github-light"
        darkTheme = "github-dark"
      # giscus comment config (https://giscus.app/)
      [params.page.comment.giscus]
        # You can refer to the official documentation of giscus to use the following configuration.
        repo = ""
        repoId = ""
        category = "Announcements"
        categoryId = ""
        # automatically adapt the current theme i18n configuration when empty
        lang = ""
        mapping = "pathname"
        reactionsEnabled = "1"
        emitMetadata = "0"
        inputPosition = "bottom"
        lazyLoading = false
        lightTheme = "light"
        darkTheme = "dark"
      # {{< version 0.3.1 >}} {{< link "https://waline.js.org/" "Waline" >}} comment config
      # {{< version 0.4.0 changed >}} the bundled client is Waline v3, which requires a Waline server v1.27.1 or later
      [params.page.comment.waline]
        serverURL = ""
        # automatically adapt the current theme i18n configuration when empty
        lang = ""
        # emoji presets, the Waline default is used when empty
        emoji = []
        # {{< version 0.4.3 >}} {{< version 0.4.4 changed >}} show the page views at the end of a post, counted by the
        # Waline server when the reader gets near the comments
        # page views are looked up by the decoded path of the page, as Valine stored them, so a Waline server
        # that keeps the Counter table of Valine (in LeanCloud, or migrated with the comments) continues its counts
        # where the stored URLs match these paths; a page visited at ".../index.html" is counted under that path,
        # where Valine dropped "index.html"
        pageview = false
      # {{< version 0.4.3 >}} {{< link "https://twikoo.js.org/" "Twikoo" >}} comment config, see "Twikoo comments" below
      [params.page.comment.twikoo]
        # URL of the Twikoo server, or the ID of the Tencent CloudBase environment
        envId = ""
        # region of the Tencent CloudBase environment, such as "ap-guangzhou", the Twikoo default is used when empty
        region = ""
        # automatically adapt the current theme i18n configuration when empty
        lang = ""
        # {{< version 0.4.4 changed >}} show the page views at the end of a post, counted by the Twikoo server,
        # see "Twikoo comments" below
        pageview = false
      # {{< version 0.4.2 >}} Mastodon (Fediverse) comment config, see "Mastodon comments" below
      [params.page.comment.mastodon]
        # URL of the post whose replies are the comments, set it in the front matter of each page
        url = ""
      # {{< version 0.4.3 >}} {{< link "https://comentario.app/" "Comentario" >}} comment config, see "Comentario comments" below
      [params.page.comment.comentario]
        # URL of your Comentario server, which serves "/comentario.js"
        url = ""
        # the language of the page when empty
        lang = ""
        # deepest level of nested replies, 1 turns nesting off, the Comentario default (10) when 0
        maxLevel = 0
        # update the comments as they are posted
        liveUpdate = true
        # use the fonts of the theme instead of the Comentario font
        noFonts = true
        # URL of a stylesheet that overrides the Comentario styles, or "false" to load no Comentario styles
        cssOverride = ""
      # {{< version 0.4.3 >}} {{< link "https://remark42.com/" "Remark42" >}} comment config, see "Remark42 comments" below
      [params.page.comment.remark42]
        # URL of your Remark42 server (its REMARK_URL), which serves "/web/embed.mjs"
        host = ""
        # site ID, the SITE of the server, "remark" (the Remark42 default) when empty
        siteId = ""
        # the language of the page when empty
        locale = ""
        # number of top-level comments shown at first, the Remark42 default when 0
        maxShownComments = 0
        # let readers subscribe to the replies by email
        showEmailSubscription = true
        # let readers subscribe to the comments by RSS
        showRssSubscription = true
        # hide the formatting toolbar and the preview button
        simpleView = false
        # hide the footer with the links to Remark42
        noFooter = false
    # {{< version 0.2.7 >}} Third-party library config
    [params.page.library]
      [params.page.library.css]
        # someCSS = "some.css"
        # located in "assets/"
        # Or
        # someCSS = "https://cdn.example.com/some.css"
      [params.page.library.js]
        # someJavascript = "some.js"
        # located in "assets/"
        # Or
        # someJavascript = "https://cdn.example.com/some.js"
    # {{< version 0.2.10 changed >}} Page SEO config
    [params.page.seo]
      # image URL
      images = []
      # Publisher info
      [params.page.seo.publisher]
        name = ""
        logoUrl = ""

  # {{< version 0.2.5 >}} Typing animation config
  [params.typeit]
    # typing speed between each step (measured in milliseconds)
    speed = 100
    # blinking speed of the cursor (measured in milliseconds)
    cursorSpeed = 1000
    # character used for the cursor (HTML format is supported)
    cursorChar = "|"
    # cursor duration after typing finishing (measured in milliseconds, "-1" means unlimited)
    duration = -1

  # Site verification code config for Google/Bing/Yandex/Pinterest/Baidu
  [params.verification]
    google = ""
    bing = ""
    yandex = ""
    pinterest = ""
    baidu = ""

  # {{< version 0.4.0 >}} Security config
  [params.security]
    # Content-Security-Policy meta tag, for when HTTP headers cannot be set
    # https://content-security-policy.com/examples/meta/
    # {{< version 0.4.4 changed >}} a policy string, or a map of directives that a page can extend,
    # see "Content-Security-Policy" below
    contentSecurityPolicy = ""
    # {{< version 0.4.2 >}} referrer policy of the <meta name="referrer"> tag
    # set "no-referrer" to send no Referer header at all
    referrerPolicy = "strict-origin-when-cross-origin"
    # {{< version 0.4.2 >}} Mermaid securityLevel ["strict", "loose"], used when params.page.mermaid.renderer is "mermaid"
    # "loose" allows click events and HTML labels in diagrams
    mermaidSecurityLevel = "strict"

  # {{< version 0.2.10 >}} Site SEO config
  [params.seo]
    # image URL
    image = ""
    # thumbnail URL
    thumbnailUrl = ""

  # {{< version 0.2.0 >}} Analytics config
  [params.analytics]
    # whether to show the GoatCounter page view counter in the post footer (only with goatCounter.code set), not set by default
    enable = false
    # Google Analytics
    [params.analytics.google]
      id = ""
      # {{< version 0.3.1 >}} whether to respect the browser’s “do not track” setting
      respectDoNotTrack = false
    # Fathom Analytics
    [params.analytics.fathom]
      id = ""
      # server url for your tracker if you're self hosting
      server = ""
    # Plausible Analytics
    [params.analytics.plausible]
      dataDomain = ""
    # Yandex Metrica
    [params.analytics.yandexMetrica]
      id = ""
    # {{< version 0.3.1 >}} GoatCounter Analytics
    [params.analytics.goatCounter]
      # the code of your site, as in https://<code>.goatcounter.com
      code = ""

  # {{< version 0.2.7 >}} Cookie consent config
  [params.cookieconsent]
    enable = false
    # {{< version 0.4.5 >}} "notice" or "opt-in", see {{< link "#cookie-consent" "Cookie consent" >}}
    mode = "notice"
    # {{< version 0.4.5 >}} days until the dialog opens again, 0 for never
    expires = 365
    # texts of the dialog, the default ones are translated
    [params.cookieconsent.content]
      # for "opt-in", write a question that names the services, as the default one does
      message = ""
      # {{< version 0.4.5 changed >}} the text of the link after the message, and its URL (such as the privacy page), without which it does not show
      link = ""
      href = ""
      # the button of "notice"
      dismiss = ""
      # {{< version 0.4.5 >}} the buttons of "opt-in"
      allow = ""
      deny = ""

  # {{< version 0.4.3 changed >}} CDN config for third-party library files
  [params.cdn]
    # CDN data file name, default is "" (serve the library files bundled with the theme)
    # ["jsdelivr.yml", "jsdelivr.fastly.yml", "jsdelivr.cloudflare.yml", "unpkg.yml"]
    # located in the "assets/data/cdn/" directory of the theme
    # you can store your own data files in the same path under your project:
    # "assets/data/cdn/"
    data = ""

# Markup related config in Hugo
[markup]
  # {{< link "https://gohugo.io/content-management/syntax-highlighting" "Syntax Highlighting" >}}
  [markup.highlight]
    codeFences = true
    guessSyntax = true
    lineNos = true
    lineNumbersInTable = true
    # false is a necessary configuration
    # ({{< link "https://github.com/dillonzq/LoveIt/issues/158" >}})
    noClasses = false
  # Goldmark is from Hugo 0.60 the default library used for Markdown
  [markup.goldmark]
    [markup.goldmark.extensions]
      definitionList = true
      footnote = true
      linkify = true
      strikethrough = true
      table = true
      taskList = true
      typographer = true
    [markup.goldmark.renderer]
      # whether to use HTML tags directly in the document
      unsafe = true
  # Table Of Contents settings
  [markup.tableOfContents]
    startLevel = 2
    endLevel = 6

# Sitemap config
[sitemap]
  changefreq = "weekly"
  filename = "sitemap.xml"
  priority = 0.5

# {{< link "https://gohugo.io/content-management/urls#permalinks" "Permalinks config" >}}
[Permalinks]
  # posts = ":year/:month/:contentbasename"
  posts = ":contentbasename"

# {{< link "https://gohugo.io/configuration/privacy/" "Privacy config" >}}
[privacy]
  # {{< version 0.3.1 changed >}} privacy of the Google Analytics (can also be configured in params.analytics.google)
  [privacy.googleAnalytics]
    # ...
  [privacy.twitter]
    # ...
  [privacy.youtube]
    # ...

# {{< version 0.4.2 >}} Output format of llms.txt, see [Markdown Output and llms.txt](#llms-txt)
[outputFormats.llms]
  baseName = "llms"
  mediaType = "text/plain"
  isPlainText = true
  notAlternative = true

# {{< version 0.4.5 >}} Output format of llms-full.txt, see [Markdown Output and llms.txt](#llms-txt)
[outputFormats.llmsfull]
  baseName = "llms-full"
  mediaType = "text/plain"
  isPlainText = true
  notAlternative = true

# Options to make hugo output files
[outputs]
  # {{< version 0.4.2 changed >}}
  home = ["HTML", "RSS", "JSON", "llms"]
  # "markdown" is the output format built into Hugo for the .md version of a page
  page = ["HTML", "markdown"]
  section = ["HTML", "RSS"]
  taxonomy = ["HTML", "RSS"]
```

{{< admonition >}}
The following sections explain how to configure individual features.
{{< /admonition >}}

#### Submenus {#submenus}

{{< version 0.5.0 >}}

Set `parent` to the `identifier` of another menu entry to put an entry under it:

```toml
[[menu.main]]
  identifier = "docs"
  name = "Docs"
  pageRef = "/docs"

[[menu.main]]
  parent = "docs"
  name = "Install"
  pageRef = "/docs/install"

[[menu.main]]
  identifier = "more"
  name = "More"

[[menu.main]]
  parent = "more"
  name = "Friends"
  pageRef = "/friends"
```

The name of a parent with a link opens the link, and the arrow beside it unfolds the submenu. Without a link, the name unfolds it.
On phones, the submenu that contains the current page starts unfolded.

The menu has up to three levels. The third is listed below its parent, and deeper entries are not shown.
If the menu shows an extra entry named after a `parent`, no entry has that `identifier`.

#### Hugo environments {#environments}

`hugo server` defaults to `development` and `hugo` defaults to `production`.
The theme enables comments, CDN, fingerprinting and the settings under `[params.analytics]` only in `production`.
{{< version 0.4.3 >}} In other environments, including `staging`, pages ask search engines [not to index them](#robots).

Use `hugo server -e production` for a local preview. See also [troubleshooting page views and GA4](#views-and-analytics).

#### Edit link {#edit-link}

{{< version 0.5.0 >}}

`params.page.editURL` shows an "Edit this page" link in the footer of posts and [documentation](../theme-documentation-content#documentation):

```toml
[params.page]
  editURL = "https://github.com/me/site/edit/main/{path}"
```

`{path}` is the path of the source file from the root of your site, `content/` and the language directory included. If the site is in a subdirectory of the repository, write the subdirectory before `{path}`.
The patterns of other hosts are:

* GitLab: `https://gitlab.com/me/site/-/edit/main/{path}`
* Gitea and Forgejo: `https://codeberg.org/me/site/_edit/main/{path}`
* Bitbucket: `https://bitbucket.org/me/site/src/main/{path}?mode=edit`

Most hosts ask readers to sign in before they can edit.

Set `editURL` in the front matter of a post to use another link, or to `false` to show none.
Posts whose file is outside the site, such as those of a Hugo Module, show no link with `{path}`: set a full URL in their front matter instead.
For the posts of a [content adapter](https://gohugo.io/content-management/content-adapters/), `{path}` is the path of its `_content.gotmpl` file. The adapter can set `editURL` in their `params`.

#### Comment systems {#comment-systems}

{{< admonition tip "One comment system per page" >}}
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

{{< version 0.5.0 deleted >}} The `enable` that each comment system used to have [no longer works](#deprecated-options): set `type` instead.
{{< /admonition >}}

{{< admonition warning "Notes about comment systems" >}}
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
[Comentario](https://comentario.app/), a maintained fork of Commento (see "Comentario comments" below),
and [Remark42](https://remark42.com/) (see "Remark42 comments" below) can import the comments of Commento.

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
{{< /admonition >}}

{{< admonition tip "Twikoo comments" >}}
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
See [Hugo environments](#environments) and [troubleshooting page views and GA4](#views-and-analytics).
{{< /admonition >}}

{{< admonition tip "Mastodon comments" >}}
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
{{< /admonition >}}

{{< admonition tip "Comentario comments" >}}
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
{{< /admonition >}}

{{< admonition tip "Remark42 comments" >}}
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
{{< /admonition >}}

#### Cookie consent {#cookie-consent}

{{< admonition tip "Ask before analytics load" >}}
{{< version 0.4.5 >}}

By default (`mode = "notice"`), a small dialog only tells the reader that the site uses cookies, and the analytics scripts load at once.
With `mode = "opt-in"`, no analytics script under `[params.analytics]` runs before the reader clicks "Allow":

```toml
[params.cookieconsent]
  enable = true
  mode = "opt-in"
  [params.cookieconsent.content]
    # your own text must be a question too: the default one names the services, such as "May this site use Google Analytics to count visits? ..."
    message = ""
    # the link after the text, shown when href is set
    href = "/privacy/"
```

* The dialog shows only on pages that load analytics (in production). Its buttons "Deny" and "Allow" look the same, and it lists each service with its cookies, how long they are kept, and its privacy policy.
* Until then, the analytics scripts wait in a `<template>`, which the browser does not run.
* Google Analytics starts in [Consent Mode v2](https://developers.google.com/tag-platform/security/guides/consent) with analytics only: ad storage, ad user data and ad personalization stay denied.
* The "Cookie settings" link in the footer, and any other link to `#cookie-settings`, opens the dialog again to change the choice. Without the footer of the theme (`params.footer.enable = false`), add such a link to your pages: the build warns about it.
* "Deny" deletes the analytics cookies, and reloads the page when the scripts were already running. A choice applies to all open tabs.
* The choice is kept in the `localStorage` of the browser. The dialog asks again after `expires` days. When you add another analytics service, it also asks the readers who allowed the earlier ones.

Say in your privacy page what the services collect and where the data goes: the theme cannot know that.
The dialog does not cover comments, embedded videos, maps or your own scripts.
{{< /admonition >}}

#### CDN and social links {#cdn-and-social}

{{< admonition tip "Tips about CDN Configuration" >}}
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
{{< /admonition >}}

{{< admonition tip "Tips about social Configuration" >}}
{{< version 0.2.0 >}}

Configure home page profile links under `[params.social]`. For Bluesky, enter your handle.
For Mastodon, use the full profile URL so the link points to the right instance.

```toml
[params.social]
  Bluesky = "example.bsky.social"
  Mastodon = "https://mastodon.social/@example"
```

The Bluesky link points to `https://bsky.app/profile/example.bsky.social`.
To customize the tooltip, for example, replace the `Mastodon` line above with this table:

```toml
[params.social.Mastodon]
  id = "@example"
  prefix = "https://mastodon.social/"
  title = "Mastodon"
```

{{< version 0.4.5 >}} To choose the links and their order, list their names in `params.home.profile.social`.
A link that is not listed, or has no account in `[params.social]`, is not shown.

```toml
[params.home.profile]
  social = ["Mastodon", "Bluesky"]
```

With `social = true`, all the links are shown, sorted by the `weight` of each table, lowest first.

See `assets/data/social.yml` in the theme for the defaults. Configure [post sharing buttons](#sharing-and-files) separately.
{{< /admonition >}}

![Complete configuration preview](complete-configuration-preview.png "Complete configuration preview")

### 3.2 Favicons, Manifest

It is recommended to put your own favicons:

* apple-touch-icon.png (180x180)
* favicon-32x32.png (32x32)
* favicon-16x16.png (16x16)
* android-chrome-192x192.png (192x192)
* android-chrome-512x512.png (512x512)

into `/static`. They’re easily created via [https://realfavicongenerator.net/](https://realfavicongenerator.net/).

The theme links `site.webmanifest` from the site root, so customize it to set the theme color and background color of the installed web app.
The `theme-color` meta tag comes from `themeColor` (`themeColorDark` in the dark theme) in `[params.app]`.

{{< version 0.4.3 changed >}} The theme no longer references `safari-pinned-tab.svg`, `mstile-150x150.png` and `browserconfig.xml`, so they are not needed.

### 3.3 Style Customization {#style-customization}

{{< version 0.5.0 changed >}}

Put your styles in `assets/css/custom.css` of **your project root directory**. They follow the styles of the theme and need no other tool than Hugo.

The colors, fonts and some sizes of the theme are CSS variables, which `assets/css/_core/_variables.css` of the theme lists. Set the ones to change, with the colors of the dark theme in `[theme=dark]`:

```css
@import url("https://fonts.googleapis.com/css2?family=Fira+Mono:wght@400;700&display=swap");

:root {
  --code-font-family: "Fira Mono", "Source Code Pro", Menlo, Consolas, Monaco, monospace;
  --single-link-color: #a3425b;
}

[theme=dark] {
  --single-link-color: #ff9fb5;
}
```

{{< version 0.4.5 >}} These variables change with the theme, so your own styles need no separate rule for the dark theme when they use them:

```css
.my-note {
  color: var(--global-font-secondary-color);
  border: 1px solid var(--global-border-color);
}
```

A fixed color applies to both themes. Add a `[theme=dark]` rule to give the dark theme another one:

```css
.my-note {
  border-inline-start: 4px solid #c62f6c;

  [theme=dark] & {
    border-inline-start-color: #ff7aa8;
  }
}
```

* Check the contrast of the colors you set. Shades such as `--code-header-background-color` do not follow `--code-background-color`: set both.
* In the `auto` mode without JavaScript, the page follows the system but `[theme=dark]` rules do not apply. To cover it, repeat the variables in `@media screen and (prefers-color-scheme: dark) { body:not([theme]) { ... } }`.
* Hugo turns nested rules into flat ones and adds vendor prefixes, so older browsers understand your styles too.
* `url()` takes a path relative to the file for images and fonts in `assets/`, such as `url("../images/background.png")`. For those in `static/`, it takes the path from the root of the domain, such as `url("/images/background.png")`, or `url("/blog/images/background.png")` for a site in `/blog/`.
* To replace a part of the theme styles instead, copy its `.css` file to the same path in your site.

{{< admonition warning "Deprecated: _override.scss and _custom.scss" >}}
{{< version 0.5.0 deprecated >}} `assets/css/_override.scss` and `assets/css/_custom.scss` still work, with [Dart Sass](https://gohugo.io/functions/css/sass/#dart-sass) and a warning, until 0.6.0 removes them.
See [Migrate Styles from Sass to CSS](#migrate-from-sass).
{{< /admonition >}}

#### Home page avatar and post width {#avatar-and-width}

Put a photo at `assets/avatar.jpg` in your site and set these options in `hugo.toml`.
Leave `gravatarEmail` empty because it takes precedence over the local photo.

```toml
[params.home.profile]
  enable = true
  gravatarEmail = ""
  avatarURL = "avatar.jpg"
```

Then add these rules to **your site's** `assets/css/custom.css`.
The avatar defaults to `6rem` with the post list and `8rem` without it. This selector covers both layouts.

```css
.home .home-profile .home-avatar img {
  width: 7rem;
  height: 7rem;
  object-fit: cover;
  border-radius: 1rem;
}

.page.single:not(.landing) {
  --page-width: 70%;
  --page-max-width: 1200px;
}
```

Use `border-radius: 0` for square corners or `50%` for a circle.
{{< version 0.5.0 >}} `--page-width` and `--page-max-width` set the width of the pages. Here only posts and other single pages get the new width; set the variables on `:root` for all pages. Landing pages have widths of their own: set them on `.page.landing`.
`--page-width` applies to screens wider than 960px, where the table of contents needs the room beside the page. Smaller screens keep the responsive widths of the theme.

### 3.4 Template Customization {#template-customization}

{{< version 0.5.0 >}}

To add your own HTML to the pages without copying a template of the theme, create any of these files in `layouts/_partials/custom/` of **your project root directory**:

| File | Where its content goes | Pages | Use cases |
|:---- |:---------------------- |:----- |:--------- |
| `head-end.html` | At the end of `<head>` | All pages except redirects | Analytics or chat scripts that the theme does not include, extra `<meta>` tags |
| `content-begin.html` | After the table of contents, right before the content | Posts and other single pages, [landing pages](../theme-documentation-content#landing-pages) | Notices about outdated posts, announcements, introductions to a series |
| `content-end.html` | Right after the content, before the license and tags of a post | The same | Donation buttons, QR codes, related posts |
| `footer-begin.html` | At the start of the footer, before `params.footer.custom` | Pages with a footer | Links to other sites, badges, content that depends on the page. For one fixed line, `params.footer.custom` is enough |

The blue parts show where they go in a post:

{{< style `
display: grid;
gap: 0.75rem;
max-width: 30rem;
margin: 1rem 0;
color: var(--global-font-secondary-color);
font-size: 0.875rem;
div { display: grid; gap: 0.5rem; padding: 0.75rem; background-color: var(--code-background-color); border-radius: 0.5rem; }
div div, p, span { margin: 0; padding: 0.375rem 0.75rem; background-color: var(--global-background-color); border-radius: 0.375rem; }
div div { padding-bottom: 0.75rem; }
div div span { padding: 0; }
p::after { content: ""; display: block; height: 3.5rem; margin: 0.5rem 0; background: repeating-linear-gradient(var(--table-thead-color) 0 0.5rem, transparent 0.5rem 1rem); }
b { padding: 0.375rem 0.75rem; color: var(--single-link-color); font-family: var(--code-font-family); background-color: var(--admonition-note-background-color); border: 1px dashed; border-radius: 0.375rem; }
` >}}
<div>&lt;head&gt;
  <span>title, meta tags</span>
  <b>head-end.html</b>
</div>
<div>&lt;body&gt;
  <span>header</span>
  <span>post title, table of contents</span>
  <b>content-begin.html</b>
  <p>content</p>
  <b>content-end.html</b>
  <span>license, tags, comments</span>
  <div>footer
    <b>footer-begin.html</b>
    <span>params.footer.custom, copyright</span>
  </div>
</div>
{{< /style >}}

These files are [Hugo templates](https://gohugo.io/templates/introduction/) and get the current page as `.`. For example, this `content-begin.html` warns about posts published over a year ago:

```go-html-template
{{ if and (eq .Type "posts") .PublishDate (lt .PublishDate (now.AddDate -1 0 0)) }}
  <div class="content">
    {{ .RenderString (dict "display" "block") "> [!WARNING]\n> This post was published over a year ago and may be outdated." }}
  </div>
{{ end }}
```

And this `head-end.html` loads a script, which `defer` runs once the page is parsed:

```html
<script defer src="https://example.com/widget.js" data-id="my-site"></script>
```

* `<div class="content">` gives your HTML the styles of the content, which admonitions need. Leave it out for buttons and other elements with styles of their own.
* The home page and sections have no `content-begin.html` and `content-end.html`, unless they are landing pages: write in their `_index.md` instead. A section that only shows its content can use the layout of single pages, with `layout: single` in its `_index.md`, or under `cascade` for its subsections and pages too.
* Font Awesome icons such as `<i class="fas fa-heart"></i>` become inline SVG in all files but `head-end.html`. For those with modifiers such as `fa-spin` or attributes such as `title`, set `fontawesomeCSS = true` in `[params.page]`.
* The lightbox only opens images of the content, and Mermaid diagrams, formulas and the like may not work in `footer-begin.html`. Give your headings IDs that the content does not use.
* Search, RSS feeds and Markdown output leave this content out.
* [Cookie consent](#cookie-consent) does not cover scripts you add here. With a [Content-Security-Policy](#csp), allow their sources.
* If your site has its own copy of `baseof.html`, `single.html`, `posts/single.html` or `_partials/footer.html`, add the calls of these files from the theme's version.

### 3.5 Markdown Output and llms.txt {#llms-txt}

{{< version 0.4.2 >}}

With the `markdown` output format, which is built into Hugo, each page is also published as `index.md` next to its `index.html`:

```toml
[outputs]
  page = ["HTML", "markdown"]
```

Every page that has this output links its Markdown version in the `<head>` with `<link rel="alternate" type="text/markdown">`, so tools and LLM crawlers find it without parsing the page.
`linkToMarkdown` in `[params.page]` also shows a link to it in the post footer.

The theme also has a default [llms.txt](https://llmstxt.org/) template, `layouts/home.llms.txt`.
To publish `/llms.txt`, define the `llms` output format and add it to the outputs of `home` in your [site configuration](#site-configuration):

```toml
[outputFormats.llms]
  baseName = "llms"
  mediaType = "text/plain"
  isPlainText = true
  notAlternative = true

[outputs]
  home = ["HTML", "RSS", "JSON", "llms"]
  page = ["HTML", "markdown"]
```

`llms.txt` starts with the site title and `description` in `[params]`.
It lists the pages outside any section under a "Pages" heading in the language of the site, then the pages of each top-level section under a heading with the section title, nested sections included.
Each page links to its Markdown version when it has one, otherwise to its HTML page, with the `description` from its front matter.
Pages hidden from search (`hiddenFromSearch`), {{< version 0.4.5 >}} pages hidden from search engines (`hiddenFromSearchEngines`) and pages that publish neither are left out.
A multilingual site has one `llms.txt` per language, in the root of each language, such as `/zh-cn/llms.txt`.
Each page links the `llms.txt` of its language with `<link rel="describedby">`.

To change the content, copy `layouts/home.llms.txt` of the theme to `layouts/home.llms.txt` in your project and edit it.

{{< version 0.4.5 changed >}} The Markdown version of a page starts with its title, `description`, its `URL` (the HTML page, otherwise the Markdown version itself), the `canonicalURL` when it is another one, and its dates, followed by its content.
Links in the content stay as written: relative links resolve against the `URL` of the page.
The shortcodes of the theme are rendered as Markdown:
`admonition` becomes a quote with its title in bold,
{{< version 0.5.0 >}} `tabs` the title of each tab in bold with its content after it,
{{< version 0.5.0 >}} `cards` a list of links with their descriptions,
{{< version 0.5.0 >}} `steps` its content,
{{< version 0.5.0 >}} `code` a fenced code block with its title,
{{< version 0.5.0 >}} `icon` its label, if any,
`image` a Markdown image with the caption after it,
`link` and `person` a Markdown link,
`highlight`, `mermaid`, {{< version 0.5.0 changed >}} `echarts` and `typeit` with `code` a fenced code block,
`bilibili`, `gist`, `mapbox`, `music` and `version` a link,
`raw`, `style` and `typeit` their content,
and `script` leaves nothing.
Links and images of shortcodes point to absolute URLs.
Shortcodes without a Markdown template, such as the built-in `figure` and `youtube` of Hugo or your own, are rendered as HTML.
To render your own shortcode as Markdown, add `layouts/_shortcodes/<name>.md` next to its HTML template, and `<name>.llmsfull.txt` for `llms-full.txt`.

{{< version 0.4.5 >}} `llms-full.txt` holds the Markdown version of every page that `llms.txt` lists, in the same order, for tools that read a single file.
To publish `/llms-full.txt`, define the `llmsfull` output format and add it to the outputs of `home`:

```toml
[outputFormats.llmsfull]
  baseName = "llms-full"
  mediaType = "text/plain"
  isPlainText = true
  notAlternative = true

[outputs]
  home = ["HTML", "RSS", "JSON", "llms", "llmsfull"]
```

Each page in it starts with its `URL`, against which its relative links resolve.
`llms.txt` links it under a "Full content" heading.
To change it, copy `layouts/home.llmsfull.txt` of the theme to your project.
Both files list the pages of `layouts/_partials/function/llms-pages.html`: to leave pages out of both, override that partial rather than `home.llms.txt`.

{{< admonition warning "Remove the old Markdown output settings" >}}
Site configurations based on the example of earlier versions make the `.md` files with these settings:

```toml
[mediaTypes]
  [mediaTypes."text/plain"]
    suffixes = ["md"]

[outputFormats.MarkDown]
  mediaType = "text/plain"
  isPlainText = true
  isHTML = false
```

Remove both before you add the `llms` output format, and use `markdown` in the outputs of `page`.
Otherwise `text/plain` files end in `.md`: Hugo looks for `home.llms.md` and publishes no `llms.txt`, and it no longer finds the Markdown template of the pages.
{{< /admonition >}}

### 3.6 Search Engines and robots.txt {#robots}

{{< version 0.4.3 >}}

Outside the `production` [environment](https://gohugo.io/methods/hugo/environment/), for example a staging site built with `hugo --environment staging`,
every page and alias redirect has `<meta name="robots" content="noindex, nofollow">`,
so that search engines that crawl a preview deployment keep it out of their results.
Deploy only `production` builds as the public website. Hugo builds in the `production` environment by default.

{{< admonition warning "Search engines must be able to crawl the pages" >}}
A search engine only sees the `noindex` meta tag of a page it may crawl.
The `robots.txt` of the theme lets crawlers crawl every page, also outside the `production` environment; a `Disallow` rule for a page could leave its URL in search results.
A preview that must stay private needs a password or another kind of authentication on the host: `noindex` only keeps public pages out of search results.
The meta tag does not cover files such as images and PDFs either; for public files that must stay out of search results, have the host send an `X-Robots-Tag: noindex` header.
{{< /admonition >}}

In the `production` environment, a page with `hiddenFromSearchEngines: true` in its front matter has `<meta name="robots" content="noindex">` and is left out of `sitemap.xml`, including the `hreflang` alternates of its translations.
Set `hiddenFromSearchEngines = true` in `[params.page]` to hide every page by default, then `hiddenFromSearchEngines: false` in the front matter of a page to show it again.
A page with `sitemap.disable: true` in its front matter has no entry of its own in `sitemap.xml`, but it can still appear as an alternate of its translations, as in Hugo.

With `enableRobotsTXT = true`, `robots.txt` allows all crawlers.
In the `production` environment it also links the sitemap at the `baseURL`, named after the `filename` of the [sitemap configuration](https://gohugo.io/configuration/sitemap/) (`sitemap.xml` by default).
Crawlers only read `robots.txt` at the root of a host: when the `baseURL` has a path, such as `https://example.org/project/`, put the rules and the `Sitemap` line in the `robots.txt` at the root of the host instead.
To add your own rules, or to drop the `Sitemap` line when you turn off the sitemap, copy `layouts/robots.txt` of the theme to `layouts/robots.txt` in your project and edit it.

### 3.7 Content-Security-Policy {#csp}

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

## 4 Multilingual and i18n

**LoveIt** theme is fully compatible with Hugo multilingual mode, which provides in-browser language switching.

{{< version 0.4.4 >}} When a page has at least two published HTML versions, each includes `hreflang` links in its `<head>` for all versions, including itself.
Pages hidden from search engines and copies whose `canonicalURL` points elsewhere do not count or appear in these links.
If the set includes a version in `defaultContentLanguage`, the `x-default` link points to that version.

On the home page and in section, tag and category lists, each page has its own canonical URL and `og:url`.
Only the first page includes `hreflang` links because the same page number in different languages can list different pages.

To change only the page size, set `params.home.posts.paginate` for the home page, `params.section.paginate` for sections or `params.list.paginate` for tag and category lists.
These settings preserve the theme's filters and grouping.

Hugo caches the first call to `.Paginate`. If you override a list layout, paginate your collection in the `paginate` block before Hugo renders the `<head>`.
For a collection named `$pages`, use `{{ .Scratch.Set "loveit.pager" (.Paginate $pages 20) }}` and read the pager in the `content` block with `.Scratch.Get "loveit.pager"`.
Here `20` is the page size. Without it, Hugo uses `pagination.pagerSize` and ignores the theme settings above.
For a custom home page, preserve the `params.home.posts.enable` and `hiddenFromHomePage` checks in `layouts/_partials/function/paginate.html` to keep the same visibility rules. A [home page template](../theme-documentation-content#home-template) with the part `home/posts.html` needs none of this. If something above the posts reads `.Paginator`, start the template with `{{ $posts := partial "home/posts.html" . }}` and show `{{ $posts }}` where the posts go.
The term layout and sections with the `archive` [list style](../theme-documentation-content#section-pages) iterate `.PageGroups`, so group your collection by year with `.GroupByDate "2006"` before pagination. If you use an ungrouped collection, iterate `.Pages` in the content block instead.

If you override `layouts/baseof.html`, keep the `paginate` block, the URL calculation that follows it and the cleanup at both ends of the template.

![Language Switch](language-switch.gif "Language Switch")

### 4.1 Compatibility {#language-compatibility}

| Language                       | Hugo Code | HTML `lang` Attribute |       Theme Docs        |
|:-------------------------------|:---------:|:---------------------:|:-----------------------:|
| English                        |   `en`    |         `en`          | :(far fa-check-square): |
| Simplified Chinese             |  `zh-cn`  |        `zh-CN`        | :(far fa-check-square): |
| Traditional Chinese            |  `zh-tw`  |        `zh-TW`        |    :(far fa-square):    |
| French                         |   `fr`    |         `fr`          |    :(far fa-square):    |
| Polish                         |   `pl`    |         `pl`          |    :(far fa-square):    |
| Portuguese (Brazil)            |  `pt-br`  |        `pt-BR`        |    :(far fa-square):    |
| Italian                        |   `it`    |         `it`          |    :(far fa-square):    |
| Spanish                        |   `es`    |         `es`          |    :(far fa-square):    |
| German                         |   `de`    |         `de`          |    :(far fa-square):    |
| Serbian                        |   `sr`    |         `sr`          |    :(far fa-square):    |
| Russian                        |   `ru`    |         `ru`          |    :(far fa-square):    |
| Romanian                       |   `ro`    |         `ro`          |    :(far fa-square):    |
| Vietnamese                     |   `vi`    |         `vi`          |    :(far fa-square):    |
| Arabic                         |   `ar`    |         `ar`          |    :(far fa-square):    |
| Catalan                        |   `ca`    |         `ca`          |    :(far fa-square):    |
| Thai                           |   `th`    |         `th`          |    :(far fa-square):    |
| Telugu                         |   `te`    |         `te`          |    :(far fa-square):    |
| Indonesian                     |   `id`    |         `id`          |    :(far fa-square):    |
| Turkish                        |   `tr`    |         `tr`          |    :(far fa-square):    |
| Korean                         |   `ko`    |         `ko`          |    :(far fa-square):    |
| Hindi                          |   `hi`    |         `hi`          |    :(far fa-square):    |
| Dutch                          |   `nl`    |         `nl`          |    :(far fa-square):    |
| Bengali                        |   `bn`    |         `bn`          |    :(far fa-square):    |
| Japanese {{< version 0.3.1 >}} |   `ja`    |         `ja`          |    :(far fa-square):    |
| Swedish {{< version 0.3.1 >}}  |   `sv`    |         `sv`          |    :(far fa-square):    |
| Ukrainian {{< version 0.3.0 >}} |   `uk`    |         `uk`          |    :(far fa-square):    |

### 4.2 Basic Configuration

After learning [how Hugo handle multilingual websites](https://gohugo.io/content-management/multilingual), define your languages in your [site configuration](#site-configuration).

For example with English, Chinese and French website:

```toml
# determines default content language ["en", "zh-cn", "fr", "pl", ...]
defaultContentLanguage = "en"

[languages]
  [languages.en]
    weight = 1
    title = "My New Hugo Site"
    locale = "en"
    label = "English"
    [[languages.en.menu.main]]
      weight = 1
      identifier = "posts"
      pre = ""
      post = ""
      name = "Posts"
      url = "/posts/"
      title = ""
    [[languages.en.menu.main]]
      weight = 2
      identifier = "tags"
      pre = ""
      post = ""
      name = "Tags"
      url = "/tags/"
      title = ""
    [[languages.en.menu.main]]
      weight = 3
      identifier = "categories"
      pre = ""
      post = ""
      name = "Categories"
      url = "/categories/"
      title = ""

  [languages.zh-cn]
    weight = 2
    title = "我的全新 Hugo 网站"
    locale = "zh-CN"
    label = "简体中文"
    hasCJKLanguage = true
    [[languages.zh-cn.menu.main]]
      weight = 1
      identifier = "posts"
      pre = ""
      post = ""
      name = "文章"
      url = "/posts/"
      title = ""
    [[languages.zh-cn.menu.main]]
      weight = 2
      identifier = "tags"
      pre = ""
      post = ""
      name = "标签"
      url = "/tags/"
      title = ""
    [[languages.zh-cn.menu.main]]
      weight = 3
      identifier = "categories"
      pre = ""
      post = ""
      name = "分类"
      url = "/categories/"
      title = ""

  [languages.fr]
    weight = 3
    title = "Mon nouveau site Hugo"
    locale = "fr"
    label = "Français"
    [[languages.fr.menu.main]]
      weight = 1
      identifier = "posts"
      pre = ""
      post = ""
      name = "Postes"
      url = "/posts/"
      title = ""
    [[languages.fr.menu.main]]
      weight = 2
      identifier = "tags"
      pre = ""
      post = ""
      name = "Balises"
      url = "/tags/"
      title = ""
    [[languages.fr.menu.main]]
      weight = 3
      identifier = "categories"
      name = "Catégories"
      pre = ""
      post = ""
      url = "/categories/"
      title = ""
```

Then, for each new page, append the language code to the file name.

Single file `my-page.md` is split in three files:

* in English: `my-page.en.md`
* in Chinese: `my-page.zh-cn.md`
* in French: `my-page.fr.md`

{{< admonition >}}
Be aware that only translated pages are displayed in menu. It’s not replaced with default language content.
{{< /admonition >}}

{{< admonition tip >}}
Use [Front Matter parameter](https://gohugo.io/content-management/multilingual#translate-your-content) to translate urls too.
{{< /admonition >}}

### 4.3 Overwrite Translation Strings

Translations strings are used for common default values used in the theme. Translations are available in [some languages](#language-compatibility), but you may use another language or want to override default values.

To override these values, create a new file in your local i18n folder `i18n/<languageCode>.toml` and inspire yourself from `i18n/en.toml` of the theme.

By the way, as these translations could be used by other people, please take the time to propose a translation by [:(fas fa-code-branch): making a PR](https://github.com/dillonzq/LoveIt/pulls) to the theme!

## 5 Search

{{< version 0.2.0 >}}

Based on [Fuse.js](https://fusejs.io/), [algolia](https://www.algolia.com/), [Pagefind](https://pagefind.app/) or the [search of Hugo](https://gohugo.io/configuration/search/), searching is supported in **LoveIt** theme.
{{< version 0.4.3 changed >}} Lunr.js was removed; {{< version 0.5.0 deleted >}} `type = "lunr"` no longer works.

### 5.1 Output Configuration

In order to generate `index.json` for searching, add `JSON` output file type to the `home` of the `outputs` part in your [site configuration](#site-configuration).
`fuse` and `algolia` need this file; `pagefind` and `hugo` have their own index and do not.
{{< version 0.5.0 changed >}} With `fuse`, the build fails without this file.
{{< version 0.4.3 changed >}} The file lists the pages only while `params.search.enable` is `true` and `type` is `"fuse"` or `"algolia"`; otherwise it is an empty array `[]`.

```toml
[outputs]
  home = ["HTML", "RSS", "JSON"]
```

### 5.2 Search Configuration

Based on `index.json` generated by Hugo, you could activate searching.

Here is the search configuration in your [site configuration](#site-configuration):

```toml
[params.search]
  enable = true
  # {{< version 0.4.3 changed >}} type of search engine ["fuse", "algolia", "pagefind", "hugo"]
  type = "fuse"
  # max index length of the chunked content
  contentLength = 4000
  # placeholder of the search bar
  placeholder = ""
  # {{< version 0.2.1 >}} max number of results length
  maxResultLength = 10
  # {{< version 0.2.3 >}} snippet length of the result
  snippetLength = 30
  # {{< version 0.2.1 >}} HTML tag name of the highlight part in results
  highlightTag = "em"
  # {{< version 0.2.4 >}} whether to use the absolute URL based on the baseURL in search index
  absoluteURL = false
  [params.search.algolia]
    index = ""
    appID = ""
    searchKey = ""
  # {{< version 0.4.0 >}} {{< link "https://fusejs.io/api/options.html" "Fuse.js" >}} options
  [params.search.fuse]
    isCaseSensitive = false
    minMatchCharLength = 2
    findAllMatches = false
    location = 0
    threshold = 0.3
    distance = 100
    ignoreLocation = true # {{< version 0.4.3 changed >}} match anywhere in the content
  # {{< version 0.4.0 >}} {{< link "https://pagefind.app/" "Pagefind" >}} config
  [params.search.pagefind]
    # directory of the Pagefind index, relative to the baseURL
    basePath = "/_pagefind/"
```

{{< admonition note "How to choose search engine?" >}}
The following is a comparison of the search engines:

* `fuse` {{< version 0.4.0 >}} (default {{< version 0.4.3 >}}): fuzzy search in the browser from `index.json`, no service to synchronize and no language library,
  but the whole `index.json` is downloaded on the first query
* `algolia`: high performance and low bandwidth, but need to synchronize `index.json` and limit for `contentLength`
* `pagefind` {{< version 0.4.0 >}}: a static index split into small chunks, so low bandwidth even on large sites and no service to synchronize,
  but the index must be generated after every build
* `hugo` {{< version 0.5.0 >}} (experimental): a static index split into small chunks, too, which Hugo 0.173.0 or later generates itself,
  but results do not show the text around the match. On small sites, `fuse` downloads no more than this

{{< version 0.2.3 >}} With `fuse` and `algolia`, the content of the page is separated by its headings, from `h2` to `h6` {{< version 0.5.0 changed >}}, to improve query performance and basically implement full-text search.
`contentLength` is used to limit the max index length of each part. It and `absoluteURL` apply only to these engines.

{{< version 0.5.0 >}} A result opens the page at the matching section. It opens the top of the page when the page title contains your query and the section heading does not, or when only the tags or categories match.
A page has up to three results.

{{< version 0.5.0 >}} No engine finds pages with `hiddenFromSearch`, or those that Hugo does not list (`build.list` in their front matter).
{{< /admonition >}}

{{< admonition tip "Tips about algolia" >}}
You need to upload `index.json` files to algolia to activate searching.
You could upload the `index.json` files by browsers but a CLI tool may be better.
The official [Algolia CLI](https://github.com/algolia/algolia-cli) is a good choice.
To be compatible with Hugo multilingual mode,
you need to upload different `index.json` for each language to the different index of algolia, such as `zh-cn/index.json` or `fr/index.json`...

Each section of a page is a record of its own, so a long page can crowd other pages out of the results.
To prevent this, set `attributeForDistinct` to `"uri"` and [`distinct`](https://www.algolia.com/doc/api-reference/api-parameters/distinct) to `3` in the settings of your Algolia index.
{{< /admonition >}}

{{< admonition tip "Tips about Pagefind" >}}
{{< version 0.4.0 >}}

Pagefind indexes the HTML files that Hugo has published, so generate the index after every build:

```bash
hugo
npx pagefind --site public --output-subdir _pagefind
```

Hugo does not remove the output of deleted or renamed pages from `public`, and Pagefind would index them again.
After deleting or renaming pages, delete `public` before you run `hugo`.
Also delete it after turning search off or switching to another engine: the old index stays in `public` and would be published. Keep files that are not generated by Hugo in `static`.
`npx` comes with [Node.js](https://nodejs.org/); without Node.js, use the [standalone Pagefind binary](https://pagefind.app/docs/installation/) with the same arguments.

`--output-subdir` must be the same directory as `basePath` in `[params.search.pagefind]`.
Pages with `hiddenFromSearch` and the pages of a language whose search is off or uses another engine are not indexed. On a single-host site, one run indexes all languages.
On a [multihost](https://gohugo.io/configuration/languages/#multihost) site, each language is built into its own directory, such as `public/en`.
Run the command once for the directory of each language that searches with Pagefind, for example `npx pagefind --site public/en --output-subdir _pagefind`, so that each host serves its own index.
Skip the directories of the other languages, and skip the command when no language searches with Pagefind: Pagefind fails when it finds no page to index.

`hugo server` does not generate the index. To preview the search, build the site and serve the output:

```bash
npx pagefind --site public --output-subdir _pagefind --serve
```

The preview serves `public` at the root. If your `baseURL` contains a subpath, build the preview with `hugo --baseURL /`.
On a multihost site, preview one language at a time, for example with `npx pagefind --site public/en --output-subdir _pagefind --serve`.
{{< /admonition >}}

{{< admonition tip "Tips about the search of Hugo" >}}
{{< version 0.5.0 >}}

The [search of Hugo](https://gohugo.io/configuration/search/) is experimental: its configuration may change in later versions of Hugo.
It needs Hugo 0.173.0 or later and is enabled in two places, as Hugo builds the index and the theme shows the results:

```toml
[params.search]
  enable = true
  type = "hugo"

[search]
  enable = true
  # open results at the matching section
  fragments = true
  # what to search, with weights
  [search.fields]
    title = 5
    headings = 2
    description = 1
    content = 1
    "params.tags" = 2
    "params.categories" = 2
    # the large title and description of landing pages
    "params.hero.title" = 5
    "params.hero.description" = 1
```

`[search]` sets what is in the index, see the [options of Hugo](https://gohugo.io/configuration/search/). `[params.search]` sets how the results show:
`maxResultLength`, `snippetLength`, `highlightTag` and `placeholder` apply to this engine, too.
A result shows only text from the first 160 characters of the section, so often not the text around the match.

Pages with `hiddenFromSearch` do not show in the results, **but their text is still in the public index files**.
To keep a page out of the index too, exclude its path. Hugo cannot exclude pages by front matter:

```toml
[[search.excludes]]
  path = "/posts/private"
```

`[languages.<code>.search]` replaces the whole `[search]` of the site, including `excludes`, so repeat there what the language needs.
Turning off `[params.search]` for a language does not stop Hugo from publishing its index. Turn off both:

```toml
[languages.fr.params.search]
  enable = false
[languages.fr.search]
  enable = false
```

Hugo does not remove old index files. Delete `public` before you build when you exclude pages or turn the search off.
{{< /admonition >}}

## 6 Version Migration {#migration}

This section explains how to upgrade the theme and what to check when you upgrade to a new version.
If you skip versions, follow the guide of every version between yours and the new one.

### 6.1 Upgrade the Theme {#upgrade-the-theme}

Before you upgrade, read the guides below and the [changelog](https://github.com/dillonzq/LoveIt/blob/master/CHANGELOG.md).
Record the current theme version and commit or back up your content, configuration and custom files.
If you edited `themes/LoveIt` directly, save those changes first and move style and template overrides into your site's `assets/` and `layouts/`.
The commands update the theme. Apply configuration changes from the [migration guide](#migration) by hand.

Use the method you installed the theme with:

* **Hugo Module.** Get the latest release, then commit `go.mod` and `go.sum`:

  ```bash
  hugo mod get github.com/dillonzq/LoveIt@latest
  ```

* **Git submodule.** Make the submodule follow the `release` branch (a submodule added without `-b release` follows `master`),
  update it to the latest commit of that branch,
  then commit the new version in your site repository, so that your build service builds it:

  ```bash
  git submodule set-branch --branch release themes/LoveIt
  git submodule update --remote themes/LoveIt
  git add .gitmodules themes/LoveIt
  git commit -m "Upgrade LoveIt"
  ```

* **Git clone.** Fetch the `release` branch and switch to its latest commit (a clone made without `-b release` is on `master`):

  ```bash
  git -C themes/LoveIt fetch origin
  git -C themes/LoveIt checkout -B release origin/release
  ```

* **Release .zip file.** Download the **Source code (zip)** of the [latest release](https://github.com/dillonzq/LoveIt/releases/latest)
  and replace the `themes/LoveIt` directory with its extracted `LoveIt-x.y.z` directory, renamed to `LoveIt`.

To use a specific version, use its tag instead,
such as `hugo mod get github.com/dillonzq/LoveIt@v0.4.2` or `git -C themes/LoveIt checkout v0.4.2`.
For a submodule, then commit `themes/LoveIt`, so that your build service builds that version.
To return to the latest release, follow the steps above again.

Before deploying, run `hugo`, check for [deprecation warnings](#deprecated-options) and preview the home page and a post with `hugo server -e production`.
To roll back, restore the saved configuration and theme version. For a submodule, restore the recorded commit in the site repository, then run `git submodule update --init themes/LoveIt`.

### 6.2 Upgrade from 0.3.X to 0.4.X {#upgrade-from-0-3}

{{< version 0.4.0 >}}

Check the following when you upgrade from **LoveIt 0.3.X** to **0.4.X**.

#### 6.2.1 What You Must Do

* **Upgrade Hugo to 0.146.0 or later.** LoveIt 0.3.X supported Hugo 0.128.0 - 0.145.0.
* **Install [Dart Sass](https://gohugo.io/functions/css/sass/#dart-sass) if your site needs it.**
  The theme no longer compiles with LibSass, so the extended edition of Hugo alone is not enough to compile its styles.
  Since 0.4.3, Dart Sass is needed only for custom styles and the `style` shortcode, and since 0.5.0 only for [Sass syntax in them](#migrate-from-sass);
  install it on your build service (Netlify, Vercel, GitHub Actions...) as well.
* **Check your custom styles.** `assets/css/_override.scss` and `assets/css/_custom.scss` work as before,
  but they are now compiled by Dart Sass, which may warn about or reject syntax that LibSass accepted.
* **Check your template overrides.** The theme templates now follow the [new template system](https://gohugo.io/templates/lookup-order/) of Hugo
  and live in `layouts/_partials`, `layouts/_shortcodes` and `layouts/_markup`.
  If your site overrides theme templates, compare them with the new ones.

#### 6.2.2 What Has Changed

* **Language configuration.** On Hugo 0.158.0 or later, use `locale` and `label` instead of the deprecated `languageCode` and `languageName`.
* **Polyfill.** `params.compatibility.polyfill` loads from `cdnjs.cloudflare.com` instead of `polyfill.io` in 0.4.X. LoveIt 0.4.2 removes the Polyfill service, see [Deprecated Options](#deprecated-options).
* **Music.** The default Meting API has been replaced. Set `api` in `[params.page.music]` to use your own.
* **Waline.** The bundled client is Waline v3, which requires a Waline server v1.27.1 or later.

#### 6.2.3 What Is New

* [Fuse.js and Pagefind](#5-search) search engines
* [Content-Security-Policy](#site-configuration) meta tag (`[params.security]`)
* Server-side rendering of mathematical formulas, Markdown table and blockquote alert render hooks
* Extra text below the subtitle of the home page profile (`extra` in `[params.home.profile]`)

### 6.3 Migrate Styles from Sass to CSS {#migrate-from-sass}

{{< version 0.5.0 >}}

The theme styles are CSS since LoveIt 0.5.0. `assets/css/_override.scss`, `assets/css/_custom.scss` and a copy of `assets/css/_variables.scss` in your site still work, but they need Dart Sass and stop working in 0.6.0.

**The quick way.** The theme already compiles these files to CSS:

1. Build your site with LoveIt 0.5.X and Dart Sass by running `hugo -e production`.
2. Copy `public/css/style.sass.min.css` to `assets/css/custom.css`, before anything already in that file. With `params.fingerprint`, the name also has a hash. It holds the CSS variables that your Sass variables change, with the shades derived from them, and then your styles.
3. Move all `@import` rules to the top of `custom.css`, as browsers ignore them after other rules. Move the files of relative `url()` paths from `static/` to `assets/`, such as `static/images/` to `assets/images/`.
4. Delete `_override.scss`, `_custom.scss` and `_variables.scss`, and Dart Sass if no [`style` shortcode](../theme-documentation-extended-shortcodes#1-style) has Sass syntax.

**By hand.** Write the styles of `_custom.scss` as CSS, which supports nested rules too. Replace the mixins of the theme with the properties they set, without vendor prefixes, and the Sass variables with CSS variables of the same name:
`$single-link-color` becomes `--single-link-color` on `:root`, and `$single-link-color-dark` the same variable on `[theme=dark]`. These are different:

| Sass variable | CSS variables |
|:--------------|:--------------|
| `$global-background-color` | Also set `--admonition-<type>-title-color`, in both themes, if the titles of the admonitions are hard to read |
| `$code-background-color` | Also set `--code-header-background-color`, `--code-header-open-background-color`, `--code-hl-background-color`, `--toc-title-background-color`, `--toc-title-open-background-color`, `--search-active-background-color` and `--gist-meta-background-color` |
| `$table-thead-color` | Also set `--table-border-color` |
| `$blockquote-color` | Also set `--blockquote-background-color` |
| `$selection-color-dark` | Also set `--footnote-target-background-color` on `[theme=dark]` |
| `$scrollbar-color-dark`, `$scrollbar-hover-color-dark` | `--scrollbar-color` and `--scrollbar-hover-color` on `:root:has(> body[theme=dark])` |
| `$code-highlight-color-map` | `--code-highlight-*`, such as `--code-highlight-k` for all keywords |
| `$admonition-color-list` | `--admonition-<type>-color`, `--admonition-<type>-background-color`, `--admonition-<type>-title-background-color` and `--admonition-<type>-title-color`, the last one on `[theme=dark]` too |
| Colors of the background, text, links and borders, with Waline | Also set the `--waline-*` variables on `#waline` and `[theme=dark] #waline` |
| `$pagination-link-color` | None, as it had no effect |

The same goes for their `-dark` variables, on `[theme=dark]`. Copies of other `.scss` files of the theme no longer have an effect, and the build warns about them.

### 6.4 Deprecated Options {#deprecated-options}

{{< version 0.4.2 >}}

When your site configuration uses a deprecated option, `hugo` prints a warning once per build like the one below.
Deprecated options are removed in the next minor version (0.x.0), which LoveIt releases only when it raises the minimum supported Hugo version.
The build does not fail unless you build with `--panicOnWarning`.
To keep such a build passing while you migrate, add the ID from the warning to `ignoreLogs`.

```plain
WARN  LoveIt: "params.old.option" is deprecated since vX.Y.Z and will be removed in vX.Y.Z. ...
You can suppress this warning by adding the following to your site configuration:
ignoreLogs = ['loveit-deprecated-params-old-option']
```

An option counts as used when it is set to a value other than `false` or an empty string,
so the `false` defaults copied from the theme configuration do not warn.

No option is deprecated at present, only [the Sass files for custom styles](#migrate-from-sass) and Sass syntax in the [`style` shortcode](../theme-documentation-extended-shortcodes#1-style). {{< version 0.5.0 deleted >}} The options below were removed, so they no longer work or warn.
Before you upgrade from 0.4.X, build your site with 0.4.5, which still warns about them, or look for them in your configuration and front matter.

| Option | Deprecated in | Removed in | What to do |
|:-------|:-------------:|:----------:|:-----------|
| `params.compatibility.polyfill` | 0.4.2 | 0.5.0 | Remove it. It has no effect: the theme no longer loads the Polyfill service, which the browsers it supports do not need. |
| `params.compatibility.objectFit` | 0.4.2 | 0.5.0 | Remove it. It has no effect: the theme no longer loads object-fit-images, because the browsers it supports handle `object-fit` natively. |
| `params.cdn.autocompleteJS` | 0.4.2 | 0.5.0 | Remove it. Search no longer uses autocomplete.js. |
| `params.page.comment.<name>.enable` (any comment system) | 0.4.3 | 0.5.0 | Set `params.page.comment.type = "<name>"` and remove it; in front matter, `comment.<name>.enable: true` becomes `comment.type: <name>`, and `comment.<name>.enable: false` is removed (with `comment: false` if the page should have no comments, or `comment.type` set to another comment system). A page shows one comment system (see "One comment system per page"). Valine, Facebook comments and Commento were removed, so instead of their `enable`, set `type` to another comment system (see "Notes about comment systems"). |
| `params.page.comment.waline.comment` | 0.4.4 | 0.5.0 | Remove it, also from front matter. It has no effect: the post meta no longer shows the comment count of Waline, which would load Waline on every visit. The comments still show it. |
| `[params.page.share]` table (`enable` and a switch per button), also as `share` in front matter | 0.4.5 | 0.5.0 | Replace it with a list of the buttons to show, in order: `share = ["X", "Weibo"]` in `[params.page]`, or `share = []` for none. In front matter, use a list such as `share: [X, Weibo]`, `share: true` instead of `share.enable: true`, or `share: false` instead of `share.enable: false`. |
| `params.page.twemoji` | 0.4.5 | 0.5.0 | Remove it, also from front matter, where 0.4.5 does not warn about it. The theme no longer includes Twemoji, and emoji show in the font of the reader's system. Windows has no flag emoji: most browsers there show the letters of the country code instead. |
| `params.page.lightgallery`, `lightgallery` in front matter | 0.4.5 | 0.5.0 | Rename it to `lightbox`. The images open in PhotoSwipe instead of lightGallery, without the thumbnail strip and the download button. In your own templates, rename the class `lightgallery` to `lightbox-link` and the `contentAssets` flag `lightgallery` to `lightbox`, and replace `data-sub-html` with a `<figure>` around each link, with the caption in its `<figcaption>`. |
| `params.cookieconsent.palette`, `position`, `theme`, `type` | 0.4.5 | 0.5.0 | Remove it. It has no effect: the theme has its own dialog instead of the Cookie Consent library, in the colors of the theme. Style it in `assets/css/custom.css` with the class `consent`. For `type = "opt-in"`, set `mode = "opt-in"` instead, see [Cookie consent](#cookie-consent). |
| `params.search.type = "lunr"` | 0.4.3 | 0.5.0 | Set it to `"fuse"`: Lunr.js was removed, and Fuse.js searches the same `index.json`. Removing it also works where the inherited type is Fuse.js, the default; a language-level setting would otherwise fall back to the site-level `type`. Or choose `"algolia"` or `"pagefind"`. |
| `params.social.Skype`, `params.social.Vine` | 0.4.3 | 0.5.0 | Remove it: both services shut down, and the key now shows a link without an icon. |
| `params.app.iconColor` | 0.4.3 | 0.5.0 | Remove it, and `safari-pinned-tab.svg` from `static/`. It has no effect: the theme no longer adds the `mask-icon` link, because pinned tabs of Safari show the favicon. |
| `params.app.tileColor` | 0.4.3 | 0.5.0 | Remove it, and `browserconfig.xml` and `mstile-*.png` from `static/`. It has no effect: the theme no longer adds the `msapplication-TileColor` meta tag, because only Internet Explorer and the legacy Edge read it for the tiles of Windows. |
| `params.page.authorLink`, `authorLink` in front matter | 0.4.3 | 0.5.0 | Add the author to `params.authors` with its `link`, such as `params.authors.alice.link`, and set `author: alice` in the front matter. That `link` resolves against `baseURL`, not the page: write a page-relative `authorLink`, such as `profile/`, as a path relative to the site root without a leading slash, such as `posts/example/profile/`, so that it keeps the path of `baseURL`, or as a URL. |
| `params.page.authorAvatar`, `authorAvatar` in front matter | 0.4.3 | 0.5.0 | Add the author to `params.authors` with its `avatar`, such as `params.authors.alice.avatar`, and set `author: alice` in the front matter. That `avatar` is not looked up in the page resources: move an avatar of a page bundle under `assets/` or `static/` and write its path there, or use a URL. |

## 7 Troubleshooting {#troubleshooting}

* [Wrong language, missing menu or missing commit link](#language-menu-git)
* [Change the home page avatar or post width](#avatar-and-width)
* [Missing copy button on a code block](../theme-documentation-content/#copy-code)
* [Missing comments, page views or Google Analytics](#views-and-analytics)
* [Missing share image, Bluesky button or PDF](#sharing-and-files)
* [Upgrade or roll back the theme](#upgrade-the-theme)

### Wrong language, missing menu or missing commit link {#language-menu-git}

To test from scratch, [install LoveIt](#hugo-module) and use this as your **site's** `hugo.toml`.
For a theme in `themes/LoveIt`, use `theme = "LoveIt"`. On an existing site, merge the settings into the corresponding tables.
Keep top-level settings such as `defaultContentLanguage` and `enableGitInfo` above all table headers.

```toml
baseURL = "https://example.org/"
title = "My Blog"
theme = "github.com/dillonzq/LoveIt"
defaultContentLanguage = "zh-cn"
enableGitInfo = true

[params]
  gitRepo = "https://github.com/username/my_website"

[[menu.main]]
  name = "文章"
  pageRef = "/posts"
```

Replace `gitRepo` with your site's repository URL, without `.git` or a trailing slash.
Create `content/posts/hello/index.md` with the following content and commit it to the site repository
(run `git init` first for a new repository).

```markdown
---
title: Hello
---

Hello, LoveIt!
```

Run `hugo server` and check three places:

1. The theme's labels should be in Simplified Chinese. `defaultContentLanguage` selects the language for files without a language suffix.
   On a [multilingual site](#42-basic-configuration), match the key under `[languages]`, such as `zh-cn`.
2. The **文章** menu item should open the posts section. Menu names come from your configuration.
   To translate them, define entries under `[[languages.zh-cn.menu.main]]` and `[[languages.en.menu.main]]`.
3. Open **Hello** and look for a short commit hash next to the update date in the footer.
   If it is missing, run `git log -1 -- content/posts/hello/index.md`. The build needs access to that history.
   In GitHub Actions, use `fetch-depth: 0` with `actions/checkout`.

### Missing comments, page views or Google Analytics {#views-and-analytics}

Run `hugo server -e production` to preview [production features](#environments).
To show the view count at the end of a post, select Twikoo under [comment systems](#comment-systems) and set `params.page.comment.twikoo.pageview = true`.
Check the post's front matter for `comment: false` or a different `comment.type`.
Even in production mode, Twikoo skips views on `localhost`. Open the deployed post, scroll to the comments and wait for them to load. Reload the page and scroll back to the comments to see the previous visit counted.

For Google Analytics 4 (GA4), use your measurement ID in `hugo.toml`:

```toml
[params.analytics.google]
  id = "G-XXXXXXXXXX"
```

Run `hugo` and search the generated post HTML for `gtag/js?id=G-` followed by your ID.
With the [opt-in mode](#cookie-consent) of the cookie consent, nothing is sent before you click "Allow" in the dialog.
GA4 reports traffic in Google Analytics. The separate `params.analytics.enable` switch controls the post footer counter when `params.analytics.goatCounter.code` is set.

### Missing share image, Bluesky button or PDF {#sharing-and-files}

Put `card.jpg` and `guide.pdf` beside `content/posts/hello/index.md`.
Add `images: ["card.jpg"]` to the YAML front matter and `[Download the PDF](guide.pdf)` to the body.

* Set `baseURL` to your public site URL, including any subdirectory, and run `hugo`.
  Inspect `og:image` and `twitter:image` in the post HTML. Both should contain the absolute URL of `card.jpg`.
  If another image appears, check [image priority](../theme-documentation-content/#social-images), especially `seo.images`.
* For a Bluesky share button, add the following to `hugo.toml`. The separate `params.social.Bluesky` setting links to [your profile on the home page](#cdn-and-social).

  ```toml
  [params.page]
    share = ["X", "Bluesky"]
  ```

  {{< version 0.4.5 changed >}} The buttons are shown in the order of the list. {{< version 0.5.0 deleted >}} The `[params.page.share]` table of earlier versions [no longer works](#deprecated-options).

* Open the image URL and the PDF link in a private window after deployment. Check that each serves the file without a login or an HTML error page.
  If either fails, check filename case and the deployment path. Include the public URL, HTTP status and error message when asking for help.
