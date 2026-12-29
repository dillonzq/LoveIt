---
weight: 411
title: "mapbox"
description: "Embed interactive maps rendered with Mapbox GL JS and light or dark map styles."
---

{{< version 0.2.0 >}}

The `mapbox` shortcode embeds interactive maps using [Mapbox GL JS](https://docs.mapbox.com/mapbox-gl-js), which renders [vector tiles](https://docs.mapbox.com/help/glossary/vector-tiles/) and [Mapbox styles](https://docs.mapbox.com/mapbox-gl-js/style-spec/) with WebGL.

{{< admonition note >}}
Mapbox requires an access token: set `accessToken` under `[params.page.mapbox]` in the [site configuration](/docs/configuration/reference/). Without it, maps do not render and the build warns. Mapbox GL JS v3 also requires WebGL 2; unsupported browsers skip maps and log a console warning.
{{< /admonition >}}

{{< version 0.4.5 changed >}} Map labels match the page language when Mapbox provides a translation. Maps lazy-load as readers scroll near them, and normal page scrolling does not zoom the map: hold <kbd>Ctrl</kbd> (<kbd>⌘</kbd> on macOS) while scrolling to zoom, or use two fingers to pan on touch screens.

The `mapbox` shortcode accepts these named parameters:

* **lng** *[required]* (**first** positional parameter)

    Initial center longitude, in degrees.

* **lat** *[required]* (**second** positional parameter)

    Initial center latitude, in degrees.

* **zoom** *[optional]* (**third** positional parameter)

    Initial zoom level. Defaults to `10`.

* **marked** *[optional]* (**fourth** positional parameter)

    Place a marker at the initial center. Defaults to `true`.

* **light-style** *[optional]* (**fifth** positional parameter)

    Light-theme map style. Defaults to the [front matter](/docs/content/front-matter/) or [site configuration](/docs/configuration/reference/) setting.

* **dark-style** *[optional]* (**sixth** positional parameter)

    Dark-theme map style. Defaults to the [front matter](/docs/content/front-matter/) or [site configuration](/docs/configuration/reference/) setting.

* **navigation** *[optional]*

    Whether to keep [NavigationControl](https://docs.mapbox.com/mapbox-gl-js/api#navigationcontrol) when enabled in [front matter](/docs/content/front-matter/) or [site configuration](/docs/configuration/reference/). Setting `false` hides it on this map; `true` cannot enable a disabled control.

* **geolocate** *[optional]*

    Whether to keep [GeolocateControl](https://docs.mapbox.com/mapbox-gl-js/api#geolocatecontrol) when enabled in [front matter](/docs/content/front-matter/) or [site configuration](/docs/configuration/reference/). Setting `false` hides it on this map; `true` cannot enable a disabled control.

* **scale** *[optional]*

    Whether to keep [ScaleControl](https://docs.mapbox.com/mapbox-gl-js/api#scalecontrol) when enabled in [front matter](/docs/content/front-matter/) or [site configuration](/docs/configuration/reference/). Setting `false` hides it on this map; `true` cannot enable a disabled control.

* **fullscreen** *[optional]*

    Whether to keep [FullscreenControl](https://docs.mapbox.com/mapbox-gl-js/api#fullscreencontrol) when enabled in [front matter](/docs/content/front-matter/) or [site configuration](/docs/configuration/reference/). Setting `false` hides it on this map; `true` cannot enable a disabled control.

* **width** *[optional]*

    Map width. Defaults to `100%`.

* **height** *[optional]*

    Map height. Defaults to `20rem`.

Example simple `mapbox` input:

```markdown
{{</* mapbox 121.485 31.233 12 */>}}
Or
{{</* mapbox lng=121.485 lat=31.233 zoom=12 */>}}
```

The rendered output looks like this:

{{< mapbox 121.485 31.233 12 >}}

Example `mapbox` input with the custom style:

```markdown
{{</* mapbox -122.252 37.453 10 false "mapbox://styles/mapbox/navigation-day-v1?optimize=true" "mapbox://styles/mapbox/navigation-night-v1?optimize=true" */>}}
Or
{{</* mapbox lng=-122.252 lat=37.453 zoom=10 marked=false light-style="mapbox://styles/mapbox/navigation-day-v1?optimize=true" dark-style="mapbox://styles/mapbox/navigation-night-v1?optimize=true" */>}}
```

The rendered output looks like this:

{{< mapbox -122.252 37.453 10 false "mapbox://styles/mapbox/navigation-day-v1?optimize=true" "mapbox://styles/mapbox/navigation-night-v1?optimize=true" >}}
