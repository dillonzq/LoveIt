---
weight: 312
title: "数学公式"
description: "使用 KaTeX、mhchem 化学公式、Copy-tex 或服务端渲染编写行内与块级数学公式。"
math:
  enable: true
---

{{< version 0.2.11 changed >}}

主题基于 [$\KaTeX$](https://katex.org/ "KaTeX") 渲染数学公式。

在[网站配置](/docs/configuration/reference/)的 `[params.page.math]` 中设 `enable = true`，对所有页面启用。只在某个页面启用时，在它的前置参数中设置：

```yaml
math:
  enable: true
```

设 `math: false` 可在某个页面关闭。**$\KaTeX$** 按**定界符**自动渲染公式。

{{< admonition tip >}}
可用函数见 [KaTeX 支持的 TeX 函数](https://katex.org/docs/supported.html)。
{{< /admonition >}}

{{< admonition >}}
Hugo 在 KaTeX 之前会先解析 Markdown 语法（`_`、`*`、`>>`）和反斜杠转义（`\(`、`\)`、`\[`、`\]`、`\\`）。客户端渲染时须额外转义：

* `_` -> `\_`
* `*` -> `\*`
* `>>` -> `\>>`
* `\(` -> `\\(`
* `\)` -> `\\)`
* `\[` -> `\\[`
* `\]` -> `\\]`
* `\\` -> `\\\\`
{{< /admonition >}}

使用 [`raw` shortcode](/docs/shortcodes/style-script-raw/#raw) 可跳过 Markdown 转义：

`raw` 示例：

```markdown
行内公式：{{</* raw */>}}\(\mathbf{E}=\sum_{i} \mathbf{E}_{i}=\mathbf{E}_{1}+\mathbf{E}_{2}+\mathbf{E}_{3}+\cdots\){{</* /raw */>}}

公式块：

{{</* raw */>}}
\[ a=b+c \\ d+e=f \]
{{</* /raw */>}}
```

呈现的输出效果如下：

行内公式：{{< raw >}}\(\mathbf{E}=\sum_{i} \mathbf{E}_{i}=\mathbf{E}_{1}+\mathbf{E}_{2}+\mathbf{E}_{3}+\cdots\){{< /raw >}}

公式块：

{{< raw >}}
\[ a=b+c \\ d+e=f \]
{{< /raw >}}

## 行内公式 {#inline}

默认的行内公式分割符有：

* `$ ... $`
* `\( ... \)`（转义的：`\\( ... \\)`）

例如：

```markdown
$c = \pm\sqrt{a^2 + b^2}$ 和 \\(f(x)=\int_{-\infty}^{\infty} \hat{f}(\xi)e^{2 \pi i \xi x} d \xi\\)
```

效果：

$c = \pm\sqrt{a^2 + b^2}$ 和 \\(f(x)=\int_{-\infty}^{\infty} \hat{f}(\xi)e^{2 \pi i \xi x} d \xi\\)

## 公式块 {#block}

默认的公式块分割符有：

* `$$ ... $$`
* `\[ ... \]`（转义的：`\\[ ... \\]`）
* `\begin{equation} ... \end{equation}`（不编号的：`\begin{equation*} ... \end{equation*}`）
* `\begin{align} ... \end{align}`（不编号的：`\begin{align*} ... \end{align*}`）
* `\begin{alignat} ... \end{alignat}`（不编号的：`\begin{alignat*} ... \end{alignat*}`）
* `\begin{gather} ... \end{gather}`（不编号的：`\begin{gather*} ... \end{gather*}`）
* `\begin{CD} ... \end{CD}`

例如：

```markdown
$$ c = \pm\sqrt{a^2 + b^2} $$

\\[ f(x)=\int_{-\infty}^{\infty} \hat{f}(\xi) e^{2 \pi i \xi x} d \xi \\]

\begin{equation*}
  \rho \frac{\mathrm{D} \mathbf{v}}{\mathrm{D} t}=\nabla \cdot \mathbb{P}+\rho \mathbf{f}
\end{equation*}

\begin{equation}
  \mathbf{E}=\sum_{i} \mathbf{E}\_{i}=\mathbf{E}\_{1}+\mathbf{E}\_{2}+\mathbf{E}_{3}+\cdots
\end{equation}

\begin{align}
  a&=b+c \\\\
  d+e&=f
\end{align}

\begin{alignat}{2}
   10&x+&3&y = 2 \\\\
   3&x+&13&y = 4
\end{alignat}

\begin{gather}
   a=b \\\\
   e=b+c
\end{gather}

\begin{CD}
   A @>a\>> B \\\\
@VbVV @AAcA \\\\
   C @= D
\end{CD}
```

呈现的输出效果如下：

$$ c = \pm\sqrt{a^2 + b^2} $$

\\[ f(x)=\int_{-\infty}^{\infty} \hat{f}(\xi) e^{2 \pi i \xi x} d \xi \\]

\begin{equation*}
  \rho \frac{\mathrm{D} \mathbf{v}}{\mathrm{D} t}=\nabla \cdot \mathbb{P}+\rho \mathbf{f}
\end{equation*}

\begin{equation}
  \mathbf{E}=\sum_{i} \mathbf{E}\_{i}=\mathbf{E}\_{1}+\mathbf{E}\_{2}+\mathbf{E}_{3}+\cdots
\end{equation}

\begin{align}
  a&=b+c \\\\
  d+e&=f
\end{align}

\begin{alignat}{2}
   10&x+&3&y = 2 \\\\
   3&x+&13&y = 4
\end{alignat}

\begin{gather}
   a=b \\\\
   e=b+c
\end{gather}

\begin{CD}
   A @>a\>> B \\\\
@VbVV @AAcA \\\\
   C @= D
\end{CD}

{{< admonition tip >}}
可在[网站配置](/docs/configuration/reference/)中自定义更多行内和块级定界符。
{{< /admonition >}}

## Copy-tex {#copy-tex}

**[Copy-tex](https://github.com/Khan/KaTeX/tree/master/contrib/copy-tex)** 让你在复制 **$\KaTeX$** 渲染的公式时，直接复制 $\LaTeX$ 源码。

启用数学公式后默认开启；在[网站配置](/docs/configuration/reference/)的 `[params.page.math]` 中设 `copyTex = false` 可关闭。

复制上方任意公式即可测试。

## mhchem {#mhchem}

**[mhchem](https://github.com/Khan/KaTeX/tree/master/contrib/mhchem)** 为 **$\KaTeX$** 提供化学方程式支持。

启用数学公式后默认开启；在[网站配置](/docs/configuration/reference/)的 `[params.page.math]` 中设 `mhchem = false` 可关闭。

```markdown
$$ \ce{CO2 + C -> 2 CO} $$

$$ \ce{Hg^2+ ->[I-] HgI2 ->[I-] [Hg^{II}I4]^2-} $$
```

效果：

$$ \ce{CO2 + C -> 2 CO} $$

$$ \ce{Hg^2+ ->[I-] HgI2 ->[I-] [Hg^{II}I4]^2-} $$

## 服务端渲染 {#server-side}

{{< version 0.4.0 >}}

主题提供[直通渲染钩子](https://gohugo.io/render-hooks/passthrough/)，在构建时通过 Hugo 的 [`transform.ToMath`](https://gohugo.io/functions/transform/tomath/) 将公式转为 HTML。
无需额外转义，也无需 JavaScript：未开启 `[params.page.math]` 时仅加载 $\KaTeX$ 样式表。

Hugo 不读取主题中的 `markup` 配置，须在[网站配置](/docs/configuration/reference/)中手动启用 Goldmark 的 passthrough 扩展：

```toml
[markup.goldmark.extensions.passthrough]
  enable = true
  [markup.goldmark.extensions.passthrough.delimiters]
    block = [["\\[", "\\]"], ["$$", "$$"]]
    inline = [["\\(", "\\)"]]
```

{{< admonition note >}}
无论是否启用 `[params.page.math]`，上述定界符内的公式都会在服务端渲染。公式有误时构建会失败并提示位置。
{{< /admonition >}}
