---
weight: 411
title: "map"
description: "使用 MapLibre GL JS 嵌入交互式地图，浅色与深色主题可使用不同的地图样式。"
---

{{< version 1.0.0 >}}

`map` shortcode 嵌入交互式地图，由 [MapLibre GL JS](https://maplibre.org/maplibre-gl-js/docs/) 通过 WebGL 渲染，无需账号或 access token。

{{< admonition note >}}
默认的[地图样式](#styles)和地图数据来自 [OpenFreeMap](https://openfreemap.org/)，这是免费的公共服务，不保证一直可用。读者打开地图时，浏览器会向它发送请求。
{{< /admonition >}}

读者滚动到地图附近时，地图才会加载。如果地图数据有对应的翻译，地名会使用页面的语言。直接滚动页面不会缩放地图：缩放时请按住 <kbd>Ctrl</kbd>（macOS 为 <kbd>⌘</kbd>）并滚动滚轮，在触屏上用双指拖动地图。没有脚本、浏览器不支持 WebGL 2 或样式加载失败时，页面改为显示坐标和指向 OpenStreetMap 的链接。

`map` shortcode 支持以下命名参数：

* **lng** *[必需]*（**第一个**位置参数）

    地图初始中心点经度（单位：度）。

* **lat** *[必需]*（**第二个**位置参数）

    地图初始中心点纬度（单位：度）。

* **zoom** *[可选]*（**第三个**位置参数）

    初始缩放级别，默认为 `10`。

* **marked** *[可选]*（**第四个**位置参数）

    是否在初始中心点添加标记，默认为 `true`。

* **light-style** *[可选]*（**第五个**位置参数）

    浅色主题的[地图样式](#styles)，默认取[前置参数](/docs/content/front-matter/)或[网站配置](/docs/configuration/reference/)中的设置。

* **dark-style** *[可选]*（**第六个**位置参数）

    深色主题的[地图样式](#styles)，默认取[前置参数](/docs/content/front-matter/)或[网站配置](/docs/configuration/reference/)中的设置。

* **navigation**、**geolocate**、**scale**、**fullscreen** *[可选]*

    当前地图是否显示对应的控件：缩放按钮和指南针、定位到读者所在位置的按钮（浏览器只允许 HTTPS 网站定位）、比例尺、全屏按钮。默认取[前置参数](/docs/content/front-matter/)或[网站配置](/docs/configuration/reference/)中的设置。

* **width** *[可选]*

    地图宽度，默认为 `100%`。

* **height** *[可选]*

    地图高度，默认为 `20rem`。

一个简单的 `map` 示例：

```markdown
{{</* map 121.485 31.233 12 */>}}
或者
{{</* map lng=121.485 lat=31.233 zoom=12 */>}}
```

呈现的输出效果如下：

{{< map 121.485 31.233 12 >}}

一个带有自定义样式的 `map` 示例：

```markdown
{{</* map -122.252 37.453 10 false "https://tiles.openfreemap.org/styles/liberty" "https://tiles.openfreemap.org/styles/dark" */>}}
或者
{{</* map lng=-122.252 lat=37.453 zoom=10 marked=false light-style="https://tiles.openfreemap.org/styles/liberty" dark-style="https://tiles.openfreemap.org/styles/dark" */>}}
```

呈现的输出效果如下：

{{< map -122.252 37.453 10 false "https://tiles.openfreemap.org/styles/liberty" "https://tiles.openfreemap.org/styles/dark" >}}

## 地图样式 {#styles}

地图样式是 [MapLibre 样式格式](https://maplibre.org/maplibre-style-spec/)的文件，决定地图数据的来源和外观。可为整个网站设置：

```toml
[params.page.map]
  lightStyle = "https://tiles.openfreemap.org/styles/positron"
  darkStyle = "https://tiles.openfreemap.org/styles/dark"
```

* **OpenFreeMap** 提供 `positron`、`dark`、`bright` 和 `liberty` 样式，地址为 `https://tiles.openfreemap.org/styles/<名称>`。
* **其他服务**填写其样式的网址，网址中可以包含密钥。
* **自己的样式**可以是页面资源或 `assets/` 中的文件，如 `maps/style.json`。`static/` 中的文件须以斜杠开头：`/maps/style.json` 对应 `static/maps/style.json`。

不设置深色主题的样式（`darkStyle = ""`）时，地图始终使用浅色样式。

## 从 mapbox 改为 map {#mapbox}

{{< version 1.0.0 >}} `mapbox` shortcode 已弃用，将在 1.1.0 移除。在此之前，它同样显示 MapLibre 地图，构建时会输出警告。

1. 将 shortcode 名称从 `mapbox` 改为 `map`。参数相同，但 `map` 也能启用网站配置中关闭的控件。
2. 将网站配置中的 `[params.page.mapbox]` 和前置参数中的 `mapbox:` 改名为 `map`，并删除 `accessToken`。该 token 若没有其他用途，可以撤销。这一段里如果没有自己的设置，直接删除即可。
3. 替换 `mapbox://` 样式，它们只能用于 Mapbox GL JS。替换之前，Mapbox 的官方样式会换成 OpenFreeMap 中相近的样式，其他样式换成默认样式。

使用新样式后，地图外观会有变化。以前没有设置 token、因而不显示地图的网站，现在会显示地图。自己编写的地图代码需要修改：全局变量 `mapboxgl`、`.mapboxgl-*` 类名、CDN 数据文件中的 `mapboxGLJS` 和 `mapboxGLCSS`（改为 `maplibreGLJS` 和 `maplibreGLCSS`），以及 `contentAssets` 的 `mapbox` 标记（改为 `map`）均已移除。
