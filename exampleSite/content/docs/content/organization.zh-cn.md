---
weight: 301
title: "内容组织"
description: "组织内容目录, 编写站内链接, 并引用本地资源与响应式图片."
---

以下是一些方便你清晰管理和生成内容的目录结构建议:

* 保持文章存放在 `content/posts` 目录, 例如: `content/posts/我的第一篇文章.md`
* 保持其他页面存放在 `content` 目录, 例如: `content/about.md`
* {{< version 0.4.5 >}} 使用相对路径链接到其他内容文件, 例如: `[关于](../about.md)`
* {{< version 1.0.0 changed >}} 或者使用从首页开始的路径链接到它的页面, 例如: `[关于](/about/)`. 主题会加上网站所在的子目录和当前页面的语言, 除非目标页面设置了不同的 `url`
* 本地资源组织

{{< admonition note "本地资源引用" >}}
{{< version 0.2.10 >}}

有三种方法来引用**图片**和**音乐**等本地资源:

1. 使用[页面包](https://gohugo.io/content-management/page-bundles/)中的[页面资源](https://gohugo.io/content-management/page-resources/).
   你可以使用适用于 `Resources.GetMatch` 的值或者直接使用相对于当前页面目录的文件路径来引用页面资源.
2. 将本地资源放在 **assets** 目录中, 默认路径是 `/assets`.
   引用资源的文件路径是相对于 assets 目录的.
3. 将本地资源放在 **static** 目录中, 默认路径是 `/static`.
   引用资源的文件路径是相对于 static 目录的.
   {{< version 1.0.0 changed >}} 以斜杠开头的路径, 例如 `/images/cover.jpg`, 在部署于子目录的网站中同样有效.

引用的**优先级**符合以上的顺序.

在这个主题中的很多地方可以使用上面的本地资源引用,
例如 **链接**, **图片**, `image` shortcode, `music` shortcode 和**前置参数**中的部分参数.

{{< version 0.4.2 >}} 页面资源或者 **assets** 目录中的图片会经过 Hugo 的[图片处理](https://gohugo.io/content-management/image-processing/).
Markdown 图片, `image` shortcode, 文章特色图片和首页头像都会这样处理
(网站 logo 只会带上 `width` 和 `height`):

* JPEG, PNG 和 WebP 图片会带上 `width` 和 `height`, 避免图片加载时页面发生偏移,
  并带上包含 WebP 副本的 `srcset`, 浏览器会下载适合屏幕的尺寸.
  {{< version 0.4.3 changed >}} Markdown 图片, `image` shortcode 和特色图片的副本宽度为 480, 768, 1024, 1440 和 1920 像素 (之前为 800),
  只生成比图片窄的副本, 再加上一个原始宽度的副本, 最宽不超过 1920 像素.
  它们的 `src` 是不超过 1024 像素的最宽副本, 所有副本都更宽时使用最窄的副本; 灯箱打开原图.
  {{< version 0.4.3 >}} [网站配置](/docs/configuration/reference/)中 `params.image` 下的
  `widths` 和 `sizes` 用来设置这些副本的宽度和 `sizes` 属性,
  例如 `widths = [800]` 会像之前版本一样只生成一个副本.
  但与之前版本不同, 原图不再加入 `srcset`, 因此比 800 像素宽的图片只会加载 800 像素宽的副本;
  如果要在宽屏或高分辨率屏幕上保持清晰, 需要加上更大的宽度.
  每张图片最多生成五个副本, 没有 Hugo 资源缓存 (默认为 `resources/_gen`) 时构建会明显变慢, 之后的构建会复用缓存的副本.
  `widths = [480, 768, 1024]` 构建更快, 但图片在高分辨率屏幕上不够清晰.
  首页头像保留自己的宽度 (显示文章列表时为 96, 192 和 288 像素, 否则为 128, 256 和 384 像素), 不受这些设置影响,
  但同样适用上面的规则: 它的副本不会超过其中最大的宽度, `src` 是最宽的副本.
  图片会按照 Exif 方向信息旋转.
* GIF, BMP, TIFF 图片和 PNG, WebP 动图只会带上 `width` 和 `height`, 因此动图仍然会动.
  Hugo 无法解码的图片也是如此.
* SVG 等其他格式, **static** 目录中的文件和远程 URL 会原样使用.
  需要处理的图片请放在页面包或者 **assets** 目录中.

文章的特色图片和首页头像通常是首屏中最大的元素, 因此会立即以 `fetchpriority="high"` 加载.
其他图片使用浏览器原生的懒加载 (`loading="lazy"`).
{{< /admonition >}}
