---
weight: 201
title: "菜单"
description: "在 hugo.toml 中配置顶层菜单与多级下拉子菜单。"
---

在 `hugo.toml` 的 `[menu]`（`[[menu.main]]`）中定义菜单。[多语言网站](/docs/configuration/multilingual/#language-configuration)则在 `[languages.<语言代码>.menu]` 下按语言配置。基础示例见[基础配置](/docs/getting-started/first-site/#basic-configuration)。

## 图标 {#icons}

{{< version 1.0.0 >}}

在菜单项的 `params` 中设置 `icon`，即可在名称前显示图标。可填 [Font Awesome](https://fontawesome.com/search?ic=free) 类名，也可使用[其他图标库](/docs/shortcodes/icon/#other-libraries)：

```toml
[[menu.main]]
  name = "首页"
  pageRef = "/"
  [menu.main.params]
    icon = "fas fa-house"
```

如只显示图标，将 `name` 和 `pageRef` 换成 `identifier`、`title` 和 `url`。

## 二级菜单 {#submenus}

{{< version 1.0.0 >}}

将 `parent` 设为上级菜单项的 `identifier`，即可将其放入子菜单：

```toml
[[menu.main]]
  identifier = "docs"
  name = "文档"
  pageRef = "/docs"

[[menu.main]]
  parent = "docs"
  name = "安装"
  pageRef = "/docs/install"

[[menu.main]]
  identifier = "more"
  name = "更多"

[[menu.main]]
  parent = "more"
  name = "友链"
  pageRef = "/friends"
```

上级项有链接时，点名称打开链接，点箭头展开子菜单。无链接时，点名称直接展开。
手机端默认展开当前页面所在的子菜单。

菜单最多支持三级。第三级列在其上级下方，更深层级不显示。
若多出一个以 `parent` 值命名的菜单项，说明没有菜单项使用该 `identifier`。
