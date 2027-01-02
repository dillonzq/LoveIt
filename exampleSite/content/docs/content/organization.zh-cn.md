---
weight: 301
title: "内容组织"
description: "组织内容目录、编写站内链接，并引用本地资源与响应式图片。"
---

推荐的目录结构与链接方式：

* 文章放在 `content/posts` 目录，例如 `content/posts/我的第一篇文章.md`。
* 其他页面放在 `content` 目录，例如 `content/about.md`。
* {{< version 0.4.5 >}} 用相对路径链接其他内容文件，例如 `[关于](../about.md)`。
* {{< version 1.0.0 changed >}} 或用站内根路径，例如 `[关于](/about/)`。主题会自动补全子目录和当前语言前缀，除非目标页设置了自定义 `url`。
* 本地资源按下方规则组织。

{{< admonition note "本地资源引用" >}}
{{< version 0.2.10 >}}

引用**图片**、**音乐**等本地资源有三种方式，按以下**优先级**查找：

1. [页面包](https://gohugo.io/content-management/page-bundles/)中的[页面资源](https://gohugo.io/content-management/page-resources/)，按 `Resources.GetMatch` 规则或相对当前页面的路径引用。
2. **assets** 目录（默认 `/assets`），路径相对 **assets**。
3. **static** 目录（默认 `/static`），路径相对 **static**。{{< version 1.0.0 changed >}} 以斜杠开头的路径（如 `/images/cover.jpg`）在子目录部署时同样有效。

**链接**、**图片**、`image` 和 `figure` shortcode、`music` shortcode 及部分**前置参数**均支持上述查找规则。

{{< version 0.4.2 >}} 页面资源和 **assets** 中的图片会由 Hugo 进行[图片处理](https://gohugo.io/content-management/image-processing/)，涵盖 Markdown 图片、`image` 和 `figure` shortcode、特色图片和首页头像（网站 logo 仅添加 `width` 和 `height`）：

* **JPEG、PNG 和 WebP**：添加 `width` 和 `height` 防止页面偏移，并生成 WebP `srcset` 供浏览器按屏宽加载。
  {{< version 0.4.3 changed >}} Markdown 图片、`image` 和 `figure` shortcode 以及特色图片默认生成 480、768、1024、1440 和 1920 像素副本（此前为 800），仅保留比原图窄的尺寸加一份原图宽度，上限 1920 像素。`src` 取不超过 1024 像素的最宽副本（全部更宽时取最窄）；灯箱打开原图。
  {{< version 0.4.3 >}} 可在[网站配置](/docs/configuration/reference/)的 `params.image` 中用 `widths` 和 `sizes` 自定义尺寸，如 `widths = [800]`。原图不再加入 `srcset`，因此宽于 800 像素的图片若需保持清晰，应添加更大宽度。
  每图最多五个副本，缺少 Hugo 资源缓存（默认 `resources/_gen`）时首次构建会变慢，后续构建会复用缓存。`widths = [480, 768, 1024]` 构建更快，但在高分屏上清晰度较低。
  首页头像使用独立宽度（有文章列表时为 96、192、288 像素，否则为 128、256、384 像素），沿用相同上限规则，`src` 取最宽副本。
  图片按 Exif 方向自动旋转。
* **GIF、BMP、TIFF 及 PNG、WebP 动图**：仅添加 `width` 和 `height`，保留动画效果。Hugo 无法解码的图片同理。
* **SVG、static 文件及远程 URL**：原样输出。需要处理的图片请放入页面包或 **assets**。

文章特色图片和首页头像以 `fetchpriority="high"` 优先加载；其他图片使用浏览器原生懒加载（`loading="lazy"`）。
{{< /admonition >}}
