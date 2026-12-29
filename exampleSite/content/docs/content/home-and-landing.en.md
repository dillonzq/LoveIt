---
weight: 306
title: "Home Page and Landing Pages"
description: "Switch between the profile and landing home page templates, compose custom home templates, and build landing pages."
---

Choose a template for the home page, or put one together from the parts of the theme. Any page can be a landing page, with a large title, a description and buttons at the top.

## Home Page Template {#home-template}

{{< version 1.0.0 >}}

`params.home.template` chooses what the home page looks like. A site in several languages can set it for each of them, under `[languages.<code>.params.home]`:

| Template | Shows |
| --- | --- |
| `profile` | a personal site or blog, the default: the profile, the content of `content/_index.md` and the posts |
| `landing` | a [landing page](#landing-pages): `hero` in the front matter of `content/_index.md`, then its content |

For a template of your own, create `layouts/_partials/home/templates/<name>.html` in your site and set `template = "<name>"`. A file named `profile.html` or `landing.html` replaces that template of the theme.
Put it together from the parts of the theme and your own HTML, for example a hero with your avatar above your posts:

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
| `home/avatar.html` | the avatar | `[params.home.profile]` |
| `home/social.html` | the social links | `[params.home.profile]`, `[params.social]` |
| `home/profile.html` | the avatar, title, subtitle and social links | `[params.home.profile]` |
| `home/hero.html` | a large title, a description, buttons and an image | `hero` in `content/_index.md` |
| `home/content.html` | the content | `content/_index.md` |
| `home/posts.html` | the posts, with page numbers | `[params.home.posts]` |

The class `page home` gives the look of the `profile` template, `page landing` that of a landing page. Give the page one `<h1>`: the hero has one, and so does the profile when it has a title.

## Landing Pages {#landing-pages}

{{< version 1.0.0 >}}

A landing page introduces a product or a project. For the home page, set `template = "landing"` in `[params.home]`; for a section or a single page, set `layout: landing` in its front matter.
It starts with a large title, a description, an image and buttons from `hero` in the front matter. The content follows, wider than in other pages. Lay it out with shortcodes such as [cards](/docs/shortcodes/cards/) and [tabs](/docs/shortcodes/tabs/):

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

All fields of `hero` are optional:

* **title** and **description**: Markdown in one line. Without them, the hero shows the `title` and `description` of the page. `description: ""` shows none. `*Emphasis*` in the title stands out in color, underlined as if by hand.
* **image** and **alt**: a wide image below the buttons, such as a screenshot, and its alternative text. It can be a page resource, the path of a file under `assets/` or `static/` (with a leading slash for `static/`, such as `/images/app.png`), or a URL. To show it also when the page is shared, name it in [`images`](/docs/content/front-matter/).
* **buttons**: links with the options of the [button](/docs/shortcodes/button/) shortcode, `href`, `type` and `icon`, and their `text`.

On the home page, the profile and the posts no longer show, and `/page/2/` and the pages after it are gone. The RSS feed stays. A section no longer lists its pages.
Landing pages show no table of contents, comments or date.
If your site has its own copy of `baseof.html`, update it from the theme's version, which renders landing pages before their `<head>`.

The light behind the page has the colors `--hero-accent-color`, which is also that of the emphasis, and `--single-link-color`. Set them as [other colors](/docs/customization/styles/).
