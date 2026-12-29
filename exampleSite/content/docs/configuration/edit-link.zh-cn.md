---
weight: 210
title: "编辑链接"
description: "使用 params.page.editURL 在文章和文档页脚显示编辑此页链接。"
---

{{< version 1.0.0 >}}

`params.page.editURL` 在文章和[文档](/docs/content/documentation/)页脚显示“编辑此页”链接：

```toml
[params.page]
  editURL = "https://github.com/me/site/edit/main/{path}"
```

`{path}` 是源文件相对网站根目录的路径，含 `content/` 和语言目录。若网站位于仓库子目录，将子目录写在 `{path}` 前面。

其他托管平台的写法：

* GitLab：`https://gitlab.com/me/site/-/edit/main/{path}`
* Gitea 和 Forgejo：`https://codeberg.org/me/site/_edit/main/{path}`
* Bitbucket：`https://bitbucket.org/me/site/src/main/{path}?mode=edit`

大多数平台要求读者先登录再编辑。

在前置参数中设置 `editURL` 可覆盖链接，设为 `false` 则隐藏。
源文件不在网站目录内的页面（如来自 Hugo Module）不显示含 `{path}` 的链接，可在前置参数中填完整链接。
[内容适配器](https://gohugo.io/content-management/content-adapters/)生成的页面，`{path}` 指向 `_content.gotmpl`；适配器可在页面 `params` 中设置 `editURL`。
