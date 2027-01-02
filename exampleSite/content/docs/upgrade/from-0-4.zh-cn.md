---
weight: 602
title: "从 0.4.X 升级到 1.0.0"
description: "从 LoveIt 0.4.X 升级到 1.0.0 时的必做事项、已移除的 Markdown 语法、行为变化和新增功能。"
---

{{< version 1.0.0 >}}

从 **LoveIt 0.4.X** 升级到 **1.0.0** 时，请逐项检查以下内容。全部变更见[更新日志](https://github.com/dillonzq/LoveIt/blob/master/CHANGELOG.md)。

## 必须处理的事项 {#must-do}

* **先处理 0.4.5 的弃用警告。** 0.4.X 中弃用的配置项不再有效，1.0.0 也不会给出警告。请先用 0.4.5 构建网站，再按[弃用的配置](/docs/upgrade/deprecated-options/)修改。
* **将 Hugo 升级到 0.163.0 或更高版本**，构建服务也需升级。
* **替换主题自创的 Markdown 语法**，如 `:(fas fa-star):`。旧写法会原样显示为文字，而且没有警告，见[下文](#markdown-syntax)。
* **替换 Font Awesome 图标。** 主题不再内置 Font Awesome，`fas fa-star` 这类图标默认不再显示。请[换成新图标或自行加载](#fontawesome)。
* **检查 `image` shortcode 的 `title`。** 它现在是图片下方的标题，构建时没有警告。`figure` 的图片也有变化。见[下文](#image-title)。
* **检查覆盖的模板。** 将复制到网站 `layouts/` 中的主题模板逐一与新版对照更新。旧模板可能导致构建失败或页面异常，尤其是 `baseof.html`、`single.html`、`posts/single.html`、`section.html`、`summary.html`、`home.json` 和 `_partials/` 中的模板。
* **将自定义样式移到 `assets/css/custom.css`。** `_override.scss` 和 `_custom.scss` 可用到 1.1.0 之前，但需要 Dart Sass。复制到网站中的其他主题 `.scss` 文件不再生效。见[下文](#sass-to-css)。
* **将 `mapbox` 换成 [`map`](/docs/shortcodes/map/#mapbox)。** 旧 shortcode 和 `[params.page.mapbox]` 可用到 1.1.0 之前，地图样式会换成相近的。网站没有地图时，直接删除 `[params.page.mapbox]`。
* **替换社交链接图标的 `simpleicons` 选项。** 将 `simpleicons = "hugo"` 改为 `class = "simple-icons:hugo"`。旧选项可用到 1.1.0 之前。主题未内置、以前从 CDN 加载的图标不再显示，请将 SVG 文件放到 `assets/icons/simple-icons/`。
* **删除[旧的 Markdown 输出配置](#markdown-output)。** 网站配置中没有时可跳过。
* **使用 Algolia 时，上传新的 `index.json`。** 上传之前，搜索结果只会打开页面顶部。

## 替换已移除的 Markdown 语法 {#markdown-syntax}

LoveIt 不再为 Markdown 添加自创语法，以下写法现在会原样显示为文字。**构建时没有警告**，请先查找旧写法：

```bash
grep -rnsiIE '\]\^\(|:\( *[[:alnum:]_ -]+ *\):|\]/\[|\{\?.|code-link|^[^a-z]*(ruby|fraction|fontawesome)[^a-z]*[:=]' content archetypes config hugo.toml
```

路径按网站实际情况调整。结果中可能包含无需修改的代码。

### 字符注音 {#ruby}

将 `[漢字]^(かんじ)` 改为 [`ruby` shortcode](/docs/shortcodes/ruby/)：

```markdown
{{</* ruby "漢字" "かんじ" */>}}
```

文字不再加粗。如果标注的是翻译或缩写的全称，直接用括号即可，如“层叠样式表（CSS）”。

### 图标 {#icons}

将 `:(fas fa-star):` 改为 [`icon` shortcode](/docs/shortcodes/icon/)：

```markdown
{{</* icon "lucide:star" */>}}
```

图标较多时，可用支持正则表达式的编辑器批量替换：查找 `:\( *([\w -]*\w-[\w -]*?) *\):`，替换为 `{{</* icon "$1" */>}}`。代码中的匹配项需人工检查。替换后得到的仍是 Font Awesome 图标，还需按[下文](#fontawesome)换成新图标。

[标题中](/docs/shortcodes/built-in/#headings)还要手动设置 ID，因为自动生成的 ID 会改变。沿用原来的 ID，已有链接就不会失效。例如 `## :(fas fa-star): Title` 改为：

```markdown
## {{</* icon "lucide:star" */>}} Title {#fas-fa-star-title}
```

### 分数 {#fractions}

将 `[99]/[100]` 改为[数学公式](/docs/content/math/)，如 `$\frac{99}{100}$`；也可以改为 HTML，需要设置 `markup.goldmark.renderer.unsafe = true`：

```markdown
<sup>99</sup>/<sub>100</sub>
```

### 转义 {#escapes}

将 `{?X}` 改为 Markdown 自带的反斜杠，如 `{?:}joy:` 改为 `\:joy:`，`[link{?]}(#top)` 改为 `\[link](#top)`。在代码中直接写原字符即可。

如需展示 shortcode，请写 `{{</*/* name */*/>}}`，不再使用 `{?{}{< name >}}`。这类示例须移到 `admonition` 等会二次渲染正文的 shortcode 之外，否则其中的 shortcode 会被执行。

### typeit 代码中的链接 {#typeit}

[`typeit` shortcode](/docs/shortcodes/typeit/) 不再支持 `code-link`，代码中的链接会显示为 `[文本](链接)`。请删除该参数，把链接写在代码之外。

### 配置项 {#options}

从 `[params.page]` 和前置参数中删除 `ruby`、`fraction` 和 `fontawesome`，它们不再起作用。`fontawesomeCSS` 是[另一个配置项](#keep-fontawesome)。

## 替换 Font Awesome 图标 {#fontawesome}

主题不再内置 Font Awesome，`fas fa-star` 这类图标默认不再显示。遇到这类图标时，每次构建只警告一次。用以下命令查找，路径按网站实际情况调整：

```bash
grep -rnsIE "\bfa-[a-z0-9]" content archetypes assets layouts static config hugo.toml
```

自己的布局和脚本、`raw` shortcode，以及带 `style` 等属性的 `<i>` 标签中的图标不会触发警告，只能用命令查找。

### 换成新图标 {#new-icons}

先将 [`:(fas fa-star):`](#icons) 改为 shortcode，再用支持正则表达式的编辑器依次替换：

1. 删除 `\bfa-fw\b`，将 `\bfa-spin\b` 改为 `icon-spin`，并去掉 `fa-2x` 等其他修饰类。
2. 查找 `\b(?:fa[sr]?|fa-solid|fa-regular) +fa-([\w-]+)`，替换为 `lucide:$1`。
3. 查找 `\b(?:fab|fa-brands) +fa-([\w-]+)`，替换为 `simple-icons:$1`。

再次运行查找命令，手动修改剩下的图标，如 `fas icon-spin fa-gear`。然后构建网站，按“未知的图标”警告修改名称不同的图标。常用的对应关系如下，其余请在 [Lucide](https://lucide.dev/icons/) 和 [Simple Icons](https://simpleicons.org/) 中搜索：

| Font Awesome | 新名称 |
|:-------------|:-------|
| `birthday-cake` | `lucide:cake` |
| `campground` | `lucide:tent` |
| `circle-notch`、`spinner` | `lucide:loader-circle` |
| `clock-rotate-left` | `lucide:history` |
| `cogs`、`gears` | `lucide:settings-2` |
| `comment` | `lucide:message-circle` |
| `comments` | `lucide:messages-square` |
| `envelope` | `lucide:mail` |
| `exclamation-triangle`、`triangle-exclamation` | `lucide:triangle-alert` |
| `external-link-alt` | `lucide:external-link` |
| `file-alt`、`file-lines` | `lucide:file-text` |
| `fire` | `lucide:flame` |
| `gear` | `lucide:settings` |
| `info-circle`、`circle-info` | `lucide:info` |
| `laptop-code` | `lucide:laptop-minimal` |
| `location-dot`、`map-marker-alt` | `lucide:map-pin` |
| `magnifying-glass` | `lucide:search` |
| `mug-hot` | `lucide:coffee` |
| `paper-plane` | `lucide:send` |
| `pen-nib` | `lucide:pen-tool` |
| `pen-to-square` | `lucide:square-pen` |
| `pencil-alt` | `lucide:pencil` |
| `question-circle`、`circle-question` | `lucide:circle-question-mark` |
| `robot` | `lucide:bot` |
| `share-alt`、`share-nodes` | `lucide:share-2` |
| `sign-in-alt` | `lucide:log-in` |
| `sign-out-alt` | `lucide:log-out` |
| `sync`、`sync-alt`、`rotate` | `lucide:refresh-cw` |
| `tachometer-alt` | `lucide:gauge` |
| `th-large` | `lucide:layout-grid` |
| `thumbtack` | `lucide:pin` |
| `times`、`xmark` | `lucide:x` |
| `times-circle`、`circle-xmark` | `lucide:circle-x` |
| `tools`、`screwdriver-wrench` | `lucide:wrench` |
| `trash-alt`、`trash-can` | `lucide:trash-2` |
| `user-friends` | `lucide:users` |
| `volume-up` | `lucide:volume-2` |
| `bolt` | `lucide:zap` |
| `forward` | `lucide:fast-forward` |
| `power-off` | `lucide:power` |
| `picture-in-picture` | `lucide:picture-in-picture-2` |
| `creative-commons` | `simple-icons:creativecommons` |
| `facebook-f` | `simple-icons:facebook` |
| `git-alt` | `simple-icons:git` |
| `js` | `simple-icons:javascript` |
| `node-js` | `simple-icons:nodedotjs` |
| `stack-overflow` | `simple-icons:stackoverflow` |
| `telegram-plane` | `simple-icons:telegram` |
| `twitter`、`x-twitter` | `simple-icons:x` |
| `weibo` | `simple-icons:sinaweibo` |
| `weixin` | `simple-icons:wechat` |

`bolt`、`forward`、`power-off`、`picture-in-picture` 和 `football` 在 Lucide 中也有同名图标，但图案不同，不会触发警告。其中 `football` 是足球，没有对应的橄榄球图标。

两个图标库都没有的图标，如 LinkedIn，请[自行添加 SVG 文件](/docs/shortcodes/icon/#other-libraries)。

以下位置的图标只换名称不会显示：

* **带 `style` 等属性的 `<i>` 标签，或 `<span>` 等其他元素**：将属性移到外层元素，如 `<span style="color: red"><i class="lucide:star"></i></span>`。正文中也可使用 `icon` shortcode。
* **`raw` shortcode**：在其中改用 `icon` shortcode。
* **自己的布局**：改用 `{{ dict "Class" "lucide:star" | partial "plugin/icon.html" }}`。
* **自己的脚本**：直接插入 SVG。

### 继续使用 Font Awesome {#keep-fontawesome}

在 `hugo.toml` 中自行加载，并关闭警告。`ignoreLogs` 须写在所有 `[...]` 之前：

```toml
ignoreLogs = ["loveit-fontawesome"]

[params.page.library.css]
  fontawesome = "https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@7.3.1/css/all.min.css"
```

RSS 阅读器中不会显示这些图标。如果设置了 `Content-Security-Policy`，须在 `style-src` 和 `font-src` 中允许 `https://cdn.jsdelivr.net`。

`fontawesomeCSS = true` 同样从 CDN（默认为 jsDelivr）加载 Font Awesome，但已弃用，将在 1.1.0 移除。不使用 Font Awesome 时，请删除这一项，包括 0.4.X 的默认值 `"auto"`。

## 检查图片标题 {#image-title}

与 Hugo 的 `figure` 一致，[`image`](/docs/shortcodes/image/) shortcode 的 `title` 现在是图片下方的标题，不再是悬停提示；`class` 在没有 `caption` 时也生效。用以下命令查找这两个参数，以及分多行书写的 `image`，路径按网站实际情况调整：

```bash
grep -rnIE '\{\{[<%] *image(([^}]|[}][^}])*[}]?$|[[:space:]].*(title|class)=)' content
```

* `title` 用来描述图片时，改名为 `alt`，悬停时仍会显示；已有 `alt` 时，将两者合并。
* `title` 是补充说明时，移到 `caption`。
* `title` 与 `alt` 或 `caption` 重复时，直接删除。
* 图片写在一行文字中时，删除 `title` 和 `class`，否则图片会单独成块。

`alt` 现在与 `figure` 一致，是纯文本，请删除其中的 Markdown 标记和 HTML 标签，并将 `&amp;` 改为 `&`。

`![替代文本](image.png "说明")` 这类 Markdown 图片没有变化。

### `figure` shortcode {#figure}

主题现在提供自己的 [`figure`](/docs/shortcodes/built-in/#figure)，支持 Hugo 的全部参数。旧文章不用修改，但图片的行为与 `image` 一致：

* 没有 `link` 时，点击图片会打开原图，启用灯箱时在灯箱中打开。`linked=false` 可关闭。
* 页面包和 `assets` 中的图片会缩放并转换为 WebP，首次构建会变慢。
* 图片默认懒加载，除非添加 `loading="eager"`。
* 标题标签从 `<h4>` 改为 `<strong>`，说明文字外不再有 `<p>`，可能影响自定义样式。
* `alt=""` 保持为空，RSS 中不再包含标题和说明。

## 从 Sass 迁移到 CSS {#sass-to-css}

主题样式改为纯 CSS。网站中的 `assets/css/_override.scss`、`assets/css/_custom.scss` 及复制的 `assets/css/_variables.scss` 仍可使用，但依赖 Dart Sass，且会在 1.1.0 失效。

构建之前，先检查两处：

* 删除 `_custom.scss` 中对主题选择器的 `@extend`，以及对主题 Sass 文件的 `@use` 和 `@import`，它们现在会导致构建失败。主题的 Sass 变量和 mixin 可以直接使用。
* 如果 `params.page.library.css` 加载了自己的 `assets/css/custom.css`，请从中删除。主题现在会自动加载这个文件。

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

## 删除旧的 Markdown 输出配置 {#markdown-output}

删除以下配置，它们来自 0.4.1 及更早的示例配置：

```toml
[mediaTypes]
  [mediaTypes."text/plain"]
    suffixes = ["md"]

[outputFormats.MarkDown]
  mediaType = "text/plain"
  isPlainText = true
  isHTML = false
```

`[outputs]` 中的 `MarkDown` 可以保留，删除后会使用 Hugo 内置的格式。旧配置可用到 1.1.0 之前，但使用 Hugo 0.174.0 及更高版本时，生成的 `.md` 文件会包含转义字符和 HTML。

## 行为变化 {#changed}

* **外观。** 标题更大并靠左显示，正文更宽松，代码块、提示框、表格和图片改为圆角。可用 [CSS 变量](/docs/customization/styles/)调整。
* **图标。** 主题自身的图标由 Font Awesome 换成 [Lucide](https://lucide.dev/) 和 [Simple Icons](https://simpleicons.org/)。Lucide 的线条图标更多、风格统一，Font Awesome 免费版则以实心图标为主。主题的图标可以[替换](/docs/shortcodes/icon/#other-libraries)。在自己的样式中，线条图标的颜色请用 `color` 设置，不要用 `fill`。
* **浏览器。** 主题支持 Chrome 和 Edge 131、Firefox 132、Safari 18 及更新版本。
* **目录。** 外观更新，并新增隐藏或打开目录的按钮。文章以外的页面设置 `toc.enable: true` 后也会显示目录，主题的文章模板以前会自动加上这一项。自己的样式和脚本请用 `#toc-auto` 代替 `#toc-static`。
* **页面正文。** 不再有 `content` 这个 ID。自己的样式和脚本请改用 `.single:not(.summary) > .content`。
* **`content/docs`。** 其中的页面改用[文档布局](/docs/content/documentation/)。如需保留原来的外观，在 `content/docs/_index.md` 中将 `cascade.type` 设为 `page`。
* **`type: post`。** 此类型的页面（如 `content/post` 中的页面）现在使用[文章外观](/docs/content/sections/#post-look)。如需保留原来的外观，将 `type` 设为 `page`。
* **栏目页。** 现在会显示 `_index.md` 的正文，搜索也能找到它，除非将 `hiddenFromSearch` 设为 `true`。
* **栏目名称。** 没有标题的子栏目改用自己的目录名，不再使用顶层栏目的名称。
* **上一页和下一页。** 文章前置参数中的 `prev` 和 `next` 不再互相影响。只设置 `prev` 的文章会重新显示默认的下一页，如需隐藏，设置 `next: false`。没有这两个链接的页面，`<head>` 中也不再有 `rel="prev"` 和 `rel="next"`。
* **搜索。** `params.search.type` 的值无效，或使用 Fuse.js 但 `[outputs]` 的 `home` 列表中没有 `JSON` 时，构建会失败。
* **Open Graph。** [文章](/docs/configuration/seo/#structured-data)以外的页面，类型由 `article` 改为 `website`，不再输出 `article:*` 标签。
* **代码块。** `echarts` 代码块会显示为图表。如需仍显示代码，在 `[params.page.code.render]` 中设置 `echarts = false`。长代码块不再默认折叠，改为[在块内滚动](/docs/content/code-blocks/#long-code)，`maxShownLines` 的默认值由 50 改为 20。
* **自定义模板片段。** `layouts/_partials/custom/` 中的 `head-end.html`、`content-begin.html`、`content-end.html` 和 `footer-begin.html` 现在会[显示在页面中](/docs/customization/templates/)，已有的同名文件也不例外。

## 新增功能 {#new}

* 新的 shortcode：[`tabs`](/docs/shortcodes/tabs/)、[`cards`](/docs/shortcodes/cards/)、[`steps`](/docs/shortcodes/steps/)、[`button`](/docs/shortcodes/button/)、[`code`](/docs/shortcodes/code/)、[`video`](/docs/shortcodes/video/)、[`map`](/docs/shortcodes/map/)、[`icon`](/docs/shortcodes/icon/) 和 [`ruby`](/docs/shortcodes/ruby/)
* 带页面树的[文档布局](/docs/content/documentation/)
* [落地页](/docs/content/home-and-landing/#landing-pages)，以及可选的[首页模板](/docs/content/home-and-landing/#home-template)
* 栏目页的[列表样式](/docs/content/sections/)，以及让页面使用[文章外观](/docs/content/sections/#post-look)的 `layout: post`
* 页头的[子菜单](/docs/configuration/menus/#submenus)
* [其他图标库](/docs/shortcodes/icon/#other-libraries)的图标，内置 Lucide
* 文章的[编辑链接](/docs/configuration/edit-link/)
* [代码块](/docs/content/code-blocks/)的标题和语言图标
* 搜索结果直接打开匹配的小节，以及实验性的 [Hugo 搜索](/docs/configuration/search/)
