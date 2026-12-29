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

从空站开始时，先[安装 LoveIt](/docs/getting-started/installation/#hugo-module)，再把下面的配置写入**你自己网站**的 `hugo.toml`。
如果主题位于 `themes/LoveIt`，请改用 `theme = "LoveIt"`。已有网站请把配置合并到对应的表中，把 `defaultContentLanguage` 和 `enableGitInfo` 等顶层选项放在所有表头之前。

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

把 `gitRepo` 换成网站仓库的地址，末尾不要加 `.git` 或斜杠。
创建 `content/posts/hello/index.md`，写入以下内容并提交到网站仓库。新仓库先运行 `git init`。

```markdown
---
title: Hello
---

Hello, LoveIt!
```

运行 `hugo server`，依次检查三处：

1. 主题的界面文字应为简体中文。`defaultContentLanguage` 指定没有语言后缀的内容所属的语言。
   [多语言网站](/docs/configuration/multilingual/#language-configuration)请使用 `[languages]` 下对应的键名，例如 `zh-cn`。
2. 点击菜单中的「文章」应打开文章列表。菜单名称由网站配置决定。
   要为不同语言设置不同名称，分别在 `[[languages.zh-cn.menu.main]]` 和 `[[languages.en.menu.main]]` 下配置菜单项。
3. 打开 **Hello**，文章底部的更新日期旁应有提交哈希的缩写。
   如果没有，运行 `git log -1 -- content/posts/hello/index.md` 确认能查到提交。构建环境也需要这段历史。
   使用 GitHub Actions 时，为 `actions/checkout` 设置 `fetch-depth: 0`。

## 看不到评论、浏览量或 Google Analytics 统计 {#views-and-analytics}

运行 `hugo server -e production` 预览[生产环境功能](/docs/getting-started/deployment/#environments)。
要在文章末尾显示浏览量，请在[评论系统](/docs/configuration/comments/)中选择 Twikoo，设置 `params.page.comment.twikoo.pageview = true`。
如果仍看不到计数，请检查文章前置参数是否设置了 `comment: false` 或用 `comment.type` 选择了其他评论系统。
即使使用生产环境，Twikoo 也会跳过 `localhost` 上的浏览量统计。请打开部署后的文章，滚动到评论区并等待评论加载。刷新后再次滚动到评论区，查看上次访问的计数。

使用 Google Analytics 4 (GA4) 时，请在 `hugo.toml` 中填入自己的衡量 ID：

```toml
[params.analytics.google]
  id = "G-XXXXXXXXXX"
```

运行 `hugo`，在生成的文章 HTML 中搜索 `gtag/js?id=G-`，核对后面的 ID。
使用 Cookie 许可的 [opt-in 模式](/docs/configuration/analytics-and-consent/#cookie-consent) 时，在弹窗中点击 "允许" 之前不会发送任何数据。
GA4 的流量数据在 Google Analytics 中查看。`params.analytics.enable` 另有用途，它在设置了 `params.analytics.goatCounter.code` 时控制文章底部的计数器。

## 分享图或 Bluesky 按钮缺失、PDF 打不开 {#sharing-and-files}

把 `card.jpg` 和 `guide.pdf` 放在 `content/posts/hello/index.md` 旁边。
在 YAML 前置参数中添加 `images: ["card.jpg"]`，在正文中添加 `[下载 PDF](guide.pdf)`。

* 将 `baseURL` 设为网站的公开地址，包含部署子目录，然后运行 `hugo`。
  查看文章 HTML 中的 `og:image` 和 `twitter:image`，两者都应包含 `card.jpg` 的绝对地址。
  如果出现其他图片，检查[图片选取顺序](/docs/configuration/seo/#social-images)，尤其是 `seo.images`。
* 要显示 Bluesky 分享按钮，请在 `hugo.toml` 中添加以下配置。首页的[个人资料链接](/docs/configuration/appearance/#social-links)由 `params.social.Bluesky` 单独设置。

  ```toml
  [params.page]
    share = ["X", "Bluesky"]
  ```

  {{< version 0.4.5 changed >}} 按钮按列表的顺序显示。{{< version 1.0.0 deleted >}} 旧版本的 `[params.page.share]` 表[不再有效](/docs/upgrade/deprecated-options/)。

* 部署后，用无痕窗口分别打开图片地址和 PDF 链接，确认无需登录即可获取文件，且返回的内容不是 HTML 错误页。
  如果打不开，请检查文件名大小写和部署路径。求助时请附上公开地址、HTTP 状态码和报错信息。
