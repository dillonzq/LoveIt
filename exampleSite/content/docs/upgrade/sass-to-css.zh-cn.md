---
weight: 603
title: "从 Sass 迁移到 CSS"
description: "将已弃用的 Sass 自定义样式 (_override.scss 和 _custom.scss) 迁移到 assets/css/custom.css."
---

{{< version 1.0.0 >}}

从 LoveIt 1.0.0 起, 主题的样式是 CSS. 网站的 `assets/css/_override.scss`, `assets/css/_custom.scss` 以及复制到网站的 `assets/css/_variables.scss` 仍然有效, 但需要 Dart Sass, 并将在 1.1.0 失效.

**快捷方法.** 主题已经把这些文件编译成了 CSS:

1. 使用 LoveIt 1.0.X 和 Dart Sass 运行 `hugo -e production` 构建网站.
2. 把 `public/css/style.sass.min.css` 的内容复制到 `assets/css/custom.css`, 放在该文件已有的内容之前. 设置了 `params.fingerprint` 时, 文件名中还有一段哈希. 它包含你的 Sass 变量所改变的 CSS 变量 (包括派生的颜色), 然后是你的样式.
3. 把所有 `@import` 规则移到 `custom.css` 的开头, 因为浏览器会忽略其他规则之后的 `@import`. 把 `url()` 相对路径所指的文件从 `static/` 移到 `assets/`, 例如从 `static/images/` 移到 `assets/images/`.
4. 删除 `_override.scss`, `_custom.scss` 和 `_variables.scss`. 如果 [`style` shortcode](/docs/shortcodes/style-script-raw/#style) 中没有 Sass 语法, 也可以卸载 Dart Sass.

**手动迁移.** 把 `_custom.scss` 中的样式改写成 CSS, 它同样支持嵌套规则. 把主题的 mixin 换成它们设置的属性, 不需要写浏览器前缀. 把 Sass 变量换成同名的 CSS 变量:
`$single-link-color` 对应 `:root` 上的 `--single-link-color`, `$single-link-color-dark` 对应 `[theme=dark]` 上的同一个变量. 以下变量有所不同:

| Sass 变量 | CSS 变量 |
|:----------|:---------|
| `$global-background-color` | 如果 admonition 的标题不易阅读, 还要为两种主题设置 `--admonition-<类型>-title-color` |
| `$code-background-color` | 还要设置 `--code-header-background-color`, `--code-header-open-background-color`, `--code-hl-background-color`, `--toc-title-background-color`, `--toc-title-open-background-color`, `--search-active-background-color` 和 `--gist-meta-background-color` |
| `$table-thead-color` | 还要设置 `--table-border-color` |
| `$blockquote-color` | 还要设置 `--blockquote-background-color` |
| `$selection-color-dark` | 还要在 `[theme=dark]` 上设置 `--footnote-target-background-color` |
| `$scrollbar-color-dark`, `$scrollbar-hover-color-dark` | `:root:has(> body[theme=dark])` 上的 `--scrollbar-color` 和 `--scrollbar-hover-color` |
| `$code-highlight-color-map` | `--code-highlight-*`, 例如所有关键字共用 `--code-highlight-k` |
| `$admonition-color-list` | `--admonition-<类型>-color`, `--admonition-<类型>-background-color`, `--admonition-<类型>-title-background-color` 和 `--admonition-<类型>-title-color`, 最后一个还要在 `[theme=dark]` 上设置 |
| 使用 Waline 时的背景, 文字, 链接和边框颜色 | 还要在 `#waline` 和 `[theme=dark] #waline` 上设置 `--waline-*` 变量 |
| `$pagination-link-color` | 无, 它原本就不起作用 |

对应的 `-dark` 变量也是如此, 在 `[theme=dark]` 上设置. 复制到网站中的其他主题 `.scss` 文件不再有效, 构建时会发出警告.
