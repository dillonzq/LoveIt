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
| [Lucide](https://github.com/lucide-icons/lucide)                                    | lucide            |  1.98.0 | ISC AND MIT                             |
| [MapLibre GL JS](https://github.com/maplibre/maplibre-gl-js)                        | maplibre-gl       |  6.23.1 | BSD-3-Clause                            |
| [Mermaid](https://github.com/mermaid-js/mermaid)                                    | mermaid           |  12.4.1 | MIT                                     |
| [Pele](https://github.com/obsidianmd/pele)                                          | pele              |  1.13.0 | MIT                                     |
| [PhotoSwipe](https://github.com/dimsemenov/PhotoSwipe)                              | photoswipe        |   5.4.4 | MIT                                     |
| [Simple Icons](https://github.com/simple-icons/simple-icons)                        | simple-icons      | 16.41.0 | CC0-1.0                                 |
| [Twikoo](https://github.com/twikoojs/twikoo)                                        | twikoo            |  2.0.22 | MIT                                     |
| [Waline](https://github.com/walinejs/waline)                                        | waline            |  3.18.0 | MIT                                     |

Licenses are SPDX identifiers taken from each library's published package and
the license header of the bundled file. LoveIt itself is MIT-licensed, but every
library keeps its own license.

## Notes

### Font Awesome icons

Font Awesome icons in content and configured HTML are inlined into the HTML as
SVG at build time. They are cut from the sprites of Font Awesome Free 7.3.1 in
`fontawesome-free/sprites/`; the legacy icon names come from the stylesheet. The icons are CC-BY-4.0: the sprites and the inlined
icons keep Font Awesome's attribution comment (minifying the HTML can drop it),
and this section is the attribution for the inlined copies. The stylesheet and
webfonts (OFL-1.1 and MIT) load only with `params.page.fontawesomeCSS`.

To upgrade Font Awesome, copy `css/all.min.css`, `webfonts/*.woff2` and
`sprites/*.svg` of the same `@fortawesome/fontawesome-free` release unchanged,
and update the version here and in `assets/data/cdn/*.yml`.

### Lucide and Simple Icons

The theme's own icons are inlined the same way: Lucide for the interface, Simple
Icons for brands. Lucide's `LICENSE` is published with every site, as the inlined
icons carry no notices. Lucide has no brand icons, and Simple Icons removed
LinkedIn and CodePen: `assets/svg/icons/linkedin.svg` and `codepen.svg` come from
its release 13.0.0 (CC0-1.0).

To upgrade Lucide, replace `icons/` and `LICENSE` with those of the same
`lucide-static` release unchanged, and update the version here. `icons/` also has
the old names of renamed icons, which `icon-nodes.json` of the package lacks: the
theme uses the current names.

### Other brand icons

Simple Icons has no fitting icon for two more brands in `assets/svg/icons/`:

- `malt.svg` is the icon of an earlier version of
  [Super Tiny Icons](https://github.com/edent/SuperTinyIcons) (MIT, © 2017
  Terence Eden) without its background. The license in `super-tiny-icons/` is
  published with every site. Simple Icons only has the logo with the name.
- `plume.svg` is the logo of the blogging platform from
  [its repository](https://github.com/Plume-org/Plume/tree/main/assets/icons/trwnh)
  (CC0-1.0). `plume` in Simple Icons is another company.

### Trademarks

All brand icons are trademarks of their respective owners. Their licenses above
do not cover the trademarks, and their use does not imply endorsement in either
direction. The theme uses them only to refer to the company, product or service
they stand for.

### KaTeX fonts

To upgrade KaTeX, copy only `fonts/*.woff2`: the stylesheet, kept unchanged,
lists the WOFF and TTF fonts as fallbacks for browsers without WOFF2.
