---
weight: 205
title: "Analytics and Cookie Consent"
description: "Configure web analytics services and the cookie consent dialog."
---

Configure analytics under `[params.analytics]` in `hugo.toml` (Google Analytics, Fathom, Plausible, Yandex Metrica, or GoatCounter). Scripts load only in `production` ([environments](/docs/getting-started/deployment/#environments)). See [Complete Configuration](/docs/configuration/reference/) for all options.

## Cookie consent {#cookie-consent}

{{< version 0.4.5 >}}

Consent is off by default, and analytics load immediately. Set `enable = true` under `[params.cookieconsent]` to turn it on.

In default `mode = "notice"`, a dialog notifies readers of cookies while analytics load immediately.
To ask first, also set `mode = "opt-in"`. No script under `[params.analytics]` runs until the reader clicks "Allow":

```toml
[params.cookieconsent]
  enable = true
  mode = "opt-in"
  [params.cookieconsent.content]
    # Custom text must also be a question; default names each service, e.g. "May this site use Google Analytics to count visits? ..."
    message = ""
    # Link after the message; shown only when href is set
    href = "/privacy/"
```

* The dialog appears only on production pages that load analytics. "Deny" and "Allow" buttons match in style, and each service lists its cookies, retention period, and privacy policy.
* Before consent, analytics scripts sit inside an inert `<template>` element.
* Google Analytics starts in [Consent Mode v2](https://developers.google.com/tag-platform/security/guides/consent) for analytics only. Ad storage, ad user data, and ad personalization remain denied.
* The footer "Cookie settings" link (or any link to `#cookie-settings`) reopens the dialog. If you disable the theme footer (`params.footer.enable = false`), add such a link yourself or the build warns.
* "Deny" clears analytics cookies and reloads the page if scripts were already running. Choices sync across all open tabs.
* Choices are stored in browser `localStorage` and re-prompt after `expires` days. Adding a new analytics service also re-prompts readers who consented earlier.

Document what your services collect and where data goes on your privacy page; the theme cannot know that.
This dialog does not cover comments, embedded videos, maps, or custom scripts.
