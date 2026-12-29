---
weight: 603
title: "从 Sass 迁移到 CSS"
description: "将已弃用的 Sass 自定义样式（_override.scss 和 _custom.scss）迁移到 assets/css/custom.css。"
---

{{< version 1.0.0 >}}

自 LoveIt 1.0.0 起，主题样式改为纯 CSS。网站中的 `assets/css/_override.scss`、`assets/css/_custom.scss` 及复制的 `assets/css/_variables.scss` 仍可使用，但依赖 Dart Sass，且会在 1.1.0 失效。

**快捷迁移。** 主题已将这些文件编译为 CSS：

1. 使用 LoveIt 1.0.X 和 Dart Sass 运行 `hugo -e production` 构建网站。
2. 将 `public/css/style.sass.min.css` 的内容复制到 `assets/css/custom.css` 开头（置于已有规则之前）。启用 `params.fingerprint` 时，文件名会带有哈希。文件内包含修改后的 CSS 变量、派生色及自定义样式。
3. 将所有 `@import` 规则移到 `custom.css` 顶部，因为浏览器会忽略其他规则之后的 `@import`。将相对 `url()` 引用的文件从 `static/` 移到 `assets/`，例如 `static/images/` 移至 `assets/images/`。页面也在使用的文件请复制，不要移动。
4. 删除 `_override.scss`、`_custom.scss` 和 `_variables.scss`。若 [`style` shortcode](/docs/shortcodes/style-script-raw/#style) 未使用 Sass 语法，可卸载 Dart Sass。

**手动迁移。** 将 `_custom.scss` 改写为 CSS（原生支持嵌套规则）。用对应的标准 CSS 属性替换主题 mixin，无需浏览器前缀。将 Sass 变量改为同名 CSS 变量：`$single-link-color` 对应 `:root` 上的 `--single-link-color`，`$single-link-color-dark` 对应 `[theme=dark]` 上的同名变量。`[theme=dark]` 依赖 JavaScript，如需兼顾禁用 JavaScript 的读者，见[样式](/docs/customization/styles/)。以下变量需额外处理：

| Sass 变量 | CSS 变量 |
|:----------|:---------|
| `$global-background-color` | 若提示框标题不易阅读，需同时为浅色和深色主题设置 `--admonition-<类型>-title-color` |
| `$code-background-color` | 需同时设置 `--code-header-background-color`、`--code-header-open-background-color`、`--code-hl-background-color`、`--toc-title-background-color`、`--toc-title-open-background-color`、`--search-active-background-color` 和 `--gist-meta-background-color` |
| `$table-thead-color` | 需同时设置 `--table-border-color` |
| `$blockquote-color` | 需同时设置 `--blockquote-background-color` |
| `$selection-color-dark` | 需同时在 `[theme=dark]` 上设置 `--footnote-target-background-color` |
| `$scrollbar-color-dark`、`$scrollbar-hover-color-dark` | 在 `:root:has(> body[theme=dark])` 上设置 `--scrollbar-color` 和 `--scrollbar-hover-color` |
| `$code-highlight-color-map` | `--code-highlight-*`，例如关键字使用 `--code-highlight-k` |
| `$admonition-color-list` | `--admonition-<类型>-color`、`--admonition-<类型>-background-color`、`--admonition-<类型>-title-background-color` 和 `--admonition-<类型>-title-color`（最后一个还需在 `[theme=dark]` 上设置） |
| 使用 Waline 时的背景、文字、链接和边框颜色 | 需同时在 `#waline` 和 `[theme=dark] #waline` 上设置 `--waline-*` 变量 |
| `$pagination-link-color` | 无，该变量原本不生效 |

对应的 `-dark` 变量同样在 `[theme=dark]` 上设置。复制到网站中的其他主题 `.scss` 文件不再生效，构建时会发出警告。
