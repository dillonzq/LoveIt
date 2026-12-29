---
weight: 601
title: "Upgrade the Theme"
description: "Update or roll back LoveIt with Hugo Modules, Git submodule, Git clone, or release archives."
---

Follow these steps to upgrade LoveIt and review version changes.
If you skip versions, follow every migration guide between your current and target versions.

Before upgrading, read the [upgrade guides](/docs/upgrade/) and [changelog](https://github.com/dillonzq/LoveIt/blob/master/CHANGELOG.md).
Record your current theme version and back up or commit your content, configuration, and custom files.
If you edited `themes/LoveIt` directly, save those changes first and move style or template overrides into your site's `assets/` and `layouts/`.
The commands below update only the theme. Apply configuration changes from the [upgrade guides](/docs/upgrade/) manually.

Use the steps matching your installation method:

* **Hugo Module.** Update to the latest release, then commit `go.mod` and `go.sum`:

  ```bash
  hugo mod get github.com/dillonzq/LoveIt@latest
  ```

* **Git submodule.** Track the `release` branch (submodules added without `-b release` track `master`), update to its latest commit, and commit the change in your site repository so your build service uses it:

  ```bash
  git submodule set-branch --branch release themes/LoveIt
  git submodule update --remote themes/LoveIt
  git add .gitmodules themes/LoveIt
  git commit -m "Upgrade LoveIt"
  ```

* **Git clone.** Fetch the `release` branch and switch to its latest commit (clones made without `-b release` track `master`):

  ```bash
  git -C themes/LoveIt fetch origin
  git -C themes/LoveIt checkout -B release origin/release
  ```

* **Release .zip file.** Download **Source code (zip)** from the [latest release](https://github.com/dillonzq/LoveIt/releases/latest), extract `LoveIt-x.y.z`, rename it to `LoveIt`, and replace `themes/LoveIt`.

To pin a specific version, use its tag instead, such as `hugo mod get github.com/dillonzq/LoveIt@v0.4.2` or `git -C themes/LoveIt checkout v0.4.2`.
For a submodule, commit `themes/LoveIt` afterward so your build service uses that version.
To return to the latest release, repeat the steps above.

Before deploying, run `hugo`, check for [deprecation warnings](/docs/upgrade/deprecated-options/), and preview the home page and a post with `hugo server -e production`.
To roll back, restore your saved configuration and theme version. For a submodule, restore the previous commit in your site repository and run `git submodule update --init themes/LoveIt`.
