---
weight: 312
title: "Mathematical Formulas"
description: "Render inline and block math formulas with KaTeX, mhchem chemistry notation, Copy-tex, or server-side rendering."
math:
  enable: true
---

{{< version 0.2.11 changed >}}

LoveIt renders math formulas with [$\KaTeX$](https://katex.org/ "KaTeX").

Set `enable = true` under `[params.page.math]` in [site configuration](/docs/configuration/reference/) to enable math on all pages. To enable it on one page only, set this in its front matter:

```yaml
math:
  enable: true
```

Set `math: false` to turn it off on a page. **$\KaTeX$** renders formulas between **configured delimiters**.

{{< admonition tip >}}
See [TeX functions supported by KaTeX](https://katex.org/docs/supported.html).
{{< /admonition >}}

{{< admonition >}}
Hugo processes Markdown characters (`_`, `*`, `>>`) and backslash escapes (`\(`, `\)`, `\[`, `\]`, `\\`) before KaTeX runs. Escape them in client-side formulas:

* `_` -> `\_`
* `*` -> `\*`
* `>>` -> `\>>`
* `\(` -> `\\(`
* `\)` -> `\\)`
* `\[` -> `\\[`
* `\]` -> `\\]`
* `\\` -> `\\\\`
{{< /admonition >}}

Use the [`raw` shortcode](/docs/shortcodes/style-script-raw/#raw) to skip Markdown escaping:

Example `raw` input:

```markdown
Inline Formula: {{</* raw */>}}\(\mathbf{E}=\sum_{i} \mathbf{E}_{i}=\mathbf{E}_{1}+\mathbf{E}_{2}+\mathbf{E}_{3}+\cdots\){{</* /raw */>}}

Block Formula:

{{</* raw */>}}
\[ a=b+c \\ d+e=f \]
{{</* /raw */>}}
```

The rendered output looks like this:

Inline Formula: {{< raw >}}\(\mathbf{E}=\sum_{i} \mathbf{E}_{i}=\mathbf{E}_{1}+\mathbf{E}_{2}+\mathbf{E}_{3}+\cdots\){{< /raw >}}

Block Formula:

{{< raw >}}
\[ a=b+c \\ d+e=f \]
{{< /raw >}}

## Inline Formula {#inline}

The default inline delimiters are:

* `$ ... $`
* `\( ... \)` (escaped: `\\( ... \\)`)

For example:

```markdown
$c = \pm\sqrt{a^2 + b^2}$ and \\(f(x)=\int_{-\infty}^{\infty} \hat{f}(\xi) e^{2 \pi i \xi x} d \xi\\)
```

The rendered output looks like this:

$c = \pm\sqrt{a^2 + b^2}$ and \\(f(x)=\int_{-\infty}^{\infty} \hat{f}(\xi) e^{2 \pi i \xi x} d \xi\\)

## Block Formula {#block}

The default block delimiters are:

* `$$ ... $$`
* `\[ ... \]` (escaped: `\\[ ... \\]`)
* `\begin{equation} ... \end{equation}` (unnumbered: `\begin{equation*} ... \end{equation*}`)
* `\begin{align} ... \end{align}` (unnumbered: `\begin{align*} ... \end{align*}`)
* `\begin{alignat} ... \end{alignat}` (unnumbered: `\begin{alignat*} ... \end{alignat*}`)
* `\begin{gather} ... \end{gather}` (unnumbered: `\begin{gather*} ... \end{gather*}`)
* `\begin{CD} ... \end{CD}`

For example:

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

The rendered output looks like this:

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
Add custom inline or block delimiters in [site configuration](/docs/configuration/reference/).
{{< /admonition >}}

## Copy-tex {#copy-tex}

**[Copy-tex](https://github.com/Khan/KaTeX/tree/master/contrib/copy-tex)** copies $\LaTeX$ source to the clipboard when readers copy rendered **$\KaTeX$** formulas.

Enabled by default with math. Set `copyTex = false` under `[params.page.math]` in [site configuration](/docs/configuration/reference/) to disable it.

Copy any formula above to test it.

## mhchem {#mhchem}

**[mhchem](https://github.com/Khan/KaTeX/tree/master/contrib/mhchem)** adds chemical equation support to **$\KaTeX$**.

Enabled by default with math. Set `mhchem = false` under `[params.page.math]` in [site configuration](/docs/configuration/reference/) to disable it.

```markdown
$$ \ce{CO2 + C -> 2 CO} $$

$$ \ce{Hg^2+ ->[I-] HgI2 ->[I-] [Hg^{II}I4]^2-} $$
```

Output:

$$ \ce{CO2 + C -> 2 CO} $$

$$ \ce{Hg^2+ ->[I-] HgI2 ->[I-] [Hg^{II}I4]^2-} $$

## Server-side Rendering {#server-side}

{{< version 0.4.0 >}}

LoveIt includes a [passthrough render hook](https://gohugo.io/render-hooks/passthrough/) using Hugo's [`transform.ToMath`](https://gohugo.io/functions/transform/tomath/) to render formulas into HTML at build time.
These formulas need no extra escapes and no JavaScript: when `[params.page.math]` is off, pages load only the $\KaTeX$ stylesheet.

Because Hugo ignores `markup` settings in themes, enable Goldmark passthrough in your [site configuration](/docs/configuration/reference/):

```toml
[markup.goldmark.extensions.passthrough]
  enable = true
  [markup.goldmark.extensions.passthrough.delimiters]
    block = [["\\[", "\\]"], ["$$", "$$"]]
    inline = [["\\(", "\\)"]]
```

{{< admonition note >}}
Formulas inside these delimiters render at build time regardless of `[params.page.math]`. Invalid formulas fail the build and report their location.
{{< /admonition >}}
