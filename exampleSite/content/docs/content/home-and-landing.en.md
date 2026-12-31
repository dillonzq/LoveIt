---
weight: 306
title: "Home Page and Landing Pages"
description: "Choose a home page template, compose custom home pages, and build landing pages."
---

Pick a built-in home page template or assemble your own from theme partials. Any page can also be a landing page, with a large title, description, and buttons at the top.

## Home Page Template {#home-template}

{{< version 1.0.0 >}}

`params.home.template` selects the home page layout. Multilingual sites can set it per language under `[languages.<code>.params.home]`:

| Template | Shows |
| --- | --- |
| `profile` | Default blog/personal layout: profile, `content/_index.md` body, and posts |
| `landing` | [Landing page](#landing-pages): `hero` from `content/_index.md`, followed by its body |

To add a custom template, create `layouts/_partials/home/templates/<name>.html` and set `template = "<name>"`. Naming it `profile.html` or `landing.html` overrides the built-in template.
Combine theme partials with your own HTML, for example an avatar and hero above your posts:

```html
<div class="page landing">
  {{ partial "home/avatar.html" . }}
  {{ partial "home/hero.html" . }}
  {{ partial "home/social.html" . }}
  {{ partial "home/posts.html" . }}
</div>
```

| Part | Shows | Set in |
| --- | --- | --- |
| `home/avatar.html` | Avatar | `[params.home.profile]` |
| `home/social.html` | Social links | `[params.home.profile]`, `[params.social]` |
| `home/profile.html` | Avatar, title, subtitle, and social links | `[params.home.profile]` |
| `home/hero.html` | Large title, description, buttons, and image | `hero` in `content/_index.md` |
| `home/content.html` | Body content | `content/_index.md` |
| `home/posts.html` | Paginated post list | `[params.home.posts]` |

Use class `page home` for profile styling or `page landing` for landing styling. Keep one `<h1>` per page (the hero provides one, and the profile provides one when it has a title).

## Landing Pages {#landing-pages}

{{< version 1.0.0 >}}

Landing pages showcase a product or project. Set `template = "landing"` under `[params.home]` for the home page, or `layout: landing` in front matter for any section or single page.
A `hero` block renders the top title, description, buttons, and image, followed by a wider content area suited to [cards](/docs/shortcodes/cards/) and [tabs](/docs/shortcodes/tabs/):

```yaml
---
title: "My App"
layout: "landing" # not needed on the home page
description: "My App keeps your notes in sync."
hero:
  title: "Notes, *everywhere*"
  description: "Write on one device, read on **all** of them."
  image: "images/app.png"
  alt: "My App on a laptop and a phone"
  buttons:
    - { text: "Get started", href: "/docs/", icon: "fas fa-rocket" }
    - { text: "Source code", href: "https://github.com/me/my-app", type: "secondary" }
---

## Features

{{</* cards */>}}
  {{</* card title="Fast" icon="fas fa-bolt" description="Opens at once." */>}}
  {{</* card title="Private" icon="fas fa-lock" description="Your notes stay yours." */>}}
{{</* /cards */>}}
```

All `hero` fields are optional:

* **title** and **description**: Single-line Markdown. Defaults to the page's `title` and `description`; set `description: ""` to hide it. `*Emphasis*` in the title gets accent color and a hand-drawn underline.
* **image** and **alt**: Wide image (such as a screenshot) below the buttons, plus alt text. Accepts a page resource, a path under `assets/` or `static/` (leading slash for `static/`, e.g. `/images/app.png`), or a URL. Add it to [`images`](/docs/content/front-matter/) to reuse it for social sharing.
* **buttons**: Uses `text` plus the [button](/docs/shortcodes/button/) options (`href`, `type`, `icon`).

On the home page, landing mode hides the profile, post list, and `/page/2/` pagination (RSS remains). On a section, it hides the child page list.
Landing pages omit TOC, comments, and dates.
If you override `baseof.html`, sync it with the theme's version so landing pages render before `<head>`.

The background glow uses `--hero-accent-color` (also used for emphasized title text) and `--single-link-color`. Customize them like [other colors](/docs/customization/styles/).
