---
weight: 501
title: "样式"
description: "在 assets/css/custom.css 中自定义主题颜色、字体、首页头像尺寸和页面宽度。"
---

{{< version 1.0.0 changed >}}

在**项目根目录**的 `assets/css/custom.css` 中添加自定义样式。它在主题样式之后加载，只需要 Hugo，无需其他工具。

主题的颜色、字体和部分尺寸均为 CSS 变量，完整列表见主题的 `assets/css/_core/_variables.css`。只需覆盖需要修改的变量，深色主题颜色写在 `[theme=dark]` 中：

```css
@import url("https://fonts.googleapis.com/css2?family=Fira+Mono:wght@400;700&display=swap");

:root {
  --code-font-family: "Fira Mono", "Source Code Pro", Menlo, Consolas, Monaco, monospace;
  --single-link-color: #a3425b;
}

[theme=dark] {
  --single-link-color: #ff9fb5;
}
```

{{< version 0.4.5 >}} 这些变量会随主题自动切换。在自定义样式中使用它们时，无需为深色主题单独写规则：

```css
.my-note {
  color: var(--global-font-secondary-color);
  border: 1px solid var(--global-border-color);
}
```

{{< version 1.0.0 >}} `--content-line-height` 设置正文行高。`--radius-small`、`--radius-medium` 和 `--radius-large` 分别设置行内代码、卡片和代码块等区块、浮动面板的圆角，设为 `0` 即为直角。

固定颜色会同时作用于浅色和深色主题。如需为深色主题指定不同颜色，添加 `[theme=dark]` 规则：

```css
.my-note {
  border-inline-start: 4px solid #c62f6c;

  [theme=dark] & {
    border-inline-start-color: #ff7aa8;
  }
}
```

* 检查自定义颜色的对比度。`--code-header-background-color` 等派生颜色不会跟随 `--code-background-color` 变化，需要一并设置。
* 在禁用 JavaScript 的 `auto` 模式下，页面跟随系统主题，但 `[theme=dark]` 规则不生效。如需覆盖此情况，在 `@media screen and (prefers-color-scheme: dark) { body:not([theme]) { ... } }` 中重复这些变量。
* Hugo 会自动展开嵌套规则并添加浏览器前缀，兼容旧浏览器。
* `assets/` 中的图片和字体，`url()` 使用相对当前 CSS 文件的路径，例如 `url("../images/background.png")`。`static/` 中的资源使用域名根路径，例如 `url("/images/background.png")`；若网站部署在 `/blog/`，则写为 `url("/blog/images/background.png")`。
* 如需替换主题的部分样式，可将对应的 `.css` 文件复制到网站的相同路径。

{{< admonition warning "已弃用：_override.scss 和 _custom.scss" >}}
{{< version 1.0.0 deprecated >}} `assets/css/_override.scss` 和 `assets/css/_custom.scss` 仍可使用，但需要 [Dart Sass](https://gohugo.io/functions/css/sass/#dart-sass) 并会触发警告，1.1.0 将移除。
参见[从 Sass 迁移到 CSS](/docs/upgrade/from-0-4/#sass-to-css)。
{{< /admonition >}}

## 首页头像和文章宽度 {#avatar-and-width}

将头像放到网站的 `assets/avatar.jpg`，并在 `hugo.toml` 中设置以下选项。`gravatarEmail` 优先于本地头像，必须留空。

```toml
[params.home.profile]
  enable = true
  gravatarEmail = ""
  avatarURL = "avatar.jpg"
```

再把下面的样式写入**网站**的 `assets/css/custom.css`。
首页显示文章列表时，头像默认宽 `6rem`，关闭列表时为 `8rem`。下面的规则同时覆盖这两种布局。

```css
.home .home-profile .home-avatar img {
  width: 7rem;
  height: 7rem;
  object-fit: cover;
  border-radius: 1rem;
}

.page.single:not(.landing) {
  --page-width: 70%;
  --page-max-width: 1200px;
}
```

将 `border-radius` 设为 `0` 显示方形头像，设为 `50%` 显示圆形头像。
{{< version 1.0.0 >}} `--page-width` 和 `--page-max-width` 控制页面宽度。上例仅针对文章和其他单页；如需应用于所有页面，请在 `:root` 上设置。落地页有独立宽度，请在 `.page.landing` 上设置。
`--page-width` 仅在屏幕宽度超过 960px 时生效，因为页面旁需要给目录留出空间。更窄的屏幕沿用主题的响应式宽度。
