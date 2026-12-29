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

To test from scratch, [install LoveIt](/docs/getting-started/installation/#hugo-module) and use this as your **site's** `hugo.toml`.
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
   On a [multilingual site](/docs/configuration/multilingual/#language-configuration), match the key under `[languages]`, such as `zh-cn`.
2. The **文章** menu item should open the posts section. Menu names come from your configuration.
   To translate them, define entries under `[[languages.zh-cn.menu.main]]` and `[[languages.en.menu.main]]`.
3. Open **Hello** and look for a short commit hash next to the update date in the footer.
   If it is missing, run `git log -1 -- content/posts/hello/index.md`. The build needs access to that history.
   In GitHub Actions, use `fetch-depth: 0` with `actions/checkout`.

## Missing comments, page views or Google Analytics {#views-and-analytics}

Run `hugo server -e production` to preview [production features](/docs/getting-started/deployment/#environments).
To show the view count at the end of a post, select Twikoo under [comment systems](/docs/configuration/comments/) and set `params.page.comment.twikoo.pageview = true`.
Check the post's front matter for `comment: false` or a different `comment.type`.
Even in production mode, Twikoo skips views on `localhost`. Open the deployed post, scroll to the comments and wait for them to load. Reload the page and scroll back to the comments to see the previous visit counted.

For Google Analytics 4 (GA4), use your measurement ID in `hugo.toml`:

```toml
[params.analytics.google]
  id = "G-XXXXXXXXXX"
```

Run `hugo` and search the generated post HTML for `gtag/js?id=G-` followed by your ID.
With the [opt-in mode](/docs/configuration/analytics-and-consent/#cookie-consent) of the cookie consent, nothing is sent before you click "Allow" in the dialog.
GA4 reports traffic in Google Analytics. The separate `params.analytics.enable` switch controls the post footer counter when `params.analytics.goatCounter.code` is set.

## Missing share image, Bluesky button or PDF {#sharing-and-files}

Put `card.jpg` and `guide.pdf` beside `content/posts/hello/index.md`.
Add `images: ["card.jpg"]` to the YAML front matter and `[Download the PDF](guide.pdf)` to the body.

* Set `baseURL` to your public site URL, including any subdirectory, and run `hugo`.
  Inspect `og:image` and `twitter:image` in the post HTML. Both should contain the absolute URL of `card.jpg`.
  If another image appears, check [image priority](/docs/configuration/seo/#social-images), especially `seo.images`.
* For a Bluesky share button, add the following to `hugo.toml`. The separate `params.social.Bluesky` setting links to [your profile on the home page](/docs/configuration/appearance/#social-links).

  ```toml
  [params.page]
    share = ["X", "Bluesky"]
  ```

  {{< version 0.4.5 changed >}} The buttons are shown in the order of the list. {{< version 1.0.0 deleted >}} The `[params.page.share]` table of earlier versions [no longer works](/docs/upgrade/deprecated-options/).

* Open the image URL and the PDF link in a private window after deployment. Check that each serves the file without a login or an HTML error page.
  If either fails, check filename case and the deployment path. Include the public URL, HTTP status and error message when asking for help.
