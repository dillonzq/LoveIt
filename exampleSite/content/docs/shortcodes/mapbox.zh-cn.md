---
weight: 411
title: "mapbox"
description: "使用 Mapbox GL JS 嵌入支持浅色与深色样式的交互式地图。"
---

{{< version 0.2.0 >}}

`mapbox` shortcode 通过 [Mapbox GL JS](https://docs.mapbox.com/mapbox-gl-js) 嵌入交互式地图，基于 WebGL 渲染 [vector tiles](https://docs.mapbox.com/help/glossary/vector-tiles/) 和 [Mapbox styles](https://docs.mapbox.com/mapbox-gl-js/style-spec/)。

{{< admonition note >}}
加载 Mapbox 地图需要 access token，请在[网站配置](/docs/configuration/reference/)的 `[params.page.mapbox]` 中设置 `accessToken`。未设置时不显示地图并输出构建警告。Mapbox GL JS v3 还需要浏览器支持 WebGL 2；不支持时跳过地图并在控制台输出警告。
{{< /admonition >}}

{{< version 0.4.5 changed >}} 若 Mapbox 提供对应翻译，地图标签自动使用页面语言。地图在滚动接近时才加载，直接滚动页面不会缩放地图：按住 <kbd>Ctrl</kbd>（macOS 为 <kbd>⌘</kbd>）并滚轮缩放，触屏上双指拖动。

`mapbox` shortcode 支持以下命名参数：

* **lng** *[必需]*（**第一个**位置参数）

    地图初始中心点经度（单位：度）。

* **lat** *[必需]*（**第二个**位置参数）

    地图初始中心点纬度（单位：度）。

* **zoom** *[可选]*（**第三个**位置参数）

    初始缩放级别，默认为 `10`。

* **marked** *[可选]*（**第四个**位置参数）

    是否在初始中心点添加标记，默认为 `true`。

* **light-style** *[可选]*（**第五个**位置参数）

    浅色主题地图样式，默认取[前置参数](/docs/content/front-matter/)或[网站配置](/docs/configuration/reference/)中的设置。

* **dark-style** *[可选]*（**第六个**位置参数）

    深色主题地图样式，默认取[前置参数](/docs/content/front-matter/)或[网站配置](/docs/configuration/reference/)中的设置。

* **navigation** *[可选]*

    是否保留 [NavigationControl](https://docs.mapbox.com/mapbox-gl-js/api#navigationcontrol)。仅在[前置参数](/docs/content/front-matter/)或[网站配置](/docs/configuration/reference/)已启用时生效：设为 `false` 仅在当前地图隐藏，设为 `true` 无法启用已禁用的控件。

* **geolocate** *[可选]*

    是否保留 [GeolocateControl](https://docs.mapbox.com/mapbox-gl-js/api#geolocatecontrol)。仅在[前置参数](/docs/content/front-matter/)或[网站配置](/docs/configuration/reference/)已启用时生效：设为 `false` 仅在当前地图隐藏，设为 `true` 无法启用已禁用的控件。

* **scale** *[可选]*

    是否保留 [ScaleControl](https://docs.mapbox.com/mapbox-gl-js/api#scalecontrol)。仅在[前置参数](/docs/content/front-matter/)或[网站配置](/docs/configuration/reference/)已启用时生效：设为 `false` 仅在当前地图隐藏，设为 `true` 无法启用已禁用的控件。

* **fullscreen** *[可选]*

    是否保留 [FullscreenControl](https://docs.mapbox.com/mapbox-gl-js/api#fullscreencontrol)。仅在[前置参数](/docs/content/front-matter/)或[网站配置](/docs/configuration/reference/)已启用时生效：设为 `false` 仅在当前地图隐藏，设为 `true` 无法启用已禁用的控件。

* **width** *[可选]*

    地图宽度，默认为 `100%`。

* **height** *[可选]*

    地图高度，默认为 `20rem`。

一个简单的 `mapbox` 示例：

```markdown
{{</* mapbox 121.485 31.233 12 */>}}
或者
{{</* mapbox lng=121.485 lat=31.233 zoom=12 */>}}
```

呈现的输出效果如下：

{{< mapbox 121.485 31.233 12 >}}

一个带有自定义样式的 `mapbox` 示例：

```markdown
{{</* mapbox -122.252 37.453 10 false "mapbox://styles/mapbox/navigation-day-v1?optimize=true" "mapbox://styles/mapbox/navigation-night-v1?optimize=true" */>}}
或者
{{</* mapbox lng=-122.252 lat=37.453 zoom=10 marked=false light-style="mapbox://styles/mapbox/navigation-day-v1?optimize=true" dark-style="mapbox://styles/mapbox/navigation-night-v1?optimize=true" */>}}
```

呈现的输出效果如下：

{{< mapbox -122.252 37.453 10 false "mapbox://styles/mapbox/navigation-day-v1?optimize=true" "mapbox://styles/mapbox/navigation-night-v1?optimize=true" >}}
