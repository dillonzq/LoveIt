---
weight: 411
title: "map"
description: "Embed interactive maps with MapLibre GL JS, with separate map styles for the light and dark themes."
---

{{< version 1.0.0 >}}

The `map` shortcode embeds interactive maps, rendered by [MapLibre GL JS](https://maplibre.org/maplibre-gl-js/docs/) with WebGL. It needs no account or access token.

{{< admonition note >}}
The default [map styles](#styles) and their map data come from [OpenFreeMap](https://openfreemap.org/), a free public service without a guarantee of availability. When a reader opens a map, their browser sends requests to it.
{{< /admonition >}}

A map loads when the reader scrolls near it, and its labels are in the language of the page where the map data has them. Scrolling the page does not zoom the map: hold <kbd>Ctrl</kbd> (<kbd>⌘</kbd> on macOS) while scrolling to zoom, or use two fingers to pan on touch screens. Without scripts or WebGL 2, or when the style cannot be loaded, the page shows the coordinates with a link to OpenStreetMap instead.

The `map` shortcode accepts these named parameters:

* **lng** *[required]* (**first** positional parameter)

    Initial center longitude, in degrees.

* **lat** *[required]* (**second** positional parameter)

    Initial center latitude, in degrees.

* **zoom** *[optional]* (**third** positional parameter)

    Initial zoom level. Defaults to `10`.

* **marked** *[optional]* (**fourth** positional parameter)

    Place a marker at the initial center. Defaults to `true`.

* **light-style** *[optional]* (**fifth** positional parameter)

    [Map style](#styles) for the light theme. Defaults to the [front matter](/docs/content/front-matter/) or [site configuration](/docs/configuration/reference/) setting.

* **dark-style** *[optional]* (**sixth** positional parameter)

    [Map style](#styles) for the dark theme. Defaults to the [front matter](/docs/content/front-matter/) or [site configuration](/docs/configuration/reference/) setting.

* **navigation**, **geolocate**, **scale**, **fullscreen** *[optional]*

    Whether this map has these controls: the zoom buttons and the compass, the button that moves the map to the reader's location (which browsers allow only over HTTPS), the scale, and the full screen button. They default to the [front matter](/docs/content/front-matter/) or [site configuration](/docs/configuration/reference/) settings.

* **width** *[optional]*

    Map width. Defaults to `100%`.

* **height** *[optional]*

    Map height. Defaults to `20rem`.

Example simple `map` input:

```markdown
{{</* map 121.485 31.233 12 */>}}
Or
{{</* map lng=121.485 lat=31.233 zoom=12 */>}}
```

The rendered output looks like this:

{{< map 121.485 31.233 12 >}}

Example `map` input with custom styles:

```markdown
{{</* map -122.252 37.453 10 false "https://tiles.openfreemap.org/styles/liberty" "https://tiles.openfreemap.org/styles/dark" */>}}
Or
{{</* map lng=-122.252 lat=37.453 zoom=10 marked=false light-style="https://tiles.openfreemap.org/styles/liberty" dark-style="https://tiles.openfreemap.org/styles/dark" */>}}
```

The rendered output looks like this:

{{< map -122.252 37.453 10 false "https://tiles.openfreemap.org/styles/liberty" "https://tiles.openfreemap.org/styles/dark" >}}

## Map styles {#styles}

A map style is a file in the [MapLibre style format](https://maplibre.org/maplibre-style-spec/), which says where the map data comes from and how it looks. Set one for the whole site:

```toml
[params.page.map]
  lightStyle = "https://tiles.openfreemap.org/styles/positron"
  darkStyle = "https://tiles.openfreemap.org/styles/dark"
```

* **OpenFreeMap** has the styles `positron`, `dark`, `bright` and `liberty` at `https://tiles.openfreemap.org/styles/<name>`.
* **Other services** work with the URL of their style, which may contain a key.
* **Your own style** can be a file of the page or in `assets/`, such as `maps/style.json`. For a file in `static/`, start the path with a slash: `/maps/style.json` is `static/maps/style.json`.

Without a style for the dark theme (`darkStyle = ""`), the map keeps the light one.

## From mapbox to map {#mapbox}

{{< version 1.0.0 >}} The `mapbox` shortcode is deprecated and will be removed in 1.1.0. Until then, it also shows a MapLibre map, and the build warns.

1. Rename the shortcodes from `mapbox` to `map`. The parameters are the same, but `map` can also turn on a control that the site configuration turns off.
2. Rename `[params.page.mapbox]` in the site configuration and `mapbox:` in front matter to `map`, and remove `accessToken`. You can revoke the token if you do not use it elsewhere. If the section has no settings of your own, just remove it.
3. Replace `mapbox://` styles, which only work with Mapbox GL JS. Until you do, Mapbox's own styles are replaced by similar ones from OpenFreeMap, and all others by the default styles.

Maps look different with the new styles. Sites without a token, which showed no maps before, now show them. Your own code for the maps needs changes: the global `mapboxgl`, the `.mapboxgl-*` classes, the `mapboxGLJS` and `mapboxGLCSS` keys of CDN data files (now `maplibreGLJS` and `maplibreGLCSS`) and the `mapbox` flag of `contentAssets` (now `map`) are gone.
