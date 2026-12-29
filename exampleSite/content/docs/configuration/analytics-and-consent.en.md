---
weight: 205
title: "Analytics and Cookie Consent"
description: "Configure web analytics services and the cookie consent dialog."
---

Configure analytics services (Google Analytics, Fathom, Plausible, Yandex Metrica, or GoatCounter) under `[params.analytics]` in `hugo.toml`. Analytics scripts load only in the `production` [environment](/docs/getting-started/deployment/#environments); see [Complete Configuration](/docs/configuration/reference/) for all available fields.

## Cookie consent {#cookie-consent}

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
