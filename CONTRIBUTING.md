# Contributing to LoveIt

Thanks for helping improve LoveIt! Bug reports, translations, documentation
fixes and code changes are all welcome.

To report a security vulnerability, do not open a public issue. Follow
[SECURITY.md](SECURITY.md) instead.

## Issues

- Check the [troubleshooting examples](https://hugoloveit.com/theme-documentation-basics/#troubleshooting)
  and search [existing issues](https://github.com/dillonzq/LoveIt/issues) first.
  For help configuring the theme, ask in [Discussions](https://github.com/dillonzq/LoveIt/discussions).
- Use the bug report or feature request template. For a bug, include the theme
  version or commit, the Hugo version and edition (`hugo version`), and the
  smallest configuration or content that shows the problem.
- For a large change, such as a new feature, a new dependency or a change to
  the configuration format, open an issue to discuss it before writing the
  code.

## Development setup

[docs/development.md](docs/development.md) covers the toolchain: Node from
`.nvmrc`, the Hugo version pinned in `.hvm`, Dart Sass, search engines and the
test suites. In short:

```sh
npm ci --ignore-scripts
npm run dev     # live server for the example site
npm run build   # production build that fails on warnings
```

The example site in `exampleSite/` is both the demo and the documentation
site. Use it to try your change.

## Pull requests

1. Fork the repository and create a branch from `master`.
2. Keep each pull request to one topic. Unrelated fixes are easier to review
   in separate pull requests.
3. Write the pull request title as a
   [Conventional Commit](https://www.conventionalcommits.org/) message, for
   example `fix(toc): keep a long auto TOC within the viewport`. Pull requests
   are squash merged, so the title becomes the commit message on `master`.
   Common types are `feat`, `fix`, `docs`, `test`, `build`, `ci` and `chore`.
4. In the description, explain the problem, the change and how you tested it.
   Link related issues (`Fixes #123`).
5. Run the checks before you push:

   ```sh
   npm test
   npm run build
   npx --no-install playwright install chromium
   npm run test:browser
   ```

   CI also builds with the minimum supported Hugo version and runs
   html-proofer. A pull request can be merged when the `ci-gate` check passes.

### What to include

- **Tests** for bug fixes and new behavior, where the existing suites in
  `tests/` can cover them.
- **Documentation** for new or changed options, in both the English (`.en.md`)
  and Chinese (`.zh-cn.md`) version of the relevant page in
  `exampleSite/content/docs/`. Give new headings the same English ID in both.
  Mark new options with `{{< version X.Y.Z >}}` and removed ones with
  `{{< version X.Y.Z deleted >}}`, using the next release version. That is
  a patch version (1.x.y) if the release only fixes bugs, and a minor version
  (1.x.0) if it adds features, raises `module.hugoVersion.min` or removes what
  was deprecated. Breaking changes without a deprecation need a major version.
- **A changelog entry** under `## [Unreleased]` in [CHANGELOG.md](CHANGELOG.md)
  for any change site owners may notice. Say what to do when upgrading if
  the change breaks existing sites.

### Compatibility

- The theme supports every Hugo version from `module.hugoVersion.min` in
  `hugo.toml` (currently 0.163.0) to the latest release. Test template changes
  with `LOVEIT_HUGO_VERSION=minimum npm run build` as well as the locked
  version.
- Configuration options and template paths are part of the public API. Before
  removing or renaming one, deprecate it: keep it working, list it in
  `assets/data/deprecations.yml` so that it logs a warning, and remove it in
  the next minor version.
- Do not add Markdown syntax that Hugo does not support, such as by replacing text
  in the rendered HTML. Use what Goldmark parses, code block languages and
  attributes, render hooks, or a shortcode.
- Sites customize the theme with `assets/css/custom.css` and the CSS variables in
  `assets/css/_core/_variables.css`, so these are part of the public API too.
  `assets/css/_override.scss` and `assets/css/_custom.scss` are deprecated and
  must keep working until 1.1.0.

## Translations

Translations live in `i18n/<language>.toml`, with `i18n/en.toml` as the
reference. To add or update a language:

1. Copy the keys from `i18n/en.toml` and translate the values. Keep
   placeholders such as `{{ .Count }}` unchanged.
2. Run `npm test`. It fails on missing, unknown and duplicate keys. If a
   comment provider has no locale for the language, use its English code.
3. For a new language, add it to the language lists in `README.md`,
   `README.zh-cn.md` and the
   [language compatibility](https://hugoloveit.com/theme-documentation-basics/#language-compatibility)
   section of the documentation.

## Third-party libraries

Bundled libraries are in `assets/lib/`, and their versions are listed in
`assets/lib/VERSION.md`. When you upgrade a library:

- Replace the files with the ones from the official npm package of the new
  version.
- Update `assets/lib/VERSION.md` and the CDN data files in `assets/data/cdn/`
  (`jsdelivr.yml`, `jsdelivr.fastly.yml`, `jsdelivr.cloudflare.yml` and
  `unpkg.yml`), and check that every changed CDN URL works.
- Note breaking or visible changes from the library's release notes in the pull
  request and in the changelog. Mention a license change too.

## License

By contributing, you agree that your contributions are licensed under the
project's [MIT License](LICENSE).
