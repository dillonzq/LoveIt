---
weight: 210
title: "编辑链接"
description: "使用 params.page.editURL 在文章和文档页脚显示编辑此页链接."
---

{{< version 1.0.0 >}}

`params.page.editURL` 在文章和[文档](/docs/content/documentation/)的页脚显示 "编辑此页" 链接:

```toml
[params.page]
  editURL = "https://github.com/me/site/edit/main/{path}"
```

`{path}` 是源文件相对于网站根目录的路径, 已包含 `content/` 和语言目录. 如果网站位于仓库的子目录中, 把子目录写在 `{path}` 前面.
其他托管平台的写法:

* GitLab: `https://gitlab.com/me/site/-/edit/main/{path}`
* Gitea 和 Forgejo: `https://codeberg.org/me/site/_edit/main/{path}`
* Bitbucket: `https://bitbucket.org/me/site/src/main/{path}?mode=edit`

大多数平台要求读者登录后才能编辑.

在文章的前置参数中设置 `editURL` 可以使用其他链接, 设为 `false` 则不显示.
源文件在网站目录之外的文章 (例如来自 Hugo Module 的文章) 不显示含 `{path}` 的链接, 可以在其前置参数中写完整链接.
对于 [内容适配器](https://gohugo.io/content-management/content-adapters/) 生成的文章, `{path}` 是适配器的 `_content.gotmpl` 文件的路径. 适配器可以在文章的 `params` 中设置 `editURL`.
