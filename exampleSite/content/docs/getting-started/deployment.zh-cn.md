---
weight: 103
title: "部署"
description: "构建用于托管的静态网站，了解不同 Hugo 运行环境对主题功能的影响。"
---

构建静态文件并部署，查看不同 Hugo 运行环境如何控制评论、CDN 和统计功能。

## 构建网站 {#build}

准备好发布时，运行构建命令：

```bash
hugo
```

Hugo 会将静态文件输出到 `public` 目录，可部署到任意 Web 服务器。

{{< admonition tip >}}
可通过 [Netlify](https://gohugo.io/host-and-deploy/deploy-to-netlify/)、[GitHub Pages](https://gohugo.io/host-and-deploy/deploy-to-github-pages/)、[AWS Amplify](https://gohugo.io/host-and-deploy/deploy-to-aws-amplify/)、[Render](https://gohugo.io/host-and-deploy/deploy-to-render/) 及[更多服务](https://gohugo.io/host-and-deploy/)自动部署。
使用 Hugo 模块时按指南安装 Go；网站[需要](/docs/getting-started/installation/#requirements) Dart Sass 时一并安装。
{{< /admonition >}}

## Hugo 的运行环境 {#environments}

`hugo server` 默认使用 `development`，`hugo` 默认使用 `production`。
评论、CDN、资源指纹和 `[params.analytics]` 仅在 `production` 环境下启用。
{{< version 0.4.3 >}} 其他环境（含 `staging`）会告知搜索引擎[不要收录](/docs/configuration/seo/#robots)。

运行 `hugo server -e production` 可本地预览生产功能。另见[浏览量与 GA4 排查](/docs/troubleshooting/#views-and-analytics)。
