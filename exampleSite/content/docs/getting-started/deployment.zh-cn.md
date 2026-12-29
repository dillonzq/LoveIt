---
weight: 103
title: "部署"
description: "构建用于托管的静态网站，并了解不同 Hugo 运行环境对主题功能的影响。"
---

构建用于发布的静态文件，并查看不同 Hugo 运行环境如何控制评论、CDN 和统计等生产环境功能。

## 构建网站 {#build}

准备好部署时, 构建网站:

```bash
hugo
```

Hugo 会把网站生成到 `public` 目录, 你可以把它部署在任何 Web 服务器上.

{{< admonition tip >}}
网站可以通过 [Netlify](https://gohugo.io/host-and-deploy/deploy-to-netlify/),
[GitHub Pages](https://gohugo.io/host-and-deploy/deploy-to-github-pages/), [AWS Amplify](https://gohugo.io/host-and-deploy/deploy-to-aws-amplify/),
[Render](https://gohugo.io/host-and-deploy/deploy-to-render/) 以及 [更多服务](https://gohugo.io/host-and-deploy/) 自动发布和托管.
使用 Hugo 模块时请按照这些指南在服务上安装 Go, 网站 [需要](/docs/getting-started/installation/#requirements) Dart Sass 时还需要安装它.
{{< /admonition >}}

## Hugo 的运行环境 {#environments}

`hugo server` 默认使用 `development`，`hugo` 默认使用 `production`。
主题只在 `production` 环境中启用评论系统、CDN、资源指纹和 `[params.analytics]` 下的配置。
{{< version 0.4.3 >}} 其他环境（包括 `staging`）下的页面会要求搜索引擎[不要收录](/docs/configuration/seo/#robots)。

可以用 `hugo server -e production` 本地预览。另见[浏览量与 GA4 排查](/docs/troubleshooting/#views-and-analytics)。
