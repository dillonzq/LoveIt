---
weight: 415
title: "person"
description: "以 h-card 微格式插入指向个人主页的链接."
---

`person` shortcode 用来在你的页面中以 [h-card](https://microformats.org/wiki/h-card) 的格式插入个人网站链接.

`person` shortcode 有以下命名参数:

* **url** *[必需]* (**第一个**位置参数)

    URL of the personal page.

* **name** *[必需]* (**第二个**位置参数)

    Name of the person.

* **text** *[可选]* (**第三个**位置参数)

    作为链接悬停提示显示的文本.

* **picture** *[可选]* (**第四个**位置参数)

    用作此人头像的图片.

* **nick** *[可选]*

    此人的昵称 (仅支持命名参数).

一个 `person` 示例:

```markdown
{{</* person url="https://evgenykuznetsov.org" name="Evgeny Kuznetsov" nick="nekr0z" text="author of this shortcode" picture="https://evgenykuznetsov.org/img/avatar.jpeg" */>}}
```

呈现的输出效果为 {{< person url="https://evgenykuznetsov.org" name="Evgeny Kuznetsov" nick="nekr0z" text="author of this shortcode" picture="https://evgenykuznetsov.org/img/avatar.jpeg" >}}.

一个使用通用图标的 `person` 示例:

```markdown
{{</* person "https://dillonzq.com/" Dillon "author of the LoveIt theme" */>}}
```

呈现的输出效果为 {{< person "https://dillonzq.com/" Dillon "author of the LoveIt theme" >}}.
