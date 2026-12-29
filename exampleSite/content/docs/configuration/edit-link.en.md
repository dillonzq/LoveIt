---
weight: 210
title: "Edit Link"
description: "Add an \"Edit this page\" link to post and documentation footers with params.page.editURL."
---

{{< version 1.0.0 >}}

`params.page.editURL` shows an "Edit this page" link in the footer of posts and [documentation](/docs/content/documentation/):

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
