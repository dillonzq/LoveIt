---
weight: 701
title: "Troubleshooting"
description: "Diagnose common issues with languages, menus, Git info, comments, analytics, share images, and links."
---

Use these minimal examples and checklists to diagnose common configuration, display, and deployment issues:

* [Wrong language, missing menu or missing commit link](#language-menu-git)
* [Change the home page avatar or post width](/docs/customization/styles/#avatar-and-width)
* [Missing copy button on a code block](/docs/content/code-blocks/#copy-code)
* [Missing comments, page views or Google Analytics](#views-and-analytics)
* [Missing share image, Bluesky button or PDF](#sharing-and-files)
* [Upgrade or roll back the theme](/docs/upgrade/upgrade-the-theme/)

## Wrong language, missing menu or missing commit link {#language-menu-git}

To test from scratch, [install LoveIt](/docs/getting-started/installation/#hugo-module) and put this in your **site's** `hugo.toml`.
If the theme is in `themes/LoveIt`, use `theme = "LoveIt"`. On an existing site, merge these settings into the matching tables and keep top-level keys (`defaultContentLanguage`, `enableGitInfo`) above all table headers.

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

Replace `gitRepo` with your site's repository URL, omitting `.git` and any trailing slash.
Create `content/posts/hello/index.md` with the content below and commit it to the repository (run `git init` first for a new repo).

```markdown
---
title: Hello
---

Hello, LoveIt!
```

Run `hugo server` and verify three things:

1. Theme labels appear in Simplified Chinese. `defaultContentLanguage` sets the language for files without a language suffix. On a [multilingual site](/docs/configuration/multilingual/#language-configuration), match the key under `[languages]` (such as `zh-cn`).
2. The **文章** menu item opens the posts section. Menu labels come from your config; define `[[languages.zh-cn.menu.main]]` and `[[languages.en.menu.main]]` to translate them.
3. On **Hello**, a short commit hash appears beside the update date in the footer. If it is missing, run `git log -1 -- content/posts/hello/index.md` to confirm Git history is available. On GitHub Actions, pass `fetch-depth: 0` to `actions/checkout`.

## Missing comments, page views or Google Analytics {#views-and-analytics}

Run `hugo server -e production` to preview [production features](/docs/getting-started/deployment/#environments).
To display post view counts, select Twikoo under [comment systems](/docs/configuration/comments/) and set `params.page.comment.twikoo.pageview = true`.
Check front matter for `comment: false` or a different `comment.type`.
Even in production mode, Twikoo ignores `localhost`. Open the deployed post, scroll to the comments until they load, then reload and scroll down again to see the count update.

For Google Analytics 4 (GA4), add your measurement ID in `hugo.toml`:

```toml
[params.analytics.google]
  id = "G-XXXXXXXXXX"
```

Run `hugo` and search the generated post HTML for `gtag/js?id=G-` followed by your ID.
With cookie consent in [opt-in mode](/docs/configuration/analytics-and-consent/#cookie-consent), nothing is sent until you click "Allow".
View GA4 traffic in Google Analytics. `params.analytics.enable` is separate: it controls the post-footer counter when `params.analytics.goatCounter.code` is set.

## Missing share image, Bluesky button or PDF {#sharing-and-files}

Place `card.jpg` and `guide.pdf` next to `content/posts/hello/index.md`.
Add `images: ["card.jpg"]` to YAML front matter and `[Download the PDF](guide.pdf)` to the body.

* Set `baseURL` to your public URL (including any subdirectory) and run `hugo`. Inspect `og:image` and `twitter:image` in the post HTML; both should contain the absolute URL of `card.jpg`. If another image appears, check [image priority](/docs/configuration/seo/#social-images), especially `seo.images`.
* To add a Bluesky share button, update `hugo.toml`. `params.social.Bluesky` is separate and links to [your home page profile](/docs/configuration/appearance/#social-links).

  ```toml
  [params.page]
    share = ["X", "Bluesky"]
  ```

  {{< version 0.4.5 changed >}} Buttons appear in list order. {{< version 1.0.0 deleted >}} The legacy `[params.page.share]` table [no longer works](/docs/upgrade/deprecated-options/).

* After deploying, open the image URL and PDF link in a private window. Verify both return the file directly without a login prompt or HTML error page. If either fails, check filename casing and deployment path, and include the public URL, HTTP status, and error message when asking for help.
