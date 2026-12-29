---
weight: 201
title: "菜单"
description: "在 hugo.toml 中配置顶层导航项与多级下拉子菜单."
---

导航菜单在 `hugo.toml` 的 `[menu]` (`[[menu.main]]`) 下定义, [多语言网站](/docs/configuration/multilingual/#language-configuration)则在 `[languages.<语言代码>.menu]` 中分别配置. 基础菜单示例见 [基础配置](/docs/getting-started/first-site/#basic-configuration).

## 二级菜单 {#submenus}

{{< version 1.0.0 >}}

用 `parent` 把菜单项放到另一个菜单项下面, 它的值是上级菜单项的 `identifier`:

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

上级菜单项有链接时, 点击名称会打开链接, 点击旁边的箭头会展开子菜单. 没有链接时, 点击名称就会展开.
手机上的菜单会默认展开当前页面所在的子菜单.

菜单最多三级, 第三级直接列在它的上级下面, 更深的菜单项不会显示.
如果菜单中多出一个以 `parent` 的值命名的菜单项, 说明没有菜单项使用这个 `identifier`.
