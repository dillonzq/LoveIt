---
weight: 210
title: "Edit Link"
description: "Add an \"Edit this page\" link to post and documentation footers with params.page.editURL."
---

{{< version 1.0.0 >}}

`params.page.editURL` adds an "Edit this page" link to post and [documentation](/docs/content/documentation/) footers:

```toml
[params.page]
  editURL = "https://github.com/me/site/edit/main/{path}"
```

`{path}` is the source file's path from the site root, including `content/` and any language directory. If the site lives in a repository subdirectory, prepend that subdirectory to `{path}`.

URL patterns for other hosts:

* GitLab: `https://gitlab.com/me/site/-/edit/main/{path}`
* Gitea and Forgejo: `https://codeberg.org/me/site/_edit/main/{path}`
* Bitbucket: `https://bitbucket.org/me/site/src/main/{path}?mode=edit`

Most hosts require readers to sign in before editing.

Override `editURL` in front matter to use a different URL, or set `false` to hide it.
Pages outside the site directory (such as Hugo Module files) omit `{path}` links; set a full URL in front matter instead.
For [content adapter](https://gohugo.io/content-management/content-adapters/) pages, `{path}` points to `_content.gotmpl`; the adapter can set `editURL` in page `params`.
