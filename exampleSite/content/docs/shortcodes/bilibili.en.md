---
weight: 410
title: "bilibili"
description: "Embed a responsive Bilibili video player by BV ID and optional page number."
---

{{< version 0.2.0 changed >}}

The `bilibili` shortcode embeds a responsive Bilibili video player.

For single-part videos, pass only the BV `id`, for example:

```code
https://www.bilibili.com/video/BV1Sx411T7QQ
```

Example `bilibili` input:

```markdown
{{</* bilibili BV1Sx411T7QQ */>}}
Or
{{</* bilibili id=BV1Sx411T7QQ */>}}
```

The rendered output looks like this:

{{< bilibili id=BV1Sx411T7QQ >}}

For multi-part videos, also pass `p` (defaults to `1`), for example:

```code
https://www.bilibili.com/video/BV1TJ411C7An?p=3
```

Example `bilibili` input with `p`:

```markdown
{{</* bilibili BV1TJ411C7An 3 */>}}
Or
{{</* bilibili id=BV1TJ411C7An p=3 */>}}
```

The rendered output looks like this:

{{< bilibili id=BV1TJ411C7An p=3 >}}

{{< version 0.4.5 changed >}} Videos do not autoplay by default; readers click play.
Set `autoplay` to `true` (default: `false`) to request autoplay; browsers may still mute or block it:

```markdown
{{</* bilibili BV1TJ411C7An 3 true */>}}
Or
{{</* bilibili id=BV1TJ411C7An p=3 autoplay=true */>}}
```
