---
weight: 701
title: "常见问题排查"
description: "排查语言、菜单、Git 提交链接、评论、统计、分享图片和文件链接等常见问题。"
---

使用以下最小示例和排查步骤定位常见的配置、显示与部署问题：

* [语言不对、菜单缺失或看不到提交链接](#language-menu-git)
* [调整首页头像和文章宽度](/docs/customization/styles/#avatar-and-width)
* [代码块没有复制按钮](/docs/content/code-blocks/#copy-code)
* [看不到评论、浏览量或 Google Analytics 统计](#views-and-analytics)
* [分享图或 Bluesky 按钮缺失、PDF 打不开](#sharing-and-files)
* [升级或回退主题](/docs/upgrade/upgrade-the-theme/)

## 语言不对、菜单缺失或看不到提交链接 {#language-menu-git}

从空站测试时，先[安装 LoveIt](/docs/getting-started/installation/#hugo-module)，再将以下配置写入**网站**的 `hugo.toml`。
若主题位于 `themes/LoveIt`，改用 `theme = "LoveIt"`。已有网站请将配置合并到对应表中，并将 `defaultContentLanguage`、`enableGitInfo` 等顶层键放在所有表头之前。

```toml
baseURL = "https://example.org/"
title = "My Blog"
theme = "github.com/dillonzq/LoveIt"
defaultContentLanguage = "zh-cn"
enableGitInfo = true

[params]
  gitRepo = "https://github.com/username/my_website"

[[menu.main]]
  name = "文章"
  pageRef = "/posts"
```

将 `gitRepo` 改为网站仓库地址，末尾不加 `.git` 或斜杠。
创建 `content/posts/hello/index.md`，写入以下内容并提交到仓库（新仓库需先运行 `git init`）。

```markdown
---
title: Hello
---

Hello, LoveIt!
```

运行 `hugo server`，依次核对三处：

1. 主题界面文字应为简体中文。`defaultContentLanguage` 指定无语言后缀文件的默认语言。[多语言网站](/docs/configuration/multilingual/#language-configuration)需填写 `[languages]` 下对应的键名，如 `zh-cn`。
2. 点击菜单“文章”应打开文章列表。菜单名称由网站配置决定；如需多语言翻译，请分别在 `[[languages.zh-cn.menu.main]]` 和 `[[languages.en.menu.main]]` 中定义。
3. 打开 **Hello**，页脚更新日期旁应显示短提交哈希。若缺失，运行 `git log -1 -- content/posts/hello/index.md` 确认能读取 Git 历史。构建环境同样需要提交历史，GitHub Actions 需在 `actions/checkout` 中设置 `fetch-depth: 0`。

## 看不到评论、浏览量或 Google Analytics 统计 {#views-and-analytics}

运行 `hugo server -e production` 预览[生产环境功能](/docs/getting-started/deployment/#environments)。
如需在文末显示浏览量，在[评论系统](/docs/configuration/comments/)中选择 Twikoo 并设置 `params.page.comment.twikoo.pageview = true`。
若仍无计数，检查文章前置参数是否设置了 `comment: false` 或其他 `comment.type`。
即使处于生产环境，Twikoo 也会跳过 `localhost` 浏览量统计。打开已部署的文章，滚至评论区待加载完成后，刷新页面再滚回评论区即可看到计数更新。

使用 Google Analytics 4（GA4）时，在 `hugo.toml` 中填写衡量 ID：

```toml
[params.analytics.google]
  id = "G-XXXXXXXXXX"
```

运行 `hugo`，在生成的文章 HTML 中搜索 `gtag/js?id=G-` 并核对后续 ID。
启用 Cookie 许可的 [opt-in 模式](/docs/configuration/analytics-and-consent/#cookie-consent)时，在弹窗点击“允许”前不会发送数据。
GA4 流量在 Google Analytics 后台查看。`params.analytics.enable` 另作他用，配置 `params.analytics.goatCounter.code` 时控制文末访问计数器。

## 分享图或 Bluesky 按钮缺失、PDF 打不开 {#sharing-and-files}

将 `card.jpg` 和 `guide.pdf` 放在 `content/posts/hello/index.md` 同级目录。
在 YAML 前置参数添加 `images: ["card.jpg"]`，正文添加 `[下载 PDF](guide.pdf)`。

* 将 `baseURL` 设为网站公开地址（含子目录）并运行 `hugo`。检查文章 HTML 中的 `og:image` 和 `twitter:image`，两者都应指向 `card.jpg` 的绝对 URL。若显示其他图片，核对[图片选取顺序](/docs/configuration/seo/#social-images)，尤其是 `seo.images`。
* 如需 Bluesky 分享按钮，在 `hugo.toml` 中添加以下配置。首页的[个人资料链接](/docs/configuration/appearance/#social-links)由 `params.social.Bluesky` 单独控制。

  ```toml
  [params.page]
    share = ["X", "Bluesky"]
  ```

  {{< version 0.4.5 changed >}} 按钮按列表顺序显示。{{< version 1.0.0 deleted >}} 旧版 `[params.page.share]` 表[已失效](/docs/upgrade/deprecated-options/)。

* 部署后用无痕窗口打开图片地址和 PDF 链接，确认无需登录即可直接返回文件，而非 HTML 错误页。若失败，检查文件名大小写和部署路径；求助时请附上公开 URL、HTTP 状态码和错误信息。
