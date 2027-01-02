# Changelog

All notable changes to LoveIt are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and versions are based on [Semantic Versioning](https://semver.org/spec/v2.0.0.html).
From 1.0.0 on, a patch version (1.x.y) only fixes bugs. A minor version (1.x.0)
adds features, and may raise the minimum supported Hugo version or remove what an
earlier version deprecated. Other breaking changes wait for the next major version.
What to do when upgrading is listed under **Changed** or **Removed**.

Versions before 1.0.0 may contain breaking changes. Their entries and warnings
name 0.5.0 as the next minor version, which became 1.0.0.

This file starts at 0.4.0. Older releases are described on the
[GitHub Releases](https://github.com/dillonzq/LoveIt/releases) page.

## [Unreleased]

### Before You Upgrade

Follow [Upgrade from 0.4.X to 1.0.0](https://hugoloveit.com/docs/upgrade/from-0-4/).

- **Font Awesome is no longer included**, so icons such as `fas fa-star` do not show by
  default. The build warns once, but not about every kind of icon. See
  [how to find and replace them, or load it yourself](https://hugoloveit.com/docs/upgrade/from-0-4/#fontawesome).
- **The theme's own Markdown syntax is gone**, without a deprecation period. It now shows as
  plain text, and the build does not warn. See
  [how to find and replace it](https://hugoloveit.com/docs/upgrade/from-0-4/#markdown-syntax):
  - `[漢字]^(かんじ)`: use the `ruby` shortcode, or parentheses.
  - `:(fas fa-star):`: use the `icon` shortcode.
  - `[99]/[100]`: use a formula, or `<sup>99</sup>/<sub>100</sub>`.
  - `{?X}`: use a backslash, such as `\:joy:`. To show a shortcode, write `{{</* name */>}}`,
    outside shortcodes that render their body again, such as `admonition`.
  - Links in the code of `typeit`, with `code-link`: put them outside the code.
- **The `title` of the `image` shortcode is now a title below the image**, as in Hugo's
  `figure`, and the build does not warn. See
  [how to check your images](https://hugoloveit.com/docs/upgrade/from-0-4/#image-title).
- **The theme has its own `figure` shortcode**, with all parameters of Hugo's. Without `link`,
  clicking an image now opens the original file. See
  [what else changes](https://hugoloveit.com/docs/upgrade/from-0-4/#figure).

### Added

- `assets/css/custom.css` for your own styles, which needs no Dart Sass. If your
  site already loads a file of this name with `params.page.library.css`, remove
  it there.
- `--page-width` and `--page-max-width`, the CSS variables of the page width.
- [Submenus](https://hugoloveit.com/theme-documentation-basics/#submenus) in the
  header, up to three levels, from menu entries with a `parent`.
- `params.section.listStyle`, or `listStyle` in the front matter of a section, to
  list its pages as an `archive`, `summary` or `simple` list, as `cards`, or not
  at all (`none`). See
  [Section Pages](https://hugoloveit.com/theme-documentation-content/#section-pages).
- `showContent: first` in the front matter of the home page or a section shows its content
  only on the first page of the list.
- `params.home.template`, the
  [template of the home page](https://hugoloveit.com/theme-documentation-content/#home-template):
  `profile`, `landing` or your own.
- `layout: landing`, a
  [landing page](https://hugoloveit.com/theme-documentation-content/#landing-pages)
  with a large title, an image and buttons.
- `layout: post` gives pages of other sections
  [the look of a post](https://hugoloveit.com/docs/content/sections/#post-look).
- `params.home.posts.sections`, the sections listed on the home page and in its
  RSS feed.
- `head-end.html`, `content-begin.html`, `content-end.html` and `footer-begin.html`
  in `layouts/_partials/custom/` of your site add HTML to the pages. Files you
  already have there now show. See
  [Template Customization](https://hugoloveit.com/theme-documentation-basics/#template-customization).
- `toc: true` in the front matter of pages other than posts shows a table of contents.
- Search results open the page at the matching section. With Algolia, upload the new
  `index.json`; until then, results open at the top of the page.
- Search finds the content of section pages, their `_index.md` files, unless
  `hiddenFromSearch` is `true`. Update your own copies of `home.json` and `section.html`.
- [`tabs`](https://hugoloveit.com/theme-documentation-extended-shortcodes/#14-tabs) shortcode.
- [`button`](https://hugoloveit.com/theme-documentation-extended-shortcodes/#15-button) shortcode.
- [`cards`](https://hugoloveit.com/theme-documentation-extended-shortcodes/#16-cards) shortcode.
- [`steps`](https://hugoloveit.com/theme-documentation-extended-shortcodes/#17-steps) shortcode.
- [`code`](https://hugoloveit.com/theme-documentation-extended-shortcodes/#18-code) shortcode,
  which shows a file as a code block.
- [`video`](https://hugoloveit.com/theme-documentation-extended-shortcodes/#19-video) shortcode for video files.
- [`icon`](https://hugoloveit.com/theme-documentation-extended-shortcodes/#20-icon) shortcode.
- `link`, `target`, `attr`, `attrlink` and `loading` in the
  [`image`](https://hugoloveit.com/docs/shortcodes/image/) shortcode, as in `figure`.
- [`map`](https://hugoloveit.com/docs/shortcodes/map/) shortcode, set by `params.page.map`, for
  maps by MapLibre GL JS and OpenFreeMap, which need no access token.
- Icons of [other libraries](https://hugoloveit.com/docs/shortcodes/icon/#other-libraries),
  such as `lucide:house`, with Lucide built in, and `params.icon` for menu entries.
- [`ruby`](https://hugoloveit.com/docs/shortcodes/ruby/) shortcode.
- `title` option of code blocks, such as `{title="hugo.toml"}`, shown in the header
  instead of the language.
- `params.page.editURL`, an
  [edit link](https://hugoloveit.com/theme-documentation-basics/#edit-link) in posts.
- Language icons in the header of code blocks (`params.page.code.icon`).
- `echarts` [code blocks](https://hugoloveit.com/theme-documentation-echarts-shortcode/#code-block)
  show charts, unless `params.page.code.render.echarts` is `false`.
- A [documentation layout](https://hugoloveit.com/theme-documentation-content/#documentation)
  with a page tree, breadcrumbs, and links to the previous and next pages.
- `params.search.type = "hugo"`, the experimental search of Hugo 0.173.0 and later. See
  [Search](https://hugoloveit.com/theme-documentation-basics/#5-search).

### Changed

- **Hugo 0.163.0** or later is required.
- The theme supports **Chrome and Edge 131, Firefox 132, Safari 18** and later. Older
  browsers may still work, but this is no longer a goal.
- The theme styles are plain CSS instead of Sass. Copies of
  theme `.scss` files in your site no longer apply, and the build warns about
  them: move your changes to `assets/css/custom.css`.
- A refreshed look: larger titles and more space in the text, round corners on code,
  admonitions, tables and images, and titles of lists and pages on the left instead of
  the right. The header of code is lower, and quotes are gray instead of blue.
  `--content-line-height` and `--radius-small`, `--radius-medium` and `--radius-large`
  adjust it.
- The icons of the theme come from [Lucide](https://lucide.dev/) and
  [Simple Icons](https://simpleicons.org/) instead of Font Awesome. A file such as
  `assets/icons/lucide/search.svg` in your site replaces one.
- Table headers without an alignment marker such as `:---:` are aligned like the cells
  below them instead of centered, and cells are aligned to the top.
- The line numbers of code stay in place while long lines scroll.
- Code blocks taller than `maxShownLines` lines scroll instead of starting collapsed. The
  default is 20 instead of 50, `0` still collapses every block, and `-1` sets no limit.
- The end of a post looks like that of the documentation layout, and no longer links
  back and to the home page. On wide screens, the header is as wide as that layout.
- The button to the comments hides while they are on the screen, and reaches them when
  charts or images load on the way.
- On touch screens, buttons turn gray in their own shape while pressed, instead of
  showing the blue rectangle of the browser.
- On phones, the theme and language buttons are in the header instead of the menu,
  whose entries are no longer centered. Those with only an icon show their `title`.
- `@extend` in `_custom.scss` no longer finds the selectors of the theme, nor do
  `@use` and `@import` find its Sass files. Its variables and mixins need neither.
- The build also warns about unknown Lucide and Simple Icons in HTML, such as
  `<i class="lucide:no-such-icon"></i>`.
- `important` and `caution` admonitions have titles of their own, and `caution` is red.
  Use `warning` to keep the orange.
- In the `image` shortcode, `alt` defaults to the text of `caption` or `title` instead of the
  URL, `alt=""` stays empty, and `class` works without `caption`. `alt` is plain text: Markdown
  and HTML in it show as written.
- Section pages show the content of their `_index.md` file.
- The build fails with an unknown `params.search.type`, or with Fuse.js and no `JSON`
  in the `home` list of `[outputs]`, instead of showing a search without results.
- Pages without a date no longer show the year 0001 in the lists of the home
  page, sections, tags and categories, nor in RSS feeds and search results.
- The home page and its RSS feed leave out pages with `build.render: never`.
- The RSS feeds of all sections, and of lists such as `/tags/`, use the template of the
  theme. `params.section.rss` and `params.list.rss` limit them, to 10 items by default,
  instead of `services.rss.limit`. Feeds of sections, including `posts`, list the newest
  pages first and include those of subsections. Your own `layouts/rss.xml` now applies to
  `posts` too.
- Pages other than posts with `toc.enable: true`, which the archetype of the theme
  used to add, show a table of contents.
- The table of contents has a new look, with a red mark at the section being read once
  the first heading is reached, and stays below the header on wide screens. There, a page
  with short last sections gets blank space at its end so that the mark reaches them all.
  A button next to those to the comments and the top hides it, or opens it on narrow
  screens. If your site has its own copy of `baseof.html`, update it, or the TOC cannot
  be opened there. `#toc-static` only exists with `toc.keepStatic`: use `#toc-auto` in
  your own styles and scripts.
- Pages in `content/docs` use the documentation layout. To keep their look, set
  `cascade.type` to `page` in `content/docs/_index.md`. The page tree also needs the
  new `baseof.html`.
- The content of a page no longer has the ID `content`. In your own styles and scripts,
  use `.single:not(.summary) > .content`.
- Pages with `type: post` look like posts. To keep their look, set `type: page`.
- `prev` and `next` in the front matter of posts no longer affect each other, and `false`
  hides a link. Add `next: false` to posts with only `prev` to keep the next page hidden.
- Only pages that show links to the previous and next pages have them in the head.
- Copies of `home.html`, `section.html` and `term.html` from 0.4.4 or 0.4.5 stop the build. Remove
  them or copy the new versions. In your own home page, use the `function/home-pager.html`
  partial instead of `function/paginate.html`.
- Only posts are `article` in Open Graph, as in the JSON-LD. Other pages, such as those of
  the documentation or of sections other than `posts`, are `website` and have no
  `article:*` tags. Set `type: posts` to make such a page a post.

### Deprecated

- `fontawesomeCSS` in `params.page` and front matter, which now loads Font Awesome from a
  CDN when `true`; `"auto"` no longer applies. Remove it if your site has no such icons.
- The `mapbox` shortcode and `params.page.mapbox`: use `map`. Until 1.1.0, `mapbox` shows the
  same maps, with similar styles in place of those of Mapbox. If your site has no maps, remove
  `[params.page.mapbox]`. See
  [From mapbox to map](https://hugoloveit.com/docs/shortcodes/map/#mapbox).
- The `simpleicons` option of icons in `params.social`: use `class = "simple-icons:hugo"`
  instead of `simpleicons = "hugo"`. In copies of `assets/data/social.yml` and `share.yml`,
  write `Class: simple-icons:hugo`.
- `[outputFormats.MarkDown]` with the media type `text/plain`:
  [remove the old settings](https://hugoloveit.com/docs/upgrade/from-0-4/#markdown-output).
- Sass syntax in the `style` shortcode, which now takes CSS with nested rules and
  needs no Dart Sass otherwise.
- `assets/css/_override.scss`, `assets/css/_custom.scss` and copies of
  `assets/css/_variables.scss`, which work until 1.1.0: use `assets/css/custom.css`. See
  [Migrate Styles from Sass to CSS](https://hugoloveit.com/theme-documentation-basics/#migrate-from-sass).

### Removed

- Font Awesome, with the inline SVG of its icons and `fontawesomeFreeCSS` in the CDN data
  files of the theme. Update your own copy of `_partials/head/link.html`.
- The `ruby`, `fraction` and `fontawesome` options of `params.page` and front matter, with
  the syntax they enabled.
- Mapbox GL JS, with the global `mapboxgl`, the `.mapboxgl-*` classes, the `mapboxGLJS` and
  `mapboxGLCSS` keys of CDN data files and the `mapbox` flag of `contentAssets`.
- The `simpleIcons` prefix of CDN data files. Save icons that the theme lacks in
  `assets/icons/simple-icons/` of your site.
- The `function/sites.html` partial: use `hugo.Sites` in your copies of
  `_partials/header.html`, `_partials/init.html` and `_partials/head/hreflang.html`.
- All options deprecated in 0.4.X, which no longer work or warn. Fix the warnings
  of 0.4.5 before you upgrade; see
  [deprecated options](https://hugoloveit.com/theme-documentation-basics/#deprecated-options).
  This includes the old keys in front matter, and the `lightgallery` class,
  `data-sub-html` and `contentAssets` flag in your own templates.

### Fixed

- The table of contents of a post no longer loses its scroll position.
- The table of contents no longer shows `HAHAHUGOSHORTCODE…` for shortcodes in headings.
- `{{% typeit %}}`, `{{% person %}}`, `{{% style %}}` and `{{% raw %}}` in headings no longer cut the
  heading off, add `8201` to its ID or repeat IDs in the table of contents.
- Menu entries with a `url` such as `/about/` open the right page in every
  language of a site in a subdirectory.
- Links such as `/docs/`, in Markdown or the `link` shortcode, open the page on a
  site in a subdirectory too, and in the language of the page they are on.
- Paths of files under `static/`, such as `/images/cover.jpg`, work on a site in a
  subdirectory: in images, links, the `music` shortcode, share images and structured data.
- Links to local resources keep their query and fragment.
- Posts without a date no longer show the year 0001.
- Posts no longer show empty links to tags and categories on sites without these pages.
- Sections listed by year no longer show empty links for pages with `build.render: never`.
- HTML in the titles of posts and categories shows as text.
- `prev` and `next` in the front matter of posts also apply to the links in the head.
- Sections without a title, below another one, no longer have the name of the top section.
- Links to a `## Content` heading open at the heading instead of the top of the content.
- Links with the text of a heading, such as `post.md#First%20Steps`, open at the heading.
- Comments load in posts with a `## Comments` heading, or one named after the comment
  system, such as `## Giscus`.
- The cookie consent dialog opens on pages with a `## Consent` heading.
- The cookie settings stay in place while they fade out.
- RSS feeds keep the text between two images with captions in the same paragraph.
- Pages with Pele diagrams and math no longer freeze in Safari 18.0, and Esc closes
  the search there.
- Search says when it could not be loaded, and highlights single words of the query.
- Pagefind results show the date, and leave out pages with `build.list: never`.
- `danger` admonitions have a red background instead of a blue one.
- Admonitions of an unknown type have a title and an icon, and types can have any case.
- Hovered links are easier to read in red and purple admonitions, table headers and gists.
- Code on right-to-left pages reads from left to right.
- The profile no longer covers the content of a home page without posts.
- The ICP filing number in the footer is on its own line on small screens, and the line
  of the copyright no longer starts with a separator.
- Relative links and images in the content of the home page work on `/page/2/` too.
- The header and the "Skip to main content" link no longer cover the text of printed pages.
- Wide tables written in HTML scroll on their own instead of widening the page.
- Markdown tables with an empty header no longer show a gray strip.
- The text of the 404 page no longer overlaps the footer in short windows.
- Screen readers no longer read the name in the `person` shortcode twice when it has a picture.

## [0.4.5] - 2026-12-25

0.4.5 replaces lightGallery with PhotoSwipe, and the libraries behind the music
player, typing animation, share buttons and cookie dialog with code of its own,
so the theme no longer bundles GPL-licensed libraries. It also adds opt-in cookie
consent, linked structured data and an optional `llms-full.txt`.
**Hugo 0.146.0** or later is still required.

### Before You Upgrade

- **Renamed and removed options** warn until 0.5.0, which fails builds with
  `--panicOnWarning`. Rename `lightgallery` to `lightbox`, replace the
  `[params.page.share]` table with a list, such as `share = ["X", "Email"]`, and
  remove `twemoji` and the `palette`, `position`, `theme` and `type` of
  `params.cookieconsent`. See
  [deprecated options](https://hugoloveit.com/theme-documentation-basics/#deprecated-options).
- **Template overrides.** Compare your copies of `baseof.html`,
  `posts/single.html`, `summary.html`, `_partials/assets.html`,
  `_partials/head/seo.html`, `_partials/rss/item.html` and
  `_partials/plugin/{admonition,code-block,img,share}.html` with the new ones.
- **Custom CSS.** Folding blocks are `<details>` elements: use `[open]` and
  `summary` instead of `.open`, `.details-summary` and `.code-title`. The links
  of the lightbox have the class `lightbox-link`. Colors in `_custom.scss` may
  now apply to the dark theme too; add a `[theme=dark]` rule where needed.
- **Your own scripts** that use `APlayer`, `<meting-js>`, `TypeIt` or the global
  `echarts` need to load these libraries themselves. Custom CDN data files need
  the new `photoswipe*` keys.
- **Your own shortcodes** render as HTML in the Markdown version of a page. Add a
  `layouts/_shortcodes/<name>.md` template to change that.
- **The "Learn more" link** of the cookie dialog shows only with
  `params.cookieconsent.content.href`.

### Highlights

- Images open in PhotoSwipe (MIT) instead of lightGallery (GPL-3.0 or commercial)
- A music player and a typing animation of the theme's own, in place of APlayer,
  MetingJS and TypeIt, with the same shortcodes
- Cookie consent with an opt-in mode that loads analytics only after the reader
  allows them (thanks @jkroepke)
- One linked JSON-LD `@graph` per page, which front matter can extend
  (thanks @jkroepke)
- Shortcodes rendered as Markdown in the Markdown version of pages, and an
  optional `llms-full.txt` (thanks @jkroepke)
- Social links and share buttons chosen and ordered with a list
- Better code blocks, native folding blocks, and colors as CSS variables
- Maps and charts that load near the viewport

### Added

- Cookie consent: `params.cookieconsent.mode = "opt-in"` runs the analytics
  scripts only after the reader allows them, with Google Analytics in Consent
  Mode v2 (analytics only). A "Cookie settings" link in the footer changes the
  choice, and `expires` sets how many days it lasts (365 by default).
- An optional `llms-full.txt` (`llmsfull` output format of the home page) with
  the Markdown version of every page of `llms.txt`. Your shortcodes need a
  `<name>.llmsfull.txt` template to render as Markdown there.
- Structured data: `seo.schemaType` in front matter sets a non-post page's
  schema.org type (such as `ProfilePage`), `seo.schema` adds custom nodes to
  any page's `@graph`, and `params.author.alternateName` (and
  `params.authors.<key>`) sets an author's alternate name, such as a nickname.
- `params.home.profile.social` and `params.page.share` (or `share` in front
  matter) can be a list of names, such as `["GitHub", "Email"]`, that chooses
  the social links or share buttons and their order.

### Changed

- The `music` shortcode has a player of its own instead of APlayer and MetingJS,
  which are removed. It works with the keyboard and screen readers, skips songs
  that do not play and links to the platform when none does. The shortcode's
  parameters stay the same, and `lrc` adds lyrics to local music. Its color
  defaults to that of the links, and Xiami links, whose service has closed, show
  as plain links. The `aplayer*` and `metingJS` keys of the CDN data files are
  gone, copies of `_partials/assets.html` need an update, and pages that use
  `APlayer` or `<meting-js>` themselves must load those libraries.
- Images open in a lightbox made with [PhotoSwipe](https://photoswipe.com/)
  (MIT) instead of lightGallery (GPL-3.0 or commercial), which is removed. The
  thumbnail strip and the download button are gone; a click zooms the image. The
  option is now `lightbox`, the class of the links `lightbox-link`, and the
  `photoswipe*` keys of the CDN data files replace `lightgallery*`. Copies of
  `_partials/assets.html` and `_partials/plugin/img.html` need an update.
- Upgrade Mapbox GL JS to 3.37.1, with the `light-v11` and `dark-v11` styles by
  default. Maps load near the viewport, use the language of the page, and need
  Ctrl or ⌘ to zoom by scrolling. `mapbox-gl-language.js` is removed: update
  your copy of `_partials/assets.html`.
- Upgrade Mermaid to 12.4.1, Twikoo to 2.0.22, Waline to 3.18.0, DOMPurify to
  3.5.2, algoliasearch to 5.68.0 and Simple Icons to 16.41.0.
- ECharts and its charts load near the viewport. On pages with `library.js` files
  or `script` shortcodes, the library still loads before them; other scripts that
  use the global `echarts`, such as those in your own templates, must load it.
- The `mapbox` shortcode warns without an access token, `lng` or `lat`, which
  fails builds with `--panicOnWarning`.
- The Markdown version of a page renders the theme's shortcodes as Markdown
  and starts with the page's URL and dates. Your shortcodes render as HTML
  there; add a `layouts/_shortcodes/<name>.md` template to change that.
- `llms.txt` leaves out pages hidden from search engines
  (`hiddenFromSearchEngines`), as `sitemap.xml` does.
- Structured data: every page except 404 now emits one linked JSON-LD `@graph`
  (including breadcrumbs, list `ItemList`, and Markdown links when enabled).
  Without `seo.publisher`, a post's publisher defaults to its first author
  instead of a generated `Organization`. Overrides of `head/seo.html` and tools
  that read JSON-LD as a single object need an update.
- Ruby, fraction, Font Awesome and `{?X}` syntax no longer applies in HTML
  attributes, scripts, styles, SVG, comments or math, and the first three also
  skip code. `{?X}` still works in code until 0.5.0.
- `:(...):` needs a hyphenated class name, such as `fa-rocket`.
- Checkbox icons replace only those of lists outside forms, as in task lists.
- Scrollbars look the same across the theme and follow the light and dark themes.
  If you set `$scrollbar-color` or `$scrollbar-hover-color`, set its `-dark`
  variant too.
- The first click of the theme switch from the site's default mode always
  changes the look of the page. Copies of `baseof.html` need an update.
- The colors of the light and dark themes are now CSS variables, such as
  `--global-font-color`; the Sass variables still set them. A color in your
  `_custom.scss` that used to apply only to the light theme may now apply to the
  dark one too: add a `[theme=dark]` rule where you need another color there.
- The theme has its own typing animation in place of TypeIt, with the same
  `typeit` shortcode and options. Update your copy of `_partials/assets.html`.
- Without JavaScript, sites with `defaultTheme = "auto"` follow the system. Your
  `[theme=dark]` rules do not apply there; the CSS variables do.
- `params.page.share` is a list by default: update your copy of
  `_partials/plugin/share.html`.
- Admonitions, code blocks and the static table of contents are `<details>`
  elements with one style and animation, as are those in content. Update your
  copies of `posts/single.html`, `summary.html`, `_partials/rss/item.html`,
  `_partials/plugin/admonition.html` and `_partials/plugin/code-block.html`, and
  use `[open]` instead of `.open` and `summary` instead of `.details-summary`
  and `.code-title` in your CSS.
- The repository locks Hugo 0.173.1 (standard edition) for development and CI;
  the minimum supported version is unchanged.

### Deprecated

- The `[params.page.share]` table, and `share` with `enable` or a switch per
  button in front matter. Both warn until 0.5.0; use a list, such as
  `share = ["X", "Email"]` in `[params.page]`, or `true` or `false` in front
  matter.
- `lightgallery` in `params.page` and front matter: rename it to `lightbox`. It
  works until 0.5.0 with a warning, which fails builds with `--panicOnWarning`.
  The `lightgallery` class, `data-sub-html` and `contentAssets` flag of your own
  templates also work until then; `docs/development.md` describes the new ones.

### Fixed

- Theme switching: the tilted icons, links and buttons changing color later than
  the page, light Telegram comments in the dark theme (they follow a later
  switch after a reload), and `defaultTheme = "dark"` having no effect without
  JavaScript.
- Animations: the header follows slow scrolling, and the mobile menu, search and
  cookie dialog open and close smoothly.
- Relative links to `.md` content files open their pages.
- New sites show their own title instead of "My cool site".
- List, category and tag pages have an `h1` title.
- Social links with a `weight` of `0` or below are sorted correctly.
- Custom `icon`s of social links are shown again, and can replace any default icon.
- Map attribution, theme switching, printing, `zoom=0` and CSS functions in
  `width` and `height`.
- "Syntax error in text" in place of valid diagrams with the Mermaid renderer.
- `bilibili` videos playing by themselves; `autoplay=true` restores it.
- Empty boxes of maps and charts in the summaries on the home page.
- Ruby and fractions swallowing earlier brackets on the line, breaking HTML tags
  or cutting nested parentheses.
- Space before icons, icons in tags with `>` in an attribute, `{?X}` with HTML
  entities, and task lists with `xhtml = true`.
- Page content is processed once instead of twice with `fontawesomeCSS = "auto"`.
- Code block styling, highlighting and accessibility, including neutral
  plain-text colors, green diff insertions, RTL line numbers, smooth folding
  without a height cap, inline `hl_inline=true` and `typeit` code highlighting,
  capped home-page code previews, and CSP-friendly default line counters.
- Folding blocks: keyboard access, nesting, long content, links into them,
  printing, use without JavaScript, right-to-left layout and `open="false"`.
- `code.maxShownLines` now defaults to `50` in templates to match `hugo.toml`
  and accepts `0` to collapse every block by default; fenced code blocks also
  forward `id` and non-reserved `class` attributes.

### Removed

- Twemoji: emoji show in the font of the reader's system, which on Windows has no
  flags. `params.page.twemoji` has no effect and warns until 0.5.0, which fails
  builds with `--panicOnWarning`. Remove it, also from front matter, where it
  does not warn.
- The Sass `$code-type-list` variable; language labels are now mapped in
  `layouts/_partials/function/code-lang.html`. Override that partial if you
  added custom labels in `assets/css/_override.scss`.
- The Cookie Consent library, with its `cookieconsent*` CDN keys: the theme has
  its own dialog, also for the default `notice` mode. The "Learn more" link now
  shows only with `params.cookieconsent.content.href`. `palette`, `position`,
  `theme` and `type` have no effect and warn until 0.5.0. Update your copies of
  `_partials/assets.html`.
- Sharer.js and its `sharerJS` CDN key. Share buttons are now links that open in
  a new tab and work without JavaScript: update your copies of
  `_partials/assets.html` and `_partials/plugin/share.html`.
- TypeIt 8.8.7 (GPL-3.0 or commercial license), with the `typeitJS` key of the
  CDN data files. Your own scripts that use `TypeIt` need to load it themselves.
- modern-normalize: the few rules the theme needs are now in
  `assets/css/_core/_base.scss`. A copy of `modern-normalize.css` in your site
  has no effect.
- The unused WOFF and TTF fonts of KaTeX.

## [0.4.4] - 2026-12-16

0.4.4 loads comments only when the reader gets near them, inlines the Font
Awesome icons in content so that most pages need no icon font, lets a page
extend the Content-Security-Policy of the site, and improves the metadata for
search engines. **Hugo 0.146.0** or later is still required.

### Before You Upgrade

- **Waline comment count.** `params.page.comment.waline.comment` has no effect
  and warns until 0.5.0, which fails builds with `--panicOnWarning`. Remove it.
- **Page views** of Twikoo and Waline move to the end of a post and count only
  readers who get near the comments, so the numbers grow more slowly.
- **Custom CSS for icons** in content, such as `.content i.fa-rocket`, no longer
  matches the inline SVG. Give the icon a class of your own:
  `:(fas fa-rocket my-icon):`.
- **Your own scripts** that add Font Awesome icons need
  `params.page.fontawesomeCSS = true`, and those that use the library of a
  comment system as the page loads need to load it themselves.
- **Posts outside `content/posts`** need `type: posts` to stay a `BlogPosting`
  in the structured data.
- **Template overrides.** Compare your copies of `baseof.html`, `home.html`,
  `section.html`, `term.html`, `posts/single.html`, `_partials/comment.html` and
  `_partials/single/footer.html` with the new ones. See
  [how to paginate a custom list](https://hugoloveit.com/theme-documentation-basics/#4-multilingual-and-i18n).

### Highlights

- Comments load when the reader gets near them: about 90 KB instead of 225 KB
  for a visit to an article of the example site with Twikoo that does not
  reach them
- Font Awesome icons in content as inline SVG, without the stylesheet and
  webfonts on most pages
- A Content-Security-Policy built from directives, which a page can extend in
  its front matter (thanks @jkroepke)
- SEO: `hreflang` links between translations and a canonical URL for each page
  of a list
- Structured data that marks only posts as a `BlogPosting` (thanks @jkroepke)
- Better headings, image alt text and image loading on the home page
  (thanks @jkroepke)
- Guides with troubleshooting examples and steps to upgrade or roll back

### Added

- The English and Chinese guides now include [troubleshooting examples](https://hugoloveit.com/theme-documentation-basics/#troubleshooting)
  and [steps to back up and roll back a theme upgrade](https://hugoloveit.com/theme-documentation-basics/#upgrade-the-theme).
- Translated pages now link to each language version, including themselves,
  with `hreflang` in the HTML `<head>`. The `x-default` link points to the
  version in the site's default language when it is available.
- A Content-Security-Policy per page: `params.security.contentSecurityPolicy`
  can be a map of directives, such as `script-src = ["'self'"]`, instead of
  a policy string, and `security.contentSecurityPolicy` in the front matter of
  a page adds sources and directives to it, for example `'wasm-unsafe-eval'`
  or the host of an API, without allowing them on every page. With a map,
  `hugo server` adds the WebSocket of its live reload to `connect-src`.
  `frame-ancestors`, `report-uri` and `sandbox` are left out with a warning,
  since browsers ignore them in a meta tag; another invalid directive of the
  site fails the build
  ([#1114](https://github.com/dillonzq/LoveIt/issues/1114)).

### Changed

- Font Awesome icons in content (`:(fas fa-rocket):` and
  `<i class="fas fa-rocket"></i>`), image captions, author names, the post
  license, the footer and the home profile are now inline SVG, like the icons
  of the theme, so most pages no longer load the Font Awesome stylesheet and
  webfonts. Pages with icons that cannot be inlined still load them: icons
  with modifiers such as `fa-spin` or `fa-2x` or with attributes such as
  `style`, and icons in the `raw` and `typeit` shortcodes, typed with TypeIt
  or shown by lightGallery. Custom CSS for these icons, such as
  `.content i.fa-rocket`, should use a class of your own, which the SVG keeps:
  `:(fas fa-rocket my-icon):`. Set `params.page.fontawesomeCSS = true` if your
  own scripts add icons.
- The comment system of a page loads when the reader gets near the comments,
  not with the page. On an article of the example site with Twikoo, a visit
  that does not reach the comments downloads about 90 KB instead of 225 KB. A
  link to one comment, and coming back from signing in to Gitalk, giscus or
  utterances, load the comments at once. The page keeps a screen of room for
  them at first, so the button to the comments ends at their top. A
  script of your own that uses `twikoo`, `Waline` or another comment library
  as the page loads needs to load the library itself.
- The page views of Twikoo and Waline (`pageview = true`) are at the end of a
  post, beside the date of its last update, instead of in the post meta. A
  view counts when the reader gets near the comments, not when the page opens,
  so the numbers grow more slowly, above all on long posts.
- The repository locks Hugo 0.172.3 (standard edition) for development and CI;
  the minimum supported version is unchanged.
- The Chinese translations call the home page 首页 (首頁), no longer 主页 (主頁).

### Removed

- The comment count of Waline in the post meta, and with it the `comments`
  translation: it needs all of Waline on every visit. The comments still show
  the count, and the button to the comments leads to them.
  `params.page.comment.waline.comment` has no effect and prints a build
  warning; remove it.

### Fixed

- The RSS feeds for the posts section, categories and tags now use the feed
  URL for the Atom self link. The channel link still points to the HTML page.
- Each page of the home, section, tag and category lists now uses its own
  URL for the canonical link and `og:url`. Only the first page links to
  translations, since the posts on later pages can differ by language.
- The structured data (JSON-LD) marks only posts as a `BlogPosting`. Other
  pages are a `WebPage`, and section, tag and category lists a
  `CollectionPage`. Posts outside `content/posts` need `type: posts`.
- Home profile: disclaimer heading level, avatar alt text and WebP sizes.
- Home posts: heading levels, image alt text and eager first image.

## [0.4.3] - 2026-12-12

Hugo 0.146.0 or later is still required. Dart Sass is now required only for
sites that customize the styles of the theme or use the `style` shortcode.

### Added

- Featured image caption: `featuredImageCaption` in the front matter of a
  post shows a caption under its featured image, in inline Markdown, for
  example the credit of a photo with links to the photographer and the
  source. The featured image is now a `<figure>` with the caption as its
  `<figcaption>`; the class `featured-image` is unchanged
  ([#1135](https://github.com/dillonzq/LoveIt/issues/1135)).
- The site author is one `Person` in the structured data: the WebSite and
  every post by `params.author.name` name it with the same `@id` (the root
  URL of the site with `#person`), with `params.author.link` as its `url`
  and the new optional `params.author.jobTitle` and `params.author.sameAs`
  (the profile URLs of the author, such as GitHub, LinkedIn or Mastodon).
  Another author, in `params.authors` (see below) or not, has a `Person` of
  its own. Pages also get a `<link rel="author">` to the absolute URL of the
  link of each author that has one.
- Remark42 comments: `type = "remark42"` with the `host` of a self-hosted
  [Remark42](https://remark42.com/) server (1.17.0 or later) loads
  `web/embed.mjs` from that server and shows the comments of the page, kept by its permalink. The
  comments follow the light or dark theme of the site, also when it switches,
  and are shown in the language of the page when Remark42 has a translation
  for it. `siteId` (`remark` by default), `locale`, `maxShownComments`,
  `showEmailSubscription`, `showRssSubscription`, `simpleView` and `noFooter`
  set the options of the widget. A `host` that is not the http(s) URL of a
  server prints a build warning and shows no comments.
- Comentario comments: with `params.page.comment.comentario` and the `url`
  of a self-hosted [Comentario](https://comentario.app/) server, the theme
  loads `comentario.js` from that server and shows the comments of the page
  in a `<comentario-comments>` element. The comments follow the light or
  dark theme of the site (switching without a reload needs Comentario 3.18.0
  or later), use the fonts of the theme unless `noFonts = false`, and take
  `lang`, `maxLevel`, `liveUpdate` and `cssOverride` options. A `url` that is
  not the http(s) URL of a server prints a build warning and shows no
  comments.
- The [Twikoo](https://twikoo.js.org/) comment system, under
  `params.page.comment.twikoo` or the `comment.twikoo` front matter of a page.
  `envId` is the URL of a Twikoo server, or the ID of a Tencent CloudBase
  environment, for which the build with the CloudBase SDK is loaded. The
  Twikoo 2.0.20 client is bundled in `assets/lib/twikoo` and listed in the CDN
  data files. The client is shown in the language of the page when Twikoo has
  a translation for it and in English otherwise; `lang` chooses another one.
  The theme gives the comment box and icon buttons of Twikoo the names that
  screen readers need. `pageview = true` shows the page views of a post, counted by the Twikoo
  server, in its post meta. The count appears once it loads, and stays hidden
  if it cannot be loaded and on `localhost`, where Twikoo counts no views.
- Page views and comment counts from Waline: `pageview = true` and
  `comment = true` under `params.page.comment.waline` show the page views and
  the number of comments of a post in its post meta; the comment count links
  to the comments. Each count appears once it loads, and stays hidden if it
  cannot be loaded. The comment count mirrors the total that the Waline widget
  shows, changes when that total does, and is hidden while the widget reloads
  its comments. Page views are counted while `pageview` is on, on posts, by
  the decoded path of the page, as Valine stored them: a Waline server that
  keeps the `Counter` table of Valine (in LeanCloud, or migrated with the
  comments) continues the counts of pages whose stored URLs match these paths,
  also outside ASCII, and the comments of a page carry over the same way. A
  page visited at `.../index.html` is counted under that path, where Valine
  dropped `index.html`.
- `canonicalURL` in the front matter of a regular page that duplicates
  another, such as a post first published elsewhere: the http(s) URL of the
  original replaces the permalink of the page in `<link rel="canonical">`,
  `og:url` and the `url` and `mainEntityOfPage` of the structured data, and
  the page and its hreflang links are left out of the sitemap. A post shows
  "Originally published at" with a link to the original under its title,
  unless `linkToCanonical = false` in `params.page` or the front matter.
  GoatCounter counts the page under its own path by default, instead of the
  canonical one; a `path` set by the site in `window.goatcounter` still
  applies. An empty value keeps the permalink. A value that is not the
  http(s) URL of a page on a domain name (not an IP address, with no user or
  fragment, Punycode for an internationalized domain name and the other
  non-ASCII characters percent-encoded), or a nonempty value on the home
  page, a section or a taxonomy, prints a build warning
  (`loveit-canonical-url`) and the permalink is used.
- A `value` field in `assets/data/deprecations.yml` deprecates a single value
  of an option; its warning ID ends with the value, for example
  `loveit-deprecated-params-search-type-lunr`.
- `hiddenFromSearchEngines` in the front matter of a page, or in
  `params.page` for every page, gives the page a
  `<meta name="robots" content="noindex">` tag and leaves it out of
  `sitemap.xml`, both its own entry and the `hreflang` alternates of its
  translations.
- `widths` and `sizes` under `params.image` set the widths of the WebP copies
  in the `srcset` of content images and their `sizes` attribute for the whole
  site ([#1112]). Markdown images, the `image` shortcode and featured images
  use them; the header logo, the home page avatar and author avatars keep
  their own. The `sizes` of the content column stay the default, and
  `widths = []` turns the copies off.
- Several authors of a post: `authors` in the front matter, such as
  `authors: [alice, bob]`, replaces `author`, and the post meta shows the
  authors separated by commas, like the tags. The new `params.authors`
  configures the other authors of the site once, with the options of
  `params.author` except `email`: `[params.authors.alice]` with `name`,
  `link`, `avatar`, `jobTitle` and `sameAs`. A post sets `author` or each
  value of `authors` to the key of an author (in any case), the name of the
  site author or the name of an author of `params.authors`; the post shows
  the link and the avatar of that author, and its structured data a
  `Person` with the `@id` of the root URL with `#person-<key>`, the same on
  every post. Several authors are a list of `Person` in the structured data
  and one `<link rel="author">` each. With an `authors` taxonomy, an author
  without a link links to its term page. `author` stays one author: a list
  in it warns (`loveit-author-list`) and is shown as before.
- `params.app.themeColorDark` is the color of the browser interface, such as
  the status bar of a phone, in the dark theme. It is `#1b1c20` by default,
  the color of the header, and `themeColor` now applies to the light theme
  only; set `themeColorDark = ""` to keep one color in both themes
  ([#702](https://github.com/dillonzq/LoveIt/issues/702)).

### Changed

- Content images get WebP copies 480, 768, 1024, 1440 and 1920 pixels wide
  instead of one at 800 pixels, so phones load a small copy and wide or
  high-density screens a sharp one ([#1112]). The largest width caps the
  copies: an image wider than it no longer lists the original file in
  `srcset`. The `src` is the widest copy of at most 1024 pixels (the narrowest
  copy when all are wider) instead of the original file; lightGallery still
  opens the original. The cap and the `src` also apply to the home page avatar
  and author avatars, which keep their own widths: an avatar wider than its
  largest width no longer lists its original file either. A build makes up to
  five copies per image instead of one, so a build without Hugo's resource
  cache (`resources/_gen` by default) takes noticeably longer; later builds
  reuse the cached copies. `widths = [480, 768, 1024]` under `params.image`
  builds faster, but images are less sharp on high-density screens.
  `widths = [800]` makes a single copy again, but without the original file in
  `srcset`, so browsers load images wider than 800 pixels as an 800 pixels wide
  copy; add a larger width to keep them sharp on wide or high-density screens.
- Third-party libraries are served from the site by default:
  `params.cdn.data` defaults to `""` instead of `"jsdelivr.yml"`, in the theme
  and in the example site, so pages load the library files bundled with the
  theme (Font Awesome, KaTeX, Mermaid, the comment system clients, ...) and
  no library from a CDN. Set `data = "jsdelivr.yml"` (or another file in
  `assets/data/cdn/`) under `[params.cdn]` to load them from a CDN again.
- A site that keeps the theme styles builds without Dart Sass. The theme
  ships its stylesheet compiled (`assets/css/dist`) and uses it unless the
  site changes the Sass sources: an `assets/css/_override.scss` or
  `assets/css/_custom.scss` with more than comments (a `/*! */` comment
  counts, as Sass keeps it), another `.scss` or
  `.sass` file under `assets/css`, or a file under
  `assets/lib/modern-normalize`. Then Hugo compiles the styles with Dart Sass
  as before, and if Dart Sass is missing, the error lists these files. The
  compiled stylesheet of such a site is published as
  `css/style.custom.min.css` instead of `css/style.min.css`. The `style`
  shortcode still needs Dart Sass.
- The dark style of APlayer is plain CSS: `assets/lib/aplayer/dark.scss` is
  replaced by `dark.css`, which Hugo minifies, and a development build no
  longer publishes a source map of it. A site that overrides the `.scss` file
  needs to override the `.css` file instead.
- The theme script loads the code of an optional feature only on the pages
  that use it. `js/theme.js` holds the core and the features most pages use
  (search, code blocks, the TOC); lightGallery, KaTeX, Mermaid, ECharts,
  TypeIt, Mapbox, Cookie Consent and each comment system are modules of their
  own under `js/features/`, which `js/theme.js` imports with `import()` when
  the page uses the feature; a `<link rel="modulepreload">` lets the module
  download beside `js/theme.js`. `js/theme.js` of the example site shrinks from
  34.6 KB (12.2 KB gzip) to 20.1 KB (7.1 KB gzip). With `params.fingerprint`,
  the module files carry an MD5 hash in their names: `import()` checks no
  integrity, so the hash serves the cache only. A site with its own copy of
  `layouts/_partials/assets.html` updates it from the theme: an older copy
  builds `js/theme.js` without the module URLs (`LOVEIT_MODULES`), and every
  optional feature then fails to start with an error in the console.
- lightGallery (its scripts and style) loads only on pages whose content links
  an image to the gallery, instead of on every page where `lightgallery` is
  on, such as the home page, whose summaries never opened the gallery. Sharer.js loads only on pages
  with share buttons instead of on every page where `share.enable` is on, such
  as the home page and lists. A site's own render hook or template that writes
  `<a class="lightgallery">` sets
  `.Page.Store.SetInMap "contentAssets" "lightgallery" true`, as the theme's
  image render hook does (see `docs/development.md`).
- Code blocks hide their line numbers by default: `lineNos` under
  `params.page.code` defaults to `false` instead of `true`, in the theme and
  in the example site. Readers can still show them with the button in the
  header of a code block. Set `lineNos = true` under `[params.page.code]`
  to show them on page load again, `lineNos: true` under `code` in the
  front matter of a page, or `{lineNos=true}` on a single code block.
- A page shows one comment system, the one that the new
  `params.page.comment.type` names (`"giscus"`, `"waline"`, ...), with the
  options in its section; the sections of other comment systems are not used.
  The front matter of a page can choose another one with `comment.type`.
  Before, each comment system had an `enable` of its own, and a page showed
  every one that was on, one under the other. Set `type` to the comment
  system you use. Until 0.5.0, a page without a `type` shows the first comment
  system with `enable` on (those turned on in its front matter first, then in
  the order of the theme configuration), and the build warns when several are
  on. A page without a comment system no longer has an empty comments section
  or the button that scrolls to it.
- The default search engine is Fuse.js: `params.search.type` defaults to
  `"fuse"` instead of `"lunr"`. Sites that enable search without setting
  `type` now load Fuse.js, which searches the same `index.json` in the
  browser, needs no language library, and reads the `[params.search.fuse]`
  options.
- `params.search.fuse.ignoreLocation` defaults to `true`, so Fuse.js finds a
  word anywhere in the content of a page instead of only near its start, as
  Lunr.js did. Set it to `false` to restore the earlier ranking.
- Waline comments take the colors of the theme in place of the green and grays
  of Waline: links, buttons and badges use the link colors of the theme, and
  text, backgrounds and borders follow its light and dark colors. Dates, word
  counts, the sort order and other secondary text, and the submit button, the
  editor placeholder and the notice on a comment awaiting moderation, now keep
  at least 4.5:1 contrast in both themes, with the default colors and with
  other colors set as opaque values in the SCSS variables. Where a color is a
  CSS variable (`var()`) or translucent, its contrast cannot be computed at
  build time, and the text keeps the colors of the site, on the page
  background. Sites that set `--waline-*` custom properties on `:root` or
  `body` need to set them on `#waline` and `[theme=dark] #waline` instead, in
  `assets/css/_custom.scss`. The editor and the nickname, email and website
  fields show a focus outline in the link color.
- Waline is upgraded to 3.16.3 in `assets/lib/waline` and the CDN data files.
  It names its edit and delete buttons for screen readers, makes the sort
  order, reactions and star rating usable from the keyboard, ignores a second
  click on the submit button while a comment is sent, and fixes a crash when
  a required field is not shown.
- DOMPurify, which sanitizes the replies of Mastodon comments, is upgraded to
  3.5.1 in `assets/lib/dompurify` and the CDN data files. It fixes several
  ways to get a template expression past `SAFE_FOR_TEMPLATES` and hardens
  `IN_PLACE` sanitization; neither option is used by the theme, so the
  replies are kept as before.
- Outside the `production` environment, such as a staging build with
  `hugo --environment staging`, every page and alias redirect has
  `<meta name="robots" content="noindex, nofollow">`, so search engines that
  crawl a preview deployment keep it out of their results. `robots.txt` still
  lets them crawl it, so that they can read the tag, and does not link the
  sitemap. Deploy only `production` builds, Hugo's default for `hugo`, as the
  public site, and protect previews with a password on the host when even
  their URLs and files such as images must stay private.
- The obsolete `<meta name="robots" content="noodp">` is gone: in the
  `production` environment, pages that search engines may index have no
  robots meta tag.
- Alias redirects are rendered by the `layouts/alias.html` of the theme,
  which adds the robots meta tag above; a `layouts/alias.html` in your
  project still takes precedence.
- The repository locks Hugo 0.171.0 (standard edition) for development and
  CI; the minimum supported version is unchanged. Image processing checks the
  Hugo version before `hugo.IsExtended`, which Hugo 0.171.0 deprecates.
- An author of a post other than the site author, without a link of its
  own, has no link in the post meta: it showed the link of the site author,
  or the home page. Only the site author falls back to the home page. Add
  the author to `params.authors` with its `link` to link it.
- The dark theme has more contrast: the page is darker (`#131417`, before
  `#292a2d`), and text (`#dcdce3`), secondary text (`#a9a9b4`) and borders
  are lighter. On the page, text has 13.5:1 contrast (before 8.7:1), and
  secondary text and links at least 7:1. The header, code blocks, ECharts
  and the search results are now lighter than the page instead of about as
  dark, so they stand out from it. To restore the earlier base colors, set
  the `-dark` variables of `assets/css/_variables.scss` in
  `assets/css/_override.scss`. Shades made from them, such as the headers of
  code blocks and of the table of contents, stay lighter than before.
- The page sets `color-scheme`, so scrollbars, form controls and other parts
  that the browser draws are dark in the dark theme. SVG images that use
  `prefers-color-scheme` follow the theme of the site in browsers that
  support it.
- Pages are printed in the light theme, also while the site is dark.
- The AngelList social link is now Wellfound, the new name of the service, and
  links to `wellfound.com`: set `params.social.Wellfound`. The old
  `params.social.Angellist` shows the same link.

### Deprecated

- `params.page.comment.<name>.enable` of each comment system, and
  `comment.<name>.enable` in the front matter. Each warns until 0.5.0; set
  `params.page.comment.type = "<name>"` (or `comment.type: <name>` in the
  front matter) instead. A page that hides a comment system with
  `comment.<name>.enable: false` keeps it hidden until then; remove it, and
  set `comment: false` where the page should have no comments, or
  `comment.type` to show another comment system. For Valine, Facebook
  comments and Commento, which are removed, set the type to another comment
  system.
- `params.search.type = "lunr"`. It searches with Fuse.js and warns until
  0.5.0. Set it to `"fuse"`, or remove it where the inherited type is Fuse.js
  (a language-level `type` otherwise falls back to the site-level one); or
  choose `"algolia"` or `"pagefind"`.
- `params.app.iconColor` and `params.app.tileColor`, which have no effect
  anymore (see "Removed"). Each warns until 0.5.0; remove them.
- `authorLink` and `authorAvatar` in the front matter, and
  `params.page.authorLink` and `params.page.authorAvatar`. Each warns until
  0.5.0; add the author to `params.authors` with its `link` and `avatar`, and
  set `author` to its key. Until then, `authorLink` (also from `params.page`)
  and `authorAvatar` of the front matter are still the link and the avatar of
  the one author of a page, and are ignored on a page with `authors`;
  `params.page.authorAvatar` has no effect, as before.

### Removed

- The Skype and Vine social links, because both services shut down.
  `params.social.Skype` and `params.social.Vine` show no link and warn until
  0.5.0; remove them.
- The Valine comment system: LeanCloud, which stores its comments, shuts down
  on January 12, 2027. A page with `type = "valine"` shows no comments and no
  page views, and the build warns (`loveit-comment-valine`). Export your
  comments before that date and set `params.page.comment.type` to another
  comment system; Twikoo and Waline can import the comments of Valine. Its
  files (`assets/lib/valine`, with the emoji data), the `valineJS` entry of
  the CDN data files and the `valineLang` and `valinePlaceholder` translation
  keys are gone. Sites that override these keys or reference those files need
  to drop them.
- Facebook comments: Meta discontinued the
  [Comments plugin](https://developers.facebook.com/docs/plugins/comments/)
  on February 10, 2026, and it shows nothing on other websites since then. A
  page with `type = "facebook"` shows no comments, and the build warns
  (`loveit-comment-facebook`). Set `params.page.comment.type`, and
  `comment.type` in the front matter of pages that set it to `facebook`, to
  another comment system. The options under `params.page.comment.facebook`
  and the `facebookLanguageCode` translation key are gone; sites that set
  them need to drop them.
- The Commento comment system: commento.io, whose script the theme loaded,
  no longer provides the service. A page with `type = "commento"` shows no
  comments, and the build warns (`loveit-comment-commento`). Set
  `params.page.comment.type`, and `comment.type` in the front matter of pages
  that set it to `commento`, to another comment system; Comentario and
  Remark42 can import the comments of Commento.
- The icons of discontinued browsers and Windows tiles: pages no longer have
  the `mask-icon` link to `safari-pinned-tab.svg`, as pinned tabs of Safari
  show the favicon, and the `msapplication-TileColor` meta tag, which only
  Internet Explorer and the legacy Edge read. `safari-pinned-tab.svg`,
  `browserconfig.xml` and `mstile-*.png` under `static/` of a site are not
  needed anymore.
- Lunr.js, with its language files, the Japanese and Thai segmenters and the
  Chinese segmentit build (`assets/lib/lunr`), the `lunrJS` entry of the CDN
  data files and the `lunrLanguageCode`, `lunrLanguageLib` and
  `lunrSegmentitLib` translation keys. Sites that override these keys or
  reference those files need to drop them.
- The rules of `robots.txt` that blocked a list of crawlers by name
  (UptimeRobot, AhrefsBot, MJ12bot and others). Many of the names were
  outdated, and blocking UptimeRobot could stop the uptime monitoring of the
  site itself. The default `robots.txt` now allows all crawlers in the
  `production` environment; to keep blocking some of them, copy
  `layouts/robots.txt` of the theme to your project and add the rules there.
- The source maps of the bundled Mermaid and DOMPurify
  (`assets/lib/mermaid/mermaid.min.js.map` and
  `assets/lib/dompurify/purify.min.js.map`). The Mermaid map, about 19 MB,
  was published with every site that serves Mermaid from the theme, although
  the script does not link it. The theme no longer publishes a `.map` file
  found next to a local script or style, including those of
  `params.page.library`; to publish one, put it under `static/`.

### Fixed

- The SlideShare social link is named `Slideshare` in the configuration that
  the theme ships and documents, which said `Slidershare`. That name never
  worked; sites that copied it need to rename it. The link now goes to
  `www.slideshare.net`.
- The TikTok social link goes to the profile of `params.social.TikTok`, the
  user name without the `@`, instead of to the TikTok home page.
- giscus comments without a `lang` are shown in the language of the page:
  they read the `valineLang` translation key instead of `giscusLang`, so
  German, Spanish, French, Korean, Russian and other pages showed them in
  English.
- Hugo 0.172.0 and later warn that section, taxonomy and posts RSS pages read
  the title from `.Params.title`, so a site built with `--panicOnWarning`
  fails when a section or taxonomy sets `title` in its `_index.md`. These
  pages now read `.Title`; a page without an `_index.md` still shows the
  translated name of its section or taxonomy. Likewise, the `Description`
  meta tag reads `.Description` instead of the `description` page param,
  which Hugo deprecates as well
  ([#1164](https://github.com/dillonzq/LoveIt/issues/1164)).
- A relative `params.author.link`, such as `about/`, links the same page from
  every page: the author link of the post byline and of the footer resolve it
  against `baseURL`, not against the page that shows it. A relative
  `authorLink` in the front matter still resolves against its page.
- `index.json` no longer publishes the content of every page when search is
  off (`params.search.enable = false`, the default) or uses Pagefind, which
  builds its own index: it is an empty array `[]` then, also for a language
  that turns search off. Fuse.js, the deprecated `"lunr"` and Algolia still
  get the full index. Likewise, only the pages of a language whose search is
  on with Pagefind are marked for Pagefind (`data-pagefind-body`), so one
  Pagefind run over a multilingual site leaves out the languages that turn
  search off or use another engine.
- `comment: true` in the front matter of a page shows the comments of the
  site on the page. It read the `params.comment` section of LoveIt 0.1, which
  current configurations do not have, and showed no comments.
- `sitemap.xml` has no entry for a page with `sitemap.disable: true`, as in
  Hugo; the page can still appear as an `hreflang` alternate of its
  translations. Pages that are not rendered (`build.render: never`) no
  longer add entries with an empty URL.
- The `Sitemap` line of `robots.txt` linked a file that does not exist when
  the default language is served in a subdirectory, such as
  `https://example.org/en/sitemap.xml` for
  `baseURL = "https://example.org/project/"`, or when the sitemap has another
  `filename`.
- The Pinterest, VK, Buffer, Weibo and Douban share buttons and the RSS feeds
  give the featured image as an absolute URL, instead of the `featuredImage`
  value as written (feeds made it relative to the site root, which missed page
  bundle images and the path of `baseURL`). A page resource or a file under
  `assets/` is published and linked by its permalink. Any other path, a file
  under `static/`, points where Hugo publishes it, under `baseURL`, with or
  without a leading `/` and whatever `canonifyURLs` and `relativeURLs` do to
  the page's own links; a path that already starts with the path of `baseURL`
  is kept. The query and fragment of a path are kept. A scheme-relative URL
  gets the scheme of `baseURL`. A `featured-image` page resource, which the
  page shows, is used in place of `featuredImage`, and the share buttons also
  use a `featuredImage` set in `params.page`, as the page does.
- The Buffer share button and the `twitter:site` tag use the X account of
  `params.social.X`, or of the old `Twitter` key when `X` has no account,
  instead of reading only `Twitter`. An account given as a map gives its
  `id`: `twitter:site` left such an account out, and the Weibo button sent
  the whole map. A numeric Weibo ID from a JSON configuration keeps its
  digits instead of being written in scientific notation.
- The documentation gives Waline server 1.27.1, the first with the `/api`
  routes that the bundled Waline 3 client calls, as the minimum version
  instead of 1.27.0.
- Markdown tables on narrow screens no longer break inline code mid-word or
  crush prose description columns to a few characters wide: short single-token
  inline code stays on one line, dotted and underscored identifiers break at
  `.` and `_`, short headers keep CJK words intact, prose columns keep a
  readable minimum width on phones, and `.table-wrapper` is keyboard-focusable
  for horizontal scrolling.
- The dark style of APlayer no longer has a source map: it held the absolute
  path of the site on the build machine. Hugo does not delete files it no
  longer writes, so the maps of earlier builds stay in the destination
  directory (`public/` by default): after upgrading, build into an empty
  directory, or delete the `.map` files under its `lib/` directory and those
  next to the files of `params.page.library`.
- The `publisher` of the structured data of a post has the name of the
  author (or of `params.page.seo.publisher.name` when it is set), not an
  empty name: the empty default of `seo.publisher.name` replaced it.
- In the `auto` mode, a change of the color scheme of the system applies to
  the whole page: ECharts, Mermaid and Mapbox and the giscus and utterances
  comments kept the earlier theme until the page was reloaded.
- Going back to a page that the browser kept in its back/forward cache shows
  it in the theme chosen since, and choosing a theme also applies to the
  other open tabs of the site.
- The theme applies and can be switched in browsers that block site data,
  where every page was shown in the light theme.
- giscus keeps its reactions when the theme switches.
- The cursor of the `typeit` shortcode has the secondary text color, as
  intended, instead of the text color.
- In the dark theme, the name of the artist of the current song of a music
  list has at least 4.5:1 contrast, and the preview of Gitalk is readable.

## [0.4.2] - 2026-11-28

Hugo 0.146.0 or later and Dart Sass are still required.

### Added

- Line wrapping for code blocks, and two buttons in the code block header that
  let readers show or hide the line numbers and wrap or unwrap long lines; a
  highlighted button means the feature is on. `lineNos` (on by default) and
  `wrap` (off by default) under `params.page.code`, the `code` front matter
  of a page, or the options of a code block (`{lineNos=false wrap=true}`)
  set the initial state.
- A footnote, or the reference in the text that links to it, is outlined and
  highlighted after a link jumps to it. The outline animates in briefly unless
  reduced motion is preferred ([#993]).
- The "Read More" link of each post summary names its post: screen readers
  hear a localized label such as "Read More: Post title", and search engines
  see the title in visually hidden link text.
- A build warning, printed once per build, when the site configuration uses a
  deprecated option. Each warning names the version that removes the option
  and links to the
  [Deprecated Options](https://hugoloveit.com/theme-documentation-basics/#deprecated-options)
  section of the documentation. Builds with `--panicOnWarning` fail; add the
  ID shown in the warning to `ignoreLogs` to silence it.
- `params.page.fontawesomeCSS` (`"auto"` by default, or `true` / `false`)
  controls when the Font Awesome stylesheet and webfonts load.
- Keyboard shortcuts for search: `/` (outside text fields) and `Ctrl+K` or
  `⌘K` open it. Arrow keys move through the results, `Enter` opens one
  (`Ctrl`/`⌘`/`Shift+Enter` or a middle click opens it in a new tab), and
  `Esc` closes search and returns focus to where it was. Visitors can turn
  off the `/` shortcut with a checkbox below the search results; the choice
  is remembered in the browser.
- An author avatar in the post meta of posts and post summaries, in place of
  the user icon, and in the author of the structured data. Set
  `params.author.avatar` for the site author, or `authorAvatar` in front
  matter for a post ([#977]). Posts that name another `author` only show the
  avatar from their own `authorAvatar`.
- Pages with the `markdown` output format link their Markdown version in the
  head with `<link rel="alternate" type="text/markdown">` ([#1115]). A default
  [llms.txt](https://llmstxt.org/) template lists the pages of the site by
  section, linked to their Markdown versions. Define the `llms` output format
  and add it to the outputs of `home` to publish it; every page then links it
  with `<link rel="describedby">`. A site whose configuration still sets
  `suffixes = ["md"]` for `text/plain` (from the example of earlier versions)
  should remove that and the `MarkDown` output format, and use Hugo's built-in
  `markdown` format, before adding `llms`. See
  [Markdown Output and llms.txt](https://hugoloveit.com/theme-documentation-basics/#llms-txt).
- Mastodon comments: with `params.page.comment.mastodon` and the URL of a
  post in the page's front matter (`comment.mastodon.url`), the public
  replies to that post on Mastodon or another Fediverse server with the
  Mastodon API are shown as the comments of the page ([#981]). Visitors
  comment by replying to the post from their own account. The replies load
  when the comments come into view and are sanitized with DOMPurify 3.4.18,
  which is bundled in `assets/lib/dompurify` (MPL-2.0 OR Apache-2.0) and
  listed in the CDN data files.

### Changed

- The microdata `itemtype` of post summaries and the footer uses
  `https://schema.org`.
- Heading anchor links are built into the page by a Markdown render hook
  (`_markup/render-heading.html`) instead of being added by JavaScript, so
  they work without JavaScript. Each link is named by its heading for screen
  readers, and the `#` or `|` mark is no longer read as part of the heading.
  Feeds have no anchor links. Headings no longer get the `headerLink` class;
  custom CSS or scripts that use it can select `.single .content > h2`
  (and other levels) instead. A site with its own `render-heading` hook keeps
  it and gets no anchor links.
- The `<meta name="referrer">` tag defaults to `strict-origin-when-cross-origin`
  instead of `no-referrer`: requests to your own origin carry the full URL,
  cross-origin requests (including other subdomains) carry only your origin,
  and HTTPS-to-HTTP requests carry none. Set `referrerPolicy = "no-referrer"`
  in `[params.security]` to keep the old behaviour. Unknown values fall back
  to the default with a build warning.
- Mermaid diagrams render with `securityLevel` `strict` instead of `loose`,
  which disables `click` interactions and restricts HTML in labels. Set
  `mermaidSecurityLevel = "loose"` (exactly) in `[params.security]` if you
  trust your diagram sources and need these features. Invalid values produce
  a build warning and fall back to `strict`.
- Mermaid diagrams, from `mermaid` code blocks and the `mermaid` shortcode,
  are rendered with [Pele](https://pele.run) 1.13.0 instead of Mermaid
  ([#1120]). The script is about 83% smaller than Mermaid's, diagrams draw
  several times faster and are laid out again for narrow screens, and
  switching between light and dark only changes their colors. Diagrams
  shrunk to fit get zoom buttons named in the page language. Pele has its own
  layout and style, has no HTML labels, ignores JavaScript `click` callbacks
  and Mermaid themes, and typesets `$$...$$` in labels only on pages that load
  KaTeX. To keep Mermaid 12.3.0, set `renderer = "mermaid"` in
  `[params.page.mermaid]`, or `mermaid.renderer` in the front matter of a
  page. Sites with `mermaidSecurityLevel = "loose"` get a build warning until
  they choose the Mermaid renderer. Unknown renderers warn and use Pele.
  Custom code that called the `mermaid` global on diagram pages must also
  choose the Mermaid renderer.
- The theme's own icons (header, footer, social links, post meta, share
  buttons, admonitions, code blocks, task lists) are inline SVG rendered at
  build time, so pages no longer fetch icon files at runtime. Decorative icons
  are hidden from assistive technology; icon-only social links are named by
  their title. Task list checkboxes are named "Checked" or "Unchecked" in
  the page language.
- Font Awesome's stylesheet and webfonts load only on pages whose content uses
  the `:(fa…):` syntax or Font Awesome classes, or whose configured HTML still
  does (menu and title `pre`/`post` icons are inlined when the theme has them).
  Sites whose own layouts use Font Awesome classes should set
  `params.page.fontawesomeCSS = true`.
- Sites that override templates or styles: `_partials/plugin/icon.html` keeps
  its `Class`, `Src`, `Simpleicons` and `Prefix` options and adds `Label`;
  icons are `<svg class="icon …">` instead of `<i>`, so CSS that targets
  `i.icon` or `i.details-icon` should drop the `i`. Remote `Src` icons render
  as `<img>`.
- Images use Hugo's image processing instead of lazysizes ([#974]). Markdown
  images, the `image` shortcode, featured images and the home page avatar
  found in the page bundle or under `assets/` get `width` and `height`, which
  keep the page from shifting while they load, and JPEG, PNG and WebP images
  get a `srcset` with a WebP copy up to 800 pixels wide and `sizes`. The
  original file stays the `src`, the last `srcset` candidate when it is
  wider, and the lightGallery full-size image. Images are rotated as their
  Exif orientation says. Before Hugo 0.155.0, PNG and WebP images keep
  the original file so the browser can apply its orientation. GIF, BMP
  and TIFF images, animated PNG and WebP images and images Hugo cannot
  decode only get their size; SVG, files under `static/` and remote URLs are
  used as they are. The home page avatar can also be a resource of the home
  page bundle. WebP copies need the extended edition of Hugo before 0.153.0,
  and browsers without WebP support (Safari 13 and older) cannot show them.
  The first cold build of a site takes longer while Hugo makes the copies;
  later builds reuse them from `resources/_gen`.
- The featured image of a post and the home page avatar load with
  `fetchpriority="high"`; the header logo loads normally; other images use
  native lazy loading (`loading="lazy"` and `decoding="async"`) instead of a
  placeholder that JavaScript replaced. The featured image of a post now has
  `width` and `height` too. Without a `src_s`, the lightGallery thumbnail of a
  processed image is its smallest WebP copy.
- The `image` shortcode fills in a missing `width` or `height` from the
  image's aspect ratio when the other one is a number.
- Search is a native modal `<dialog>` with an ARIA combobox and listbox
  instead of autocomplete.js, and keeps the look of the inline header search.
  On desktop, the search button grows into the search field in the header
  and the results drop down below it; on mobile, the search field at the top
  of the menu slides up into the header. Screen readers hear the number of
  results. All four engines (Lunr.js, Fuse.js, Algolia, Pagefind) and every
  `params.search` option work as before. Sites that override
  `_partials/header.html` or style the old `#search-*-desktop`,
  `#search-*-mobile` or `.search-dropdown` elements need to follow the new
  markup in `_partials/header.html` and `_partials/search.html`.
- The page title entrance, the auto-hiding header, the fixed buttons and the
  copy feedback of code blocks use the theme's own CSS instead of animate.css.
  With reduced motion, page titles and copied code no longer animate.
- The copy button of code blocks uses the Clipboard API, and falls back to
  `document.execCommand("copy")` where the API is missing or refused, such as
  on pages served over plain HTTP. The button turns green when the code is
  copied. When copying fails, it turns red and the code is left selected so it
  can be copied by hand. Screen readers announce the result.
- The copy control and the code title that expands or collapses a code block
  are `<button>` elements, so keyboard users can reach them. The code title
  reports its state with `aria-expanded`. Sites that override
  `_partials/plugin/code-block.html` should compare it with the new one.
- The theme script loads as a JavaScript module (`<script type="module">`)
  built for ES2020 instead of ES2015. Its source is split into a core
  (`assets/js/core.js`) and a module per feature under
  `assets/js/features/` (search, table of contents, code blocks,
  lightGallery, KaTeX, diagrams, ECharts, TypeIt, Mapbox, Cookie Consent and
  each comment system); a feature starts only on pages that use it, and Hugo
  still bundles them all into the one `js/theme.js` file. A feature that fails
  to start, for example because its library did not load, is reported in the
  browser console and no longer stops the features after it. The table of
  contents and the comments start with the other features instead of 100 ms
  later. Sites that override `assets/js/theme.js` should move their changes
  to the file of the feature they change.

### Deprecated

- `params.compatibility.polyfill`, `params.compatibility.objectFit` and
  `params.cdn.autocompleteJS`. None of them has any effect any more, because
  the Polyfill service, object-fit-images and autocomplete.js were removed.
  All three warn until 0.5.0; remove them from your configuration. Setting
  them to `false` or `""` does not warn.

### Removed

- The runtime loader for `data-svg-src` icons in `theme.js`.
- lazysizes, the `lazysizesJS` key of the CDN data files and
  `svg/loading.svg`. Images no longer get the `lazyload`, `lazyloading` and
  `lazyloaded` classes or `data-src`/`data-srcset` attributes; update custom
  styles or scripts that rely on them.
- autocomplete.js 0.38.1. `params.cdn.autocompleteJS` no longer has any
  effect.
- object-fit-images, the cdnjs Polyfill service, clipboard.js and animate.css:
  their bundled files, the `objectFitImagesJS`, `clipboardJS` and `animateCSS`
  entries of the CDN data files, `assets/data/polyfill.yml` and
  `_partials/plugin/compatibility.html`. Browsers supported by the theme
  provide `object-fit`, the Clipboard API and CSS animations natively.
  `params.compatibility.polyfill` and `params.compatibility.objectFit` no
  longer load anything and only print the deprecation warning; remove them.
  Your own CDN data files can drop the
  three entries. Template overrides that add `animate__*` classes or scripts
  that call `ClipboardJS` must load those libraries themselves.

### Fixed

- After the window is resized, the table of contents beside a post measures
  the page again for following the scroll, instead of keeping the
  measurements taken when the page loaded.
- With the Mermaid renderer and `mermaidSecurityLevel = "loose"`, `click`
  callbacks in diagrams run: they are bound after the diagram is
  inserted.
- Table of contents links and the share buttons at the end of a post are at
  least 24×24 CSS px, to meet WCAG 2.2 success criterion 2.5.8 (Target Size,
  Minimum). Each TOC entry is clickable across its whole line, and the share
  icons are spaced slightly further apart.
- On right-to-left pages, the desktop header menu keeps its order when the menu
  names use a left-to-right script, and no menu link breaks into pieces too
  small to tap.

## [0.4.1] - 2026-11-27

Hugo 0.146.0 or later and Dart Sass are still required.

### Added

- Share buttons for Bluesky ([#1066]), Email, Douban, Qzone, Pinboard and
  WordPress ([#1069]). All are off by default.
- A "Skip to main content" link as the first focusable element of every page
  ([#1082]).
- Support for `prefers-reduced-motion: reduce`: transitions and animations
  finish instantly and TypeIt shows its full text at once ([#1082]).
- Right-to-left languages: `<html>` gets a `dir` attribute from the language
  direction (or from the language code when none is configured), and the
  header, search, table of contents and fixed buttons are mirrored ([#1084]).
  Article content styles are not mirrored yet.
- A build warning when `params.cdn.data` names a CDN data file that does not
  exist, instead of silently using the bundled files ([#1059]).

### Changed

- The theme switch, search, menu toggle, share and Back controls are
  `<button>` elements with accessible names instead of
  `<a href="javascript:void(0)">`. The theme switch label shows the current
  mode. Sites that override `_partials/header.html`,
  `_partials/plugin/theme-switch.html`, `_partials/plugin/share.html`,
  `_partials/single/footer.html` or `404.html` should compare them with the
  new templates ([#1083]).
- The home page and its RSS feed list every regular page in the `posts`
  section whatever its `type`, plus pages in other sections whose `type` is
  `posts` or `post` ([#1087]).
- JSON-LD structured data is built with `dict` and `jsonify`. `@context` is
  now `https://schema.org`, the word count property is `wordCount`, and empty
  values are omitted ([#1086]).
- Bundled libraries and their CDN data files are upgraded:
  Apache ECharts 6.1.0 ([#1074]), algoliasearch 5.65.0 ([#1071]),
  Font Awesome Free 7.3.1 ([#1068]), Fuse.js 7.5.0 ([#1070]),
  Gitalk 1.8.0 ([#1072]), KaTeX 0.19.1 ([#1063]),
  lightGallery 3.0.0 ([#1075]), Mapbox GL JS 3.35.2 ([#1077]),
  Mermaid 12.3.0 ([#1064]), MetingJS 2.0.2 ([#1073]),
  sharer.js 0.5.4 ([#1066]), simple-icons 16.38.0 ([#1060]),
  Twemoji 17.0.3 ([#1062]), TypeIt 8.8.7 ([#1065]) and Waline 3.16.2 ([#1076]).
  Changes that authors may notice:
  - **Mermaid 12** uses the ELK layout and the `neo` look by default, so some
    diagrams are laid out and styled differently. Set `layout: dagre` and
    `look: classic` under `config:` in a diagram's front matter to get the
    previous rendering.
    The library file is about twice as large, but it only loads on pages that
    use Mermaid.
  - **ECharts 6** places the legend at the bottom by default and keeps axis
    labels inside the grid. Set `legend.top` or `grid.outerBoundsMode: 'none'`
    to get the previous layout.
  - **Mapbox GL JS 3** requires WebGL 2.
  - **lightGallery 3** draws its controls with inline SVG icons. It is still
    licensed under GPLv3 or a commercial license.
  - **Mermaid 12** and **TypeIt 8.8** need newer browsers than the previous
    versions.
- The repository locks Hugo 0.170.1 (standard edition) for development and
  CI; the minimum supported version is unchanged ([#1061]). Development tools,
  GitHub Actions and Dependabot updates are refreshed ([#1078], [#1079],
  [#1089]).
- Open Graph, Twitter Cards and JSON-LD pick a page's images in one order:
  its `seo.images`, its `images`, its featured image, a bundle image named
  like `*feature*`, `*cover*` or `*thumbnail*`, then the site's
  `params.page.seo.images`, `params.images` and `params.seo.image`. JSON-LD
  now includes a page's `images` and `featuredImage`, and the home page's
  JSON-LD image follows the same order. The theme provides
  `_partials/opengraph.html` and `_partials/twitter_cards.html` in place of
  Hugo's embedded templates; a site's own copies still take precedence
  ([#1101]).
- The comment system documentation warns that Gitalk 1.x publishes its
  `clientSecret` in any page with Gitalk enabled and sends it through a
  third-party CORS proxy, and recommends giscus for new sites. It says that
  the hosted Commento script the theme loads no longer serves Commento and
  that the theme cannot use a self-hosted Commento server, and that Valine
  is licensed under GPL-2.0-only and stores comments in LeanCloud, which
  shuts down on January 12, 2027. The options themselves are unchanged
  ([#1098]).

### Removed

- The `Pocket`, `Skype` and `Baidu` share options, because those services
  have shut down. Sites that still set them keep building; the options are
  ignored ([#1069]).
- The `cdnjs.yml` CDN data file, which lagged behind the bundled library
  versions. Sites with `params.cdn.data = "cdnjs.yml"` should switch to
  `jsdelivr.yml`, `jsdelivr.fastly.yml`, `jsdelivr.cloudflare.yml` or
  `unpkg.yml`, or keep their own copy in `assets/data/cdn/` ([#1059]).
- The lightGallery icon font files, which lightGallery 3 no longer uses
  ([#1075]).

### Fixed

- `robots.txt` no longer blocks `/css/`, `/js/` and `/images/`, so search
  engines can render pages and index images ([#1080]).
- External links used `rel="noopener noreffer"`; they now use
  `noopener noreferrer` ([#1081]).
- A long automatic table of contents stays within the viewport and scrolls
  ([#1085], [#963]).
- The copy button no longer adds a blank line between code lines, and code
  blocks in a language Chroma does not know (or with no language) get line
  numbers and code block styles ([#1088]).
- Posts in `content/posts/` with a custom `type` no longer disappear from the
  home page and its RSS feed ([#1087], [#863]).
- Every translation now defines every English key: the `DEPRECATED` version
  badge label in 21 languages, the Swedish "Todo" admonition title, the
  traditional Chinese giscus language and the Waline language for Bengali,
  Dutch and Ukrainian (English, which Waline uses for languages it does not
  support). `npm test` fails when a translation misses a key ([#1095]).
- `og:image` and `twitter:image` ignored `seo.images` and featured images
  set with `featuredImage`, and pointed at files under `assets/` that were
  never published. Local images are now published and get
  `og:image:width` and `og:image:height`, and SVG images, which social
  networks cannot show, are skipped. The example site no longer sets
  `params.images` to a missing `/logo.png` ([#1101], [#789]).
- Valine comment avatars have an empty `alt` attribute, including avatars
  added by pagination, replies and new comments, since the commenter's name
  is next to them ([#1096]).
- An SVG image in `params.page.seo.images` or the publisher logo no longer
  fails the build ([#1086]).
- `unpkg.yml` pointed at four files that do not exist on unpkg ([#1067]).
- Server-side (passthrough) math is styled correctly on Hugo 0.166.0 and
  later ([#1063]).

## [0.4.0] - 2026-11-16

0.4.0 ships everything merged since 0.3.1 and keeps Hugo 0.146.0 as the
minimum version. See
[Upgrade from 0.3.X](https://hugoloveit.com/theme-documentation-basics/#upgrade-from-0-3)
for the full upgrade guide.

### Added

- Fuse.js and Pagefind search engines ([#1026]).
- A Content-Security-Policy meta tag, configured with `[params.security]`
  ([#1028]).
- Render hooks for Markdown tables ([#1034]), blockquote alerts ([#1020]) and
  server-side math ([#1036]).
- A configurable Meting API for the `music` shortcode ([#1052]).
- Extra text below the subtitle of the home page profile ([#997]).
- A display name for `proto` code blocks ([#1038]).
- A new logo, wordmark and favicon set.

### Changed

- Hugo 0.146.0 or later is required; LoveIt 0.3.x supported Hugo 0.128.0 to
  0.145.0 ([#1012]).
- Dart Sass is required. The theme no longer compiles with LibSass and no
  longer ships prebuilt CSS.
- Templates follow Hugo's new template system and live in
  `layouts/_partials`, `layouts/_shortcodes` and `layouts/_markup`. Compare any
  templates your site overrides.
- The theme script is bundled with `js.Build` ([#1027]).
- The `admonition` shortcode is refactored ([#1019]).
- The bundled Waline client is v3, which requires a Waline server v1.27.0 or
  later ([#1053]).
- The polyfill loads from cdnjs instead of polyfill.io ([#1051]).

### Fixed

- Mermaid diagrams render when `hiddenFromHomePage` is false ([#1032]).
- The Discord server invite social link ([#1037]).
- Nested shortcodes, TypeIt, utterances and cached page content.

[Unreleased]: https://github.com/dillonzq/LoveIt/compare/v0.4.5...HEAD
[0.4.5]: https://github.com/dillonzq/LoveIt/compare/v0.4.4...v0.4.5
[0.4.4]: https://github.com/dillonzq/LoveIt/compare/v0.4.3...v0.4.4
[0.4.3]: https://github.com/dillonzq/LoveIt/compare/v0.4.2...v0.4.3
[0.4.2]: https://github.com/dillonzq/LoveIt/compare/v0.4.1...v0.4.2
[0.4.1]: https://github.com/dillonzq/LoveIt/compare/v0.4.0...v0.4.1
[0.4.0]: https://github.com/dillonzq/LoveIt/compare/v0.3.1...v0.4.0

[#789]: https://github.com/dillonzq/LoveIt/issues/789
[#863]: https://github.com/dillonzq/LoveIt/issues/863
[#963]: https://github.com/dillonzq/LoveIt/issues/963
[#974]: https://github.com/dillonzq/LoveIt/issues/974
[#977]: https://github.com/dillonzq/LoveIt/issues/977
[#981]: https://github.com/dillonzq/LoveIt/issues/981
[#993]: https://github.com/dillonzq/LoveIt/issues/993
[#997]: https://github.com/dillonzq/LoveIt/pull/997
[#1012]: https://github.com/dillonzq/LoveIt/pull/1012
[#1019]: https://github.com/dillonzq/LoveIt/pull/1019
[#1020]: https://github.com/dillonzq/LoveIt/pull/1020
[#1026]: https://github.com/dillonzq/LoveIt/pull/1026
[#1027]: https://github.com/dillonzq/LoveIt/pull/1027
[#1028]: https://github.com/dillonzq/LoveIt/pull/1028
[#1032]: https://github.com/dillonzq/LoveIt/pull/1032
[#1034]: https://github.com/dillonzq/LoveIt/pull/1034
[#1036]: https://github.com/dillonzq/LoveIt/pull/1036
[#1037]: https://github.com/dillonzq/LoveIt/pull/1037
[#1038]: https://github.com/dillonzq/LoveIt/pull/1038
[#1051]: https://github.com/dillonzq/LoveIt/pull/1051
[#1052]: https://github.com/dillonzq/LoveIt/pull/1052
[#1053]: https://github.com/dillonzq/LoveIt/pull/1053
[#1059]: https://github.com/dillonzq/LoveIt/pull/1059
[#1060]: https://github.com/dillonzq/LoveIt/pull/1060
[#1061]: https://github.com/dillonzq/LoveIt/pull/1061
[#1062]: https://github.com/dillonzq/LoveIt/pull/1062
[#1063]: https://github.com/dillonzq/LoveIt/pull/1063
[#1064]: https://github.com/dillonzq/LoveIt/pull/1064
[#1065]: https://github.com/dillonzq/LoveIt/pull/1065
[#1066]: https://github.com/dillonzq/LoveIt/pull/1066
[#1067]: https://github.com/dillonzq/LoveIt/pull/1067
[#1068]: https://github.com/dillonzq/LoveIt/pull/1068
[#1069]: https://github.com/dillonzq/LoveIt/pull/1069
[#1070]: https://github.com/dillonzq/LoveIt/pull/1070
[#1071]: https://github.com/dillonzq/LoveIt/pull/1071
[#1072]: https://github.com/dillonzq/LoveIt/pull/1072
[#1073]: https://github.com/dillonzq/LoveIt/pull/1073
[#1074]: https://github.com/dillonzq/LoveIt/pull/1074
[#1075]: https://github.com/dillonzq/LoveIt/pull/1075
[#1076]: https://github.com/dillonzq/LoveIt/pull/1076
[#1077]: https://github.com/dillonzq/LoveIt/pull/1077
[#1078]: https://github.com/dillonzq/LoveIt/pull/1078
[#1079]: https://github.com/dillonzq/LoveIt/pull/1079
[#1080]: https://github.com/dillonzq/LoveIt/pull/1080
[#1081]: https://github.com/dillonzq/LoveIt/pull/1081
[#1082]: https://github.com/dillonzq/LoveIt/pull/1082
[#1083]: https://github.com/dillonzq/LoveIt/pull/1083
[#1084]: https://github.com/dillonzq/LoveIt/pull/1084
[#1085]: https://github.com/dillonzq/LoveIt/pull/1085
[#1086]: https://github.com/dillonzq/LoveIt/pull/1086
[#1087]: https://github.com/dillonzq/LoveIt/pull/1087
[#1088]: https://github.com/dillonzq/LoveIt/pull/1088
[#1089]: https://github.com/dillonzq/LoveIt/pull/1089
[#1095]: https://github.com/dillonzq/LoveIt/pull/1095
[#1096]: https://github.com/dillonzq/LoveIt/pull/1096
[#1098]: https://github.com/dillonzq/LoveIt/pull/1098
[#1101]: https://github.com/dillonzq/LoveIt/pull/1101
[#1112]: https://github.com/dillonzq/LoveIt/issues/1112
[#1115]: https://github.com/dillonzq/LoveIt/issues/1115
[#1120]: https://github.com/dillonzq/LoveIt/issues/1120
