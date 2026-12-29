---
weight: 401
title: "用法与内置 Shortcode"
description: "使用 Hugo 内置 shortcode（figure、gist、highlight、媒体嵌入、ref）以及在标题中使用 shortcode。"
lightbox: true
---

Hugo 的 [shortcode](https://gohugo.io/content-management/shortcodes/) 用于在 Markdown 中以简洁语法生成 HTML。Hugo 内置了多个常用 shortcode，用于图片、代码块、媒体嵌入和页面引用。

## 标题中的 Shortcode {#headings}

在标题中使用 shortcode 时，请用 `{{%/* */%}}` 语法（需设置 `markup.goldmark.renderer.unsafe = true`）：

```markdown
## 关于 {{%/* link "https://gohugo.io/" "Hugo" */%}}
```

若使用 `{{</* */>}}`，目录不会显示该 shortcode，且 Hugo 自动生成的标题 ID 会在编辑后变化；请手动指定 ID，例如 `{#about-hugo}`。

## figure {#figure}

[`figure` 的文档](https://gohugo.io/shortcodes/figure/)

一个 `figure` 示例：

```markdown
{{</* figure
    src="/images/zion-national-park.jpg"
    alt="A photograph of Zion National Park"
    link="https://www.nps.gov/zion/index.htm"
    caption="Zion National Park"
    class="ma0 w-75"
*/>}}
```

呈现的输出效果如下：

{{< figure
    src="/images/zion-national-park.jpg"
    alt="A photograph of Zion National Park"
    link="https://www.nps.gov/zion/index.htm"
    caption="Zion National Park"
    class="ma0 w-75"
>}}

输出的 HTML 看起来像这样：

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
Hugo 在 0.143.0 弃用了内置 `gist` shortcode，并在 0.156.0 将其移除。主题自带了 `layouts/_shortcodes/gist.html`，因此在所有支持的 Hugo 版本中均可正常使用。它仅接受位置参数，顺序为：GitHub 用户名、gist ID、可选文件名，不支持命名参数。
{{< /admonition >}}

一个 `gist` 示例：

```markdown
{{</* gist spf13 7896402 */>}}
```

呈现的输出效果如下：

{{< gist spf13 7896402 >}}

输出的 HTML 看起来像这样：

```html
<script src="https://gist.github.com/spf13/7896402.js"></script>
```

## highlight {#highlight}

[`highlight` 的文档](https://gohugo.io/shortcodes/highlight/)

{{< admonition note >}}
主题覆盖了 `highlight`（`layouts/_shortcodes/highlight.html`），改用主题自身的代码块渲染。它仅接受位置参数：语言，以及可选的第二个选项字符串（例如 `"lineNos=true,lineNoStart=5"`）。{{< version 0.4.2 >}} 同时支持主题的 `wrap` 选项和 {{< version 1.0.0 >}} `title` 选项，见[代码块](/docs/content/code-blocks/)。不支持命名参数。
{{< /admonition >}}

一个 `highlight` 示例：

```markdown
{{</* highlight go */>}}
package main

import "fmt"

func main() {
    fmt.Println("Hello, 世界")
}
{{</* /highlight */>}}
```

呈现的输出效果如下：

{{< highlight go >}}
package main

import "fmt"

func main() {
    fmt.Println("Hello, 世界")
}
{{< /highlight >}}

## instagram {#instagram}

[`instagram` 的文档](https://gohugo.io/shortcodes/instagram/)

一个 `instagram` 示例：

```markdown
{{</* instagram CxOWiQNP2MO */>}}
```

呈现的输出效果如下：

{{< instagram CxOWiQNP2MO >}}

## param {#param}

[`param` 的文档](https://gohugo.io/shortcodes/param/)

一个 `param` 示例：

```markdown
{{</* param author */>}}
```

呈现的输出效果如下：

{{< param author >}}

## x {#x}

[`x` 的文档](https://gohugo.io/shortcodes/x/)

一个 `x` 示例：

```markdown
{{</* x user=GoHugoIO id=917359331535966209 */>}}
```

呈现的输出效果如下：

{{< x user=GoHugoIO id=917359331535966209 >}}

## vimeo {#vimeo}

[`vimeo` 的文档](https://gohugo.io/shortcodes/vimeo/)

一个 `vimeo` 示例：

```markdown
{{</* vimeo 146022717 */>}}
```

呈现的输出效果如下：

{{< vimeo 146022717 >}}

## youtube {#youtube}

[`youtube` 的文档](https://gohugo.io/shortcodes/youtube/)

一个 `youtube` 示例：

```markdown
{{</* youtube w7Ft2ymGmfc */>}}
```

呈现的输出效果如下：

{{< youtube w7Ft2ymGmfc >}}

## ref {#ref}

[`ref` 的文档](https://gohugo.io/shortcodes/ref/)

## relref {#relref}

[`relref` 的文档](https://gohugo.io/shortcodes/relref/)
