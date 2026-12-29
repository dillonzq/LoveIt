---
weight: 401
title: "用法与内置 Shortcode"
description: "使用 Hugo 内置 shortcode (figure, gist, highlight, 媒体嵌入, ref) 以及在标题中使用 shortcode."
lightbox: true
---

**Hugo** 提供了多个内置的 Shortcodes, 以方便作者保持 Markdown 内容的整洁.

Hugo 使用 Markdown 为其简单的内容格式. 但是, Markdown 在很多方面都无法很好地支持. 你可以使用纯 HTML 来扩展可能性.

但这恰好是一个坏主意. 大家使用 Markdown, 正是因为它即使不经过渲染也可以轻松阅读. 应该尽可能避免使用 HTML 以保持内容简洁.

为了避免这种限制, Hugo 创建了 [shortcodes](https://gohugo.io/content-management/shortcodes/).
shortcode 是一个简单代码段, 可以生成合理的 HTML 代码, 并且符合 Markdown 的设计哲学.

Hugo 附带了一组预定义的 shortcodes, 它们实现了一些非常常见的用法.
提供这些 shortcodes 是为了方便保持你的 Markdown 内容简洁.

## 标题中的 Shortcode {#headings}

在标题中请用 `{{%/* */%}}` 书写 shortcode, 它需要设置 `markup.goldmark.renderer.unsafe = true`:

```markdown
## 关于 {{%/* link "https://gohugo.io/" "Hugo" */%}}
```

如果使用 `{{</* */>}}`, 目录中不会显示这个 shortcode, 而且 Hugo 自动生成的 ID 会在编辑页面后改变, 请自行设置, 例如 `{#about-hugo}`.

## figure {#figure}

[`figure` 的文档](https://gohugo.io/shortcodes/figure/)

一个 `figure` 示例:

```markdown
{{</* figure
    src="/images/zion-national-park.jpg"
    alt="A photograph of Zion National Park"
    link="https://www.nps.gov/zion/index.htm"
    caption="Zion National Park"
    class="ma0 w-75"
*/>}}
```

呈现的输出效果如下:

{{< figure
    src="/images/zion-national-park.jpg"
    alt="A photograph of Zion National Park"
    link="https://www.nps.gov/zion/index.htm"
    caption="Zion National Park"
    class="ma0 w-75"
>}}

输出的 HTML 看起来像这样:

```html
<figure class="ma0 w-75">
    <a href="https://www.nps.gov/zion/index.htm">
        <img src="/images/zion-national-park.jpg" alt="A photograph of Zion National Park">
    </a>
    <figcaption>
        <p>Zion National Park</p>
    </figcaption>
</figure>
```

## gist {#gist}

{{< admonition note >}}
Hugo 在 0.143.0 废弃了自带的 `gist` shortcode, 并在 0.156.0 将其移除. 主题自带了这个 shortcode (`layouts/_shortcodes/gist.html`), 因此它在所有支持的 Hugo 版本上都可以使用. 它只接受位置参数: GitHub 用户名, gist ID 和可选的文件名, 依次排列. 不支持命名参数.
{{< /admonition >}}

一个 `gist` 示例:

```markdown
{{</* gist spf13 7896402 */>}}
```

呈现的输出效果如下:

{{< gist spf13 7896402 >}}

输出的 HTML 看起来像这样:

```html
<script src="https://gist.github.com/spf13/7896402.js"></script>
```

## highlight {#highlight}

[`highlight` 的文档](https://gohugo.io/shortcodes/highlight/)

{{< admonition note >}}
主题重写了这个 shortcode (`layouts/_shortcodes/highlight.html`). 它只接受位置参数: 语言, 以及可选的作为第二个参数的一个选项字符串, 例如 `"lineNos=true,lineNoStart=5"`. {{< version 0.4.2 >}} 也接受主题的 `wrap` 选项和 {{< version 1.0.0 >}} `title` 选项, 见 [代码块](/docs/content/code-blocks/). 不支持命名参数, 并且使用的是主题自己的代码块渲染而不是 Hugo 的.
{{< /admonition >}}

一个 `highlight` 示例:

```markdown
{{</* highlight go */>}}
package main

import "fmt"

func main() {
    fmt.Println("Hello, 世界")
}
{{</* /highlight */>}}
```

呈现的输出效果如下:

{{< highlight go >}}
package main

import "fmt"

func main() {
    fmt.Println("Hello, 世界")
}
{{< /highlight >}}

## instagram {#instagram}

[`instagram` 的文档](https://gohugo.io/shortcodes/instagram/)

一个 `instagram` 示例:

```markdown
{{</* instagram CxOWiQNP2MO */>}}
```

呈现的输出效果如下:

{{< instagram CxOWiQNP2MO >}}

## param {#param}

[`param` 的文档](https://gohugo.io/shortcodes/param/)

一个 `param` 示例:

```markdown
{{</* param author */>}}
```

呈现的输出效果如下:

{{< param author >}}

## x {#x}

[`x` 的文档](https://gohugo.io/shortcodes/x/)

一个 `x` 示例:

```markdown
{{</* x user=GoHugoIO id=917359331535966209 */>}}
```

呈现的输出效果如下:

{{< x user=GoHugoIO id=917359331535966209 >}}

## vimeo {#vimeo}

[`vimeo` 的文档](https://gohugo.io/shortcodes/vimeo/)

一个 `vimeo` 示例:

```markdown
{{</* vimeo 146022717 */>}}
```

呈现的输出效果如下:

{{< vimeo 146022717 >}}

## youtube {#youtube}

[`youtube` 的文档](https://gohugo.io/shortcodes/youtube/)

一个 `youtube` 示例:

```markdown
{{</* youtube w7Ft2ymGmfc */>}}
```

呈现的输出效果如下:

{{< youtube w7Ft2ymGmfc >}}

## ref {#ref}

[`ref` 的文档](https://gohugo.io/shortcodes/ref/)

## relref {#relref}

[`relref` 的文档](https://gohugo.io/shortcodes/relref/)
