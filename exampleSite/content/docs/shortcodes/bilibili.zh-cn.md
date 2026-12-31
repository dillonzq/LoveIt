---
weight: 410
title: "bilibili"
description: "通过 BV 号和可选分 P 参数嵌入响应式的哔哩哔哩视频播放器。"
---

{{< version 0.2.0 changed >}}

`bilibili` shortcode 嵌入响应式的哔哩哔哩视频播放器。

单 P 视频只需提供 BV `id`，例如：

```code
https://www.bilibili.com/video/BV1Sx411T7QQ
```

一个 `bilibili` 示例：

```markdown
{{</* bilibili BV1Sx411T7QQ */>}}
或者
{{</* bilibili id=BV1Sx411T7QQ */>}}
```

呈现的输出效果如下：

{{< bilibili id=BV1Sx411T7QQ >}}

多 P 视频还需提供分 P 号 `p`（默认为 `1`），例如：

```code
https://www.bilibili.com/video/BV1TJ411C7An?p=3
```

一个带有 `p` 参数的 `bilibili` 示例：

```markdown
{{</* bilibili BV1TJ411C7An 3 */>}}
或者
{{</* bilibili id=BV1TJ411C7An p=3 */>}}
```

呈现的输出效果如下：

{{< bilibili id=BV1TJ411C7An p=3 >}}

{{< version 0.4.5 changed >}} 默认不会自动播放，需读者手动点击。
如需自动播放，可将 `autoplay` 设为 `true`（默认为 `false`），但浏览器可能会静音或阻止：

```markdown
{{</* bilibili BV1TJ411C7An 3 true */>}}
或者
{{</* bilibili id=BV1TJ411C7An p=3 autoplay=true */>}}
```
