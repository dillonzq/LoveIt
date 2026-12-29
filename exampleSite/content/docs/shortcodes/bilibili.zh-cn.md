---
weight: 410
title: "bilibili"
description: "通过 BV 号和可选分 P 参数嵌入响应式的哔哩哔哩视频播放器."
---

{{< version 0.2.0 changed >}}

`bilibili` shortcode 提供了一个内嵌的用来播放 bilibili 视频的响应式播放器.

如果视频只有一个部分, 则仅需要视频的 BV `id`, 例如:

```code
https://www.bilibili.com/video/BV1Sx411T7QQ
```

一个 `bilibili` 示例:

```markdown
{{</* bilibili BV1Sx411T7QQ */>}}
或者
{{</* bilibili id=BV1Sx411T7QQ */>}}
```

呈现的输出效果如下:

{{< bilibili id=BV1Sx411T7QQ >}}

如果视频包含多个部分, 则除了视频的 BV `id` 之外, 还需要 `p`, 默认值为 `1`, 例如:

```code
https://www.bilibili.com/video/BV1TJ411C7An?p=3
```

一个带有 `p` 参数的 `bilibili` 示例:

```markdown
{{</* bilibili BV1TJ411C7An 3 */>}}
或者
{{</* bilibili id=BV1TJ411C7An p=3 */>}}
```

呈现的输出效果如下:

{{< bilibili id=BV1TJ411C7An p=3 >}}

{{< version 0.4.5 changed >}} 视频在读者点击播放之前不会播放.
如果需要自动播放, 请将 `autoplay` 设为 `true` (默认值为 `false`). 浏览器可能会将其静音或阻止播放:

```markdown
{{</* bilibili BV1TJ411C7An 3 true */>}}
或者
{{</* bilibili id=BV1TJ411C7An p=3 autoplay=true */>}}
```
