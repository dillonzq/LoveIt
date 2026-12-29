---
weight: 501
title: "样式"
description: "在 assets/css/custom.css 中自定义主题颜色, 字体, 首页头像尺寸和页面宽度."
---

{{< version 1.0.0 changed >}}

把你的样式写在 **你的项目根目录** 的 `assets/css/custom.css` 中. 它们位于主题样式之后, 除了 Hugo 不需要其他工具.

主题的颜色, 字体和部分尺寸都是 CSS 变量, 完整列表见主题的 `assets/css/_core/_variables.css`. 只需设置要修改的变量, 深色主题的颜色写在 `[theme=dark]` 中:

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

{{< version 0.4.5 >}} 这些变量会随主题切换, 所以在你自己的样式中使用它们时, 不需要再为深色主题单独写规则:

```css
.my-note {
  color: var(--global-font-secondary-color);
  border: 1px solid var(--global-border-color);
}
```

固定的颜色会同时用于两种主题. 如果深色主题需要另一种颜色, 请添加 `[theme=dark]` 规则:

```css
.my-note {
  border-inline-start: 4px solid #c62f6c;

  [theme=dark] & {
    border-inline-start-color: #ff7aa8;
  }
}
```

* 请检查你设置的颜色的对比度. `--code-header-background-color` 这样的派生颜色不会跟随 `--code-background-color` 改变, 需要一起设置.
* 在禁用 JavaScript 的 `auto` 模式下, 页面会跟随系统, 但 `[theme=dark]` 规则不会生效. 如果要覆盖这种情况, 请在 `@media screen and (prefers-color-scheme: dark) { body:not([theme]) { ... } }` 中重复这些变量.
* Hugo 会展开嵌套规则并添加浏览器前缀, 所以旧浏览器也能识别你的样式.
* 对于 `assets/` 中的图片和字体, `url()` 使用相对于该文件的路径, 例如 `url("../images/background.png")`; 对于 `static/` 中的, 使用从域名根目录开始的路径, 例如 `url("/images/background.png")`; 如果网站位于 `/blog/`, 则是 `url("/blog/images/background.png")`.
* 如果要替换主题的某一部分样式, 请把对应的 `.css` 文件复制到网站的相同路径.

{{< admonition warning "已弃用: _override.scss 和 _custom.scss" >}}
{{< version 1.0.0 deprecated >}} `assets/css/_override.scss` 和 `assets/css/_custom.scss` 仍然有效, 但需要 [Dart Sass](https://gohugo.io/functions/css/sass/#dart-sass) 并会产生警告, 1.1.0 将移除它们.
参见 [从 Sass 迁移到 CSS](/docs/upgrade/sass-to-css/).
{{< /admonition >}}

## 首页头像和文章宽度 {#avatar-and-width}

把头像放在网站的 `assets/avatar.jpg`，并在 `hugo.toml` 中设置以下选项。`gravatarEmail` 优先于本地头像，请留空。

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

把 `border-radius` 改为 `0` 可显示方形头像，改为 `50%` 则显示圆形头像。
{{< version 1.0.0 >}} `--page-width` 和 `--page-max-width` 设置页面的宽度。上面的例子只改变文章和其他单页的宽度，要改变所有页面，请在 `:root` 上设置。落地页有自己的宽度，请在 `.page.landing` 上设置。
`--page-width` 只用于宽度超过 960px 的屏幕，页面旁边需要给目录留出位置。更窄的屏幕仍使用主题的响应式宽度。
