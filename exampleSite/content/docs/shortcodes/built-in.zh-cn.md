---
weight: 401
title: "用法与内置 Shortcode"
description: "使用 Hugo 内置 shortcode（details、figure、highlight、qr、媒体嵌入、ref）以及在标题中使用 shortcode。"
lightbox: true
---

Hugo 的 [shortcode](https://gohugo.io/content-management/shortcodes/) 用于在 Markdown 中以简洁语法生成 HTML。Hugo 内置了多个常用 shortcode，用于图片、代码块、媒体嵌入和页面引用。

## 标题中的 Shortcode {#headings}

在标题中使用 shortcode 时，请用 `{{%/* */%}}` 语法（需设置 `markup.goldmark.renderer.unsafe = true`）：

```markdown
## 关于 {{%/* link "https://gohugo.io/" "Hugo" */%}}
```

若使用 `{{</* */>}}`，目录不会显示该 shortcode，且 Hugo 自动生成的标题 ID 会在编辑后变化；请手动指定 ID，例如 `{#about-hugo}`。

## details {#details}

[`details` 的文档](https://gohugo.io/shortcodes/details/)

`details` shortcode 把 Markdown 内容折叠在标题下。主题为它提供了与其他折叠块一致的样式，打印时会自动展开。如需带图标和颜色的折叠块，请使用 [`admonition`](/docs/shortcodes/admonition/)。

常用参数如下，都只能按名称传入：

* **summary** *[可选]*

    折叠块的标题，支持 Markdown。默认值在所有语言中都是 `Details`，建议自行填写。

* **open** *[可选]*

    是否默认展开，默认值为 `false`。

* **name** *[可选]*

    名称相同的折叠块为一组，同一时间只能展开其中一个。

一个 `details` 示例：

```markdown
{{</* details summary="需要安装 Dart Sass 吗？" name="faq" open=true */>}}
只有仍在使用已弃用的 Sass 样式时才需要，见[安装](/docs/getting-started/installation/)。
{{</* /details */>}}

{{</* details summary="可以用 LoveIt 写文档吗？" name="faq" */>}}
可以，见[文档布局](/docs/content/documentation/)。
{{</* /details */>}}
```

呈现的输出效果如下：

{{< details summary="需要安装 Dart Sass 吗？" name="faq" open=true >}}
只有仍在使用已弃用的 Sass 样式时才需要，见[安装](/docs/getting-started/installation/)。
{{< /details >}}

{{< details summary="可以用 LoveIt 写文档吗？" name="faq" >}}
可以，见[文档布局](/docs/content/documentation/)。
{{< /details >}}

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
{{</* param gitRepo */>}}
```

呈现的输出效果如下：

{{< param gitRepo >}}

## qr {#qr}

[`qr` 的文档](https://gohugo.io/shortcodes/qr/)

`qr` shortcode 在构建网站时将链接等文本转换为二维码图片，不需要脚本或在线服务。

常用参数如下，都只能按名称传入：

* **text** *[必需]*

    要编码的文本，也可以写在开始和结束标签之间。

* **alt** *[可选]*

    图片的替代文字，不填写时图片没有 `alt` 属性，建议写明二维码指向哪里。

* **scale** *[可选]*

    二维码中每个小方格的边长，单位为像素。须为不小于 `2` 的整数，默认值为 `4`。

* **level** *[可选]*

    纠错级别，可选 `low`、`medium`、`quartile` 或 `high`，默认值为 `medium`。级别越高，二维码越耐污损，但可能需要更多小方格。

* **fgColor**、**bgColor** *[可选]*

    前景色和背景色，例如 `#000080`。需要 Hugo 0.170.1 或更高版本，旧版本会忽略这两个参数。

一个 `qr` 示例，不写结束标签时须以 `/>}}` 结尾：

```markdown
{{</* qr text="https://hugoloveit.com" alt="LoveIt 网站的二维码" /*/>}}
```

呈现的输出效果如下：

{{< qr text="https://hugoloveit.com" alt="LoveIt 网站的二维码" />}}

## x {#x}

[`x` 的文档](https://gohugo.io/shortcodes/x/)

一个 `x` 示例：

```markdown
{{</* x user=GoHugoIO id=917359331535966209 */>}}
```

呈现的输出效果如下：

{{< x user=GoHugoIO id=917359331535966209 >}}

`x_simple` 的参数相同，它把帖子显示为普通引用，不加载 X 的脚本。

## vimeo {#vimeo}

[`vimeo` 的文档](https://gohugo.io/shortcodes/vimeo/)

一个 `vimeo` 示例：

```markdown
{{</* vimeo 146022717 */>}}
```

呈现的输出效果如下：

{{< vimeo 146022717 >}}

`vimeo_simple` 的用法相同，它只显示缩略图并链接到 Vimeo 上的视频，不加载播放器。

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

`ref` shortcode 与 [`relref`](#relref) 用法相同，但插入绝对 URL，用于需要完整地址的地方。

## relref {#relref}

[`relref` 的文档](https://gohugo.io/shortcodes/relref/)

`relref` shortcode 插入站内页面的相对 URL。通常写 `[ruby](/docs/shortcodes/ruby/)` 这样的 Markdown 链接就够了，主题会[自动补全子目录和语言](/docs/content/organization/)。如果希望目标页面不存在时构建失败，或要链接到其他语言的页面，请使用 `relref`。

一个 `relref` 示例。这里请用 `{{</* */>}}` 语法，若使用 `{{%/* */%}}`，主题可能把指向其他语言的链接改回当前语言。

```markdown
* [注音 shortcode]({{</* relref "/docs/shortcodes/ruby" */>}})
* [英文版的同一页]({{</* relref path="/docs/shortcodes/ruby" lang="en" */>}})
```

呈现的输出效果如下：

* [注音 shortcode]({{< relref "/docs/shortcodes/ruby" >}})
* [英文版的同一页]({{< relref path="/docs/shortcodes/ruby" lang="en" >}})
