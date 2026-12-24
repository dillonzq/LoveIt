# Dependency Libraries Version

| Dependency Library                                                                  | Directory         | Version | License                                 |
|:------------------------------------------------------------------------------------|:------------------|--------:|:----------------------------------------|
| [Algolia Search Client](https://github.com/algolia/algoliasearch-client-javascript) | algoliasearch     |  5.68.0 | MIT                                     |
| [Apache ECharts](https://github.com/apache/echarts)                                 | echarts           |   6.1.0 | Apache-2.0                              |
| [DOMPurify](https://github.com/cure53/DOMPurify)                                    | dompurify         |   3.5.2 | MPL-2.0 OR Apache-2.0                   |
| [Font Awesome Free](https://github.com/FortAwesome/Font-Awesome)                    | fontawesome-free  |   7.3.1 | CC-BY-4.0 AND OFL-1.1 AND MIT           |
| [Fuse.js](https://github.com/krisk/Fuse)                                            | fuse              |   7.5.0 | Apache-2.0                              |
| [Gitalk](https://github.com/gitalk/gitalk)                                          | gitalk            |   1.8.0 | MIT                                     |
| [KaTeX](https://github.com/KaTeX/KaTeX)                                             | katex             |  0.19.1 | MIT                                     |
| [Mapbox GL JS](https://github.com/mapbox/mapbox-gl-js)                              | mapbox-gl         |  3.37.1 | **Proprietary (Mapbox ToS)**            |
| [Mermaid](https://github.com/mermaid-js/mermaid)                                    | mermaid           |  12.4.1 | MIT                                     |
| [Pele](https://github.com/obsidianmd/pele)                                          | pele              |  1.13.0 | MIT                                     |
| [PhotoSwipe](https://github.com/dimsemenov/PhotoSwipe)                              | photoswipe        |   5.4.4 | MIT                                     |
| [Simple Icons](https://github.com/simple-icons/simple-icons)                        | simple-icons      | 16.41.0 | CC0-1.0                                 |
| [Twikoo](https://github.com/twikoojs/twikoo)                                        | twikoo            |  2.0.22 | MIT                                     |
| [Waline](https://github.com/walinejs/waline)                                        | waline            |  3.18.0 | MIT                                     |

Licenses are SPDX identifiers taken from each library's published package and
the license header of the bundled file. LoveIt itself is MIT-licensed, but every
library keeps its own license. Rows in **bold** are not permissive; check them
before you enable the feature that loads them.

## Licenses to check

### Mapbox GL JS

Since v2.0, Mapbox GL JS is not open source. Its use is governed by the
[Mapbox Terms of Service](https://www.mapbox.com/legal/tos/) and needs a Mapbox
access token. It loads only on pages that use the `mapbox` shortcode.

### Font Awesome icons

The theme's own icons (header, footer, social links, post meta, share buttons,
admonitions, code blocks) and the icons in content and configured HTML are
inlined into the HTML as SVG at build time. They are cut from the sprites of
Font Awesome Free 7.3.1 in `fontawesome-free/sprites/`; the legacy icon names
come from the stylesheet. The icons are CC-BY-4.0: the sprites and the inlined
icons keep Font Awesome's attribution comment (minifying the HTML can drop it),
and this section is the attribution for the inlined copies. The stylesheet and
webfonts (OFL-1.1 and MIT) load only on pages with Font Awesome markup that
cannot be inlined, such as `fa-spin`. Simple Icons are inlined the same way and
are CC0-1.0.

To upgrade Font Awesome, copy `css/all.min.css`, `webfonts/*.woff2` and
`sprites/*.svg` of the same `@fortawesome/fontawesome-free` release unchanged,
and update the version here and in `assets/data/cdn/*.yml`.

### KaTeX fonts

To upgrade KaTeX, copy only `fonts/*.woff2`: the stylesheet, kept unchanged,
lists the WOFF and TTF fonts as fallbacks for browsers without WOFF2.
