---
weight: 415
title: "person"
description: "以 h-card 微格式插入指向个人主页的链接。"
---

`person` shortcode 以 [h-card](https://microformats.org/wiki/h-card) 微格式插入个人主页链接。

`person` shortcode 支持以下命名参数：

* **url** *[必需]*（**第一个**位置参数）

    个人主页 URL。

* **name** *[必需]*（**第二个**位置参数）

    姓名。

* **text** *[可选]*（**第三个**位置参数）

    鼠标悬停时显示的提示文字。

* **picture** *[可选]*（**第四个**位置参数）

    头像图片 URL。

* **nick** *[可选]*

    昵称（仅支持命名参数）。

一个 `person` 示例：

```markdown
{{</* person url="https://evgenykuznetsov.org" name="Evgeny Kuznetsov" nick="nekr0z" text="author of this shortcode" picture="https://evgenykuznetsov.org/img/avatar.jpeg" */>}}
```

呈现的输出效果为 {{< person url="https://evgenykuznetsov.org" name="Evgeny Kuznetsov" nick="nekr0z" text="author of this shortcode" picture="https://evgenykuznetsov.org/img/avatar.jpeg" >}}。

省略 **picture** 时使用通用图标：

```markdown
{{</* person "https://dillonzq.com/" Dillon "author of the LoveIt theme" */>}}
```

呈现的输出效果为 {{< person "https://dillonzq.com/" Dillon "author of the LoveIt theme" >}}。
