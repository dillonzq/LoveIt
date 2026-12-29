---
weight: 601
title: "Upgrade the Theme"
description: "Update or roll back LoveIt with Hugo Modules, Git submodule, Git clone, or release archives."
---

Follow these steps to upgrade the theme and check what changed in the new version.
If you skip versions, follow the guide of every version between yours and the new one.

Before you upgrade, read the [upgrade guides](/docs/upgrade/) and the [changelog](https://github.com/dillonzq/LoveIt/blob/master/CHANGELOG.md).
Record the current theme version and commit or back up your content, configuration and custom files.
If you edited `themes/LoveIt` directly, save those changes first and move style and template overrides into your site's `assets/` and `layouts/`.
The commands update the theme. Apply configuration changes from the [upgrade guides](/docs/upgrade/) by hand.

Use the method you installed the theme with:

* **Hugo Module.** Get the latest release, then commit `go.mod` and `go.sum`:

  ```bash
  hugo mod get github.com/dillonzq/LoveIt@latest
  ```

* **Git submodule.** Make the submodule follow the `release` branch (a submodule added without `-b release` follows `master`),
  update it to the latest commit of that branch,
  then commit the new version in your site repository, so that your build service builds it:

  ```bash
  git submodule set-branch --branch release themes/LoveIt
  git submodule update --remote themes/LoveIt
  git add .gitmodules themes/LoveIt
  git commit -m "Upgrade LoveIt"
  ```

* **Git clone.** Fetch the `release` branch and switch to its latest commit (a clone made without `-b release` is on `master`):

  ```bash
  git -C themes/LoveIt fetch origin
  git -C themes/LoveIt checkout -B release origin/release
  ```

* **Release .zip file.** Download the **Source code (zip)** of the [latest release](https://github.com/dillonzq/LoveIt/releases/latest)
  and replace the `themes/LoveIt` directory with its extracted `LoveIt-x.y.z` directory, renamed to `LoveIt`.

To use a specific version, use its tag instead,
such as `hugo mod get github.com/dillonzq/LoveIt@v0.4.2` or `git -C themes/LoveIt checkout v0.4.2`.
For a submodule, then commit `themes/LoveIt`, so that your build service builds that version.
To return to the latest release, follow the steps above again.

Before deploying, run `hugo`, check for [deprecation warnings](/docs/upgrade/deprecated-options/) and preview the home page and a post with `hugo server -e production`.
To roll back, restore the saved configuration and theme version. For a submodule, restore the recorded commit in the site repository, then run `git submodule update --init themes/LoveIt`.
