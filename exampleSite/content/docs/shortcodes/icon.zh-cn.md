---
weight: 414
title: "icon"
description: "在文字中插入与周围字号和颜色一致的图标，支持 Lucide、Simple Icons 和其他图标库。"
---

{{< version 1.0.0 >}}

`icon` shortcode 在文字中插入行内图标，字号与颜色跟随上下文。

`icon` shortcode 支持以下命名参数：

* **name** *[必需]*（**第一个**位置参数）

    写作 `库名:图标名`，例如 `lucide:star`，也可附加自定义类名（如 `lucide:star my-icon`）。见[图标库](#other-libraries)。

    也可使用 [Font Awesome](https://fontawesome.com/search?ic=free) 类名，例如 `fas fa-star`。

    找不到对应图标时构建会发出警告。网站自行加载的其他图标字体（如 `bi bi-star`）也能使用，但构建时无法校验名称。

* **label** *[可选]*

    图标的含义，供屏幕阅读器和 Markdown 输出使用（仅支持命名参数）。周围的文字没有说明含义时才需要填写；省略时，两者都会跳过该图标。

一个 `icon` 示例：

```markdown
去露营啦！{{</* icon "lucide:tent" */>}} 很快就回来。

| 功能 | 是否支持 |
| ---- | -------- |
| 搜索 | {{</* icon name="lucide:check" label="是" */>}} |
```

呈现的输出效果如下：

去露营啦！{{< icon "lucide:tent" >}} 很快就回来。

| 功能 | 是否支持 |
| ---- | -------- |
| 搜索 | {{< icon name="lucide:check" label="是" >}} |

图标会内联为 SVG，不显示在目录中。使用 `fa-spin`、`fa-2x` 等 [Font Awesome 修饰类](https://docs.fontawesome.com/web/style/basics)的图标，只有设置 [`fontawesomeCSS: true`](/docs/content/markdown/#fontawesome) 后才会显示。

## 图标库 {#other-libraries}

主题自带两套图标库，无需添加文件：

* [Lucide](https://lucide.dev/icons/)，例如 `lucide:house`。主题自身的图标也来自这里。
* [Simple Icons](https://simpleicons.org/)，用于品牌图标，例如 `simple-icons:gitea`。

使用其他图标库时，将 SVG 文件放到网站的 `assets/icons/<库名>/` 中，例如 `assets/icons/bootstrap/house.svg` 对应图标 `bootstrap:house`。

如需替换主题的图标，放一个同名文件即可，例如 `assets/icons/lucide/search.svg`。所有用到该图标的地方都会改变。LinkedIn、CodePen、Malt 和 Plume 的图标在另一个目录，请用 `assets/svg/icons/linkedin.svg` 这样的文件替换。

所有设置图标的地方都支持这种写法，例如 `{{</* icon "lucide:house" */>}}`（必须加引号）和[菜单项](/docs/configuration/menus/#icons)。也可在 HTML 中写 `<i class="lucide:house"></i>`，但找不到图标时不会警告。

`hugo server` 运行时补上缺失的文件后，需要重启才会显示。

如需使用整套图标，可将其作为 [Hugo Module](https://gohugo.io/hugo-modules/use-modules/) 引入。以 [Bootstrap Icons](https://icons.getbootstrap.com/) 为例，在 `hugo.toml` 中添加：

```toml
[module]
  [[module.imports]]
    path = "github.com/twbs/icons"
    ignoreConfig = true
    [[module.imports.mounts]]
      source = "icons"
      target = "assets/icons/bootstrap"
      files = ["*.svg"]
```

然后按版本号获取某个[版本](https://github.com/twbs/icons/releases)：

```bash
hugo mod get github.com/twbs/icons@v1.13.1
```

自制的 SVG 需要有 `viewBox`，颜色用 `currentColor` 才能跟随文字。含渐变或 `<style>` 的文件会显示为图片，保留自身颜色，且不出现在 RSS 中。
