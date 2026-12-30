---
weight: 416
title: "person"
description: "Link to a personal webpage marked up with h-card microformat attributes."
---

The `person` shortcode inserts a link to a personal webpage marked up as an [h-card](https://microformats.org/wiki/h-card).

The `person` shortcode accepts these named parameters:

* **url** *[required]* (**first** positional parameter)

    Personal webpage URL.

* **name** *[required]* (**second** positional parameter)

    Person's name.

* **text** *[optional]* (**third** positional parameter)

    Hover tooltip text.

* **picture** *[optional]* (**fourth** positional parameter)

    Avatar image URL.

* **nick** *[optional]*

    Nickname (named parameter only).

Example `person` input:

```markdown
{{</* person url="https://evgenykuznetsov.org" name="Evgeny Kuznetsov" nick="nekr0z" text="author of this shortcode" picture="https://evgenykuznetsov.org/img/avatar.jpeg" */>}}
```

This renders as {{< person url="https://evgenykuznetsov.org" name="Evgeny Kuznetsov" nick="nekr0z" text="author of this shortcode" picture="https://evgenykuznetsov.org/img/avatar.jpeg" >}}.

When **picture** is omitted, a generic icon is used:

```markdown
{{</* person "https://dillonzq.com/" Dillon "author of the LoveIt theme" */>}}
```

This renders as {{< person "https://dillonzq.com/" Dillon "author of the LoveIt theme" >}}.
