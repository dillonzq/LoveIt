---
weight: 211
title: "完整配置清单"
description: "包含全部主题参数和 Hugo 全局设置的完整 hugo.toml 参考示例。"
lightbox: true
---

这份 `hugo.toml` 汇总了 [Hugo 全局配置](https://gohugo.io/configuration/)、[菜单配置](/docs/getting-started/first-site/#basic-configuration)和全部主题参数。请按需复制——示例修改了 Git 信息、输出格式和固定链接等行为。

展开下方代码块查看完整配置 :(far fa-hand-point-down):：

```toml
baseURL = "http://example.org/"

# 默认主题
# Hugo 模块填模块路径，位于 "themes/LoveIt" 时填 "LoveIt"
theme = "github.com/dillonzq/LoveIt"

# 网站标题
title = "我的全新 Hugo 网站"

defaultContentLanguage = "zh-cn"
# 网站语言 ["en", "zh-CN", "fr", "pl", ...]
locale = "zh-CN"
# 语言名称 ["English", "简体中文", "Français", "Polski", ...]
label = "简体中文"
# 启用中日韩字数统计与摘要截取
hasCJKLanguage = true

# 版权说明（仅用于 SEO 结构化数据）
copyright = ""

# 生成 robots.txt
enableRobotsTXT = true
# 读取 Git 提交日期
enableGitInfo = true
# 启用 emoji 代码
enableEmoji = true

# 分页
[pagination]
  disableAliases = false
  pagerSize = 10
  path = "page"

# 菜单
[menu]
  [[menu.main]]
    weight = 1
    identifier = "posts"
    # 名称前的附加内容（支持 HTML），如图标
    pre = ""
    # 名称后的附加内容（支持 HTML），如图标
    post = ""
    name = "文章"
    url = "/posts/"
    # 悬停提示文字
    title = ""
  [[menu.main]]
    weight = 2
    identifier = "tags"
    pre = ""
    post = ""
    name = "标签"
    url = "/tags/"
    title = ""
  [[menu.main]]
    weight = 3
    identifier = "categories"
    pre = ""
    post = ""
    name = "分类"
    url = "/categories/"
    title = ""

[params]
  # 默认配色 ["auto", "light", "dark"]
  defaultTheme = "auto"
  # 公开 Git 仓库地址（enableGitInfo 为 true 时生效）
  gitRepo = ""
  # {{< version 0.1.1 >}} SRI 哈希算法；"" 表示不启用
  # ["sha256", "sha384", "sha512", "md5"]
  fingerprint = ""
  # {{< version 0.2.0 >}} 日期格式
  dateFormat = "2006-01-02"
  # Open Graph 和 Twitter Cards 的回退网站标题
  title = ""
  # 网站描述，用于 RSS、SEO、Open Graph 和 Twitter Cards
  description = "这是我的全新 Hugo 网站"
  # Open Graph 和 Twitter Cards 默认图片（"static/" 或 "assets/" 路径，或 URL）
  images = []

  # 作者
  [params.author]
    name = "xxxx"
    email = ""
    link = ""
    # {{< version 0.4.2 >}} 文章元信息中的作者头像（"static/" 或 "assets/" 路径，或 URL）
    avatar = ""
    # {{< version 0.4.3 >}} JSON-LD 中的作者职位
    jobTitle = ""
    # {{< version 0.4.3 >}} JSON-LD 中的作者主页 URL（如 GitHub、LinkedIn、Mastodon）
    sameAs = []
    # {{< version 0.4.5 >}} JSON-LD 中的作者别名（如昵称）
    alternateName = ""

  # {{< version 0.4.3 >}} 其他作者，在前置参数中按键名引用（"author: alice" 或 "authors: [alice, bob]"）
  # 支持除 email 外的全部 params.author 字段
  [params.authors.alice]
    name = "Alice"
    link = ""
    avatar = ""
    jobTitle = ""
    sameAs = []

  # 顶部导航栏
  [params.header]
    # 桌面端模式 ["fixed", "normal", "auto"]
    desktopMode = "fixed"
    # 移动端模式 ["fixed", "normal", "auto"]
    mobileMode = "auto"
    # {{< version 0.2.0 >}} 导航栏标题
    [params.header.title]
      # Logo 地址
      logo = ""
      # {{< version 0.4.5 changed >}} 标题文字；未设时用网站标题，"" 不显示
      # name = "我的全新 Hugo 网站"
      # 名称前的附加内容（支持 HTML），如图标
      pre = ""
      # 名称后的附加内容（支持 HTML），如图标
      post = ""
      # {{< version 0.2.5 >}} 启用标题打字机动画
      typeit = false

  # 页脚
  [params.footer]
    enable = true
    # {{< version 0.2.0 >}} 自定义内容（支持 HTML）
    custom = ''
    # {{< version 0.2.0 >}} 显示 Hugo 与主题信息
    hugo = true
    # {{< version 0.2.0 >}} 显示版权符号和年份
    copyright = true
    # {{< version 0.2.0 >}} 显示作者
    author = true
    # 建站年份
    since = 2022
    # ICP 备案信息（支持 HTML）
    icp = ""
    # 许可协议（支持 HTML）
    license = ""

  # {{< version 0.2.0 >}} 栏目页
  [params.section]
    # {{< version 1.0.0 >}} 默认列表样式（"archive"、"summary"、"simple"、"cards" 或 "none"）
    listStyle = "archive"
    # 每页篇数
    paginate = 20
    # 日期格式（月日）
    dateFormat = "01-02"
    # RSS 条目数
    rss = 10

  # {{< version 0.2.0 >}} 列表页（分类与标签）
  [params.list]
    # 每页篇数
    paginate = 20
    # 日期格式（月日）
    dateFormat = "01-02"
    # RSS 条目数
    rss = 10

  # {{< version 0.2.0 >}} 应用图标
  [params.app]
    # 添加到 iOS/Android 主屏幕时的标题；留空用网站标题
    title = ""
    # 隐藏网站图标链接
    noFavicon = false
    # 替代 .png 和 .ico 的 SVG 网站图标
    svgFavicon = ""
    # 浅色主题浏览器主题色
    themeColor = "#ffffff"
    # {{< version 0.4.3 >}} 深色主题浏览器主题色
    themeColorDark = "#1b1c20"

  # {{< version 0.2.0 >}} 搜索
  [params.search]
    enable = false
    # {{< version 0.4.3 changed >}} 搜索引擎 ["fuse", "algolia", "pagefind", "hugo"]
    type = "fuse"
    # 每段最大索引长度
    contentLength = 4000
    # 搜索框占位提示
    placeholder = ""
    # {{< version 0.2.1 >}} 最大结果数
    maxResultLength = 10
    # {{< version 0.2.3 >}} 摘要长度
    snippetLength = 30
    # {{< version 0.2.1 >}} 高亮匹配词的 HTML 标签
    highlightTag = "em"
    # {{< version 0.2.4 >}} 索引中使用基于 baseURL 的绝对路径
    absoluteURL = false
    [params.search.algolia]
      index = ""
      appID = ""
      searchKey = ""
    # {{< version 0.4.0 >}} {{< link "https://fusejs.io/api/options.html" "Fuse.js" >}} 选项
    [params.search.fuse]
      isCaseSensitive = false
      minMatchCharLength = 2
      findAllMatches = false
      location = 0
      threshold = 0.3
      distance = 100
      ignoreLocation = true # {{< version 0.4.3 changed >}} 在正文任意位置匹配
    # {{< version 0.4.0 >}} {{< link "https://pagefind.app/" "Pagefind" >}} 配置
    [params.search.pagefind]
      # Pagefind 索引目录，相对 baseURL
      basePath = "/_pagefind/"

  # 首页
  [params.home]
    # {{< version 1.0.0 >}} {{< link "/docs/content/home-and-landing/#home-template" "首页模板" >}}：
    # "profile"、"landing" 或自定义模板名
    template = "profile"
    # {{< version 0.2.0 >}} RSS 条目数
    rss = 10
    # 首页个人信息
    [params.home.profile]
      enable = true
      # Gravatar 邮箱（优先于 avatarURL）
      gravatarEmail = ""
      # 首页头像路径或 URL
      avatarURL = ""
      # {{< version 0.2.7 changed >}} 首页标题（支持 HTML）
      title = ""
      # 首页副标题（支持 HTML）
      subtitle = "这是我的全新 Hugo 网站"
      # 副标题打字机动画
      typeit = true
      # {{< version 0.4.0 >}} 副标题下方额外文本（支持 HTML）
      extra = ""
      # {{< version 0.4.0 >}} 额外文本使用斜体
      extraItalic = true
      # {{< version 0.4.5 changed >}} 是否显示社交链接（true 显示全部），
      # 或指定顺序的列表，如 ["GitHub", "Email", "RSS"]
      social = true
      # {{< version 0.2.0 >}} 免责声明（支持 HTML）
      disclaimer = ""
    # 首页文章列表
    [params.home.posts]
      enable = true
      # {{< version 1.0.0 >}} 首页与首页 RSS 列出的栏目
      sections = ["posts"]
      # 每页篇数
      paginate = 6

  # 作者的社交信息设置
  [params.social]
    GitHub = ""
    Linkedin = ""
    X = "" # {{< version 0.3.1 >}}
    Twitter = "" # {{< version 0.3.1 deprecated >}}
    Instagram = ""
    Facebook = ""
    Telegram = ""
    Medium = ""
    Gitlab = ""
    Youtubelegacy = ""
    Youtubecustom = ""
    Youtubechannel = ""
    Tumblr = ""
    Quora = ""
    Keybase = ""
    Pinterest = ""
    Reddit = ""
    Codepen = ""
    FreeCodeCamp = ""
    Bitbucket = ""
    Stackoverflow = ""
    Weibo = ""
    Odnoklassniki = ""
    VK = ""
    Flickr = ""
    Xing = ""
    Snapchat = ""
    Soundcloud = ""
    Spotify = ""
    Bandcamp = ""
    Paypal = ""
    Fivehundredpx = ""
    Mix = ""
    Goodreads = ""
    Lastfm = ""
    Foursquare = ""
    Hackernews = ""
    Kickstarter = ""
    Patreon = ""
    Steam = ""
    Twitch = ""
    Strava = ""
    Skype = "" # {{< version 0.4.3 deleted >}}
    Whatsapp = ""
    Zhihu = ""
    Douban = ""
    Wellfound = "" # {{< version 0.4.3 changed >}} 原名 Angellist，原名仍然可用
    Slideshare = ""
    Jsfiddle = ""
    Deviantart = ""
    Behance = ""
    Dribbble = ""
    Wordpress = ""
    Vine = "" # {{< version 0.4.3 deleted >}}
    Googlescholar = ""
    Researchgate = ""
    Mastodon = ""
    Thingiverse = ""
    Devto = ""
    Gitea = ""
    XMPP = ""
    Matrix = ""
    Bilibili = ""
    Discord = ""
    DiscordInvite = ""
    Lichess = ""
    ORCID = ""
    Pleroma = ""
    Kaggle = ""
    MediaWiki = ""
    Plume = ""
    HackTheBox = ""
    RootMe = ""
    Malt = "" # {{< version 0.3.0 >}}
    TikTok = "" # {{< version 0.3.0 >}}
    TryHackMe = "" # {{< version 0.3.0 >}}
    Codeberg = "" # {{< version 0.3.0 >}}
    HuggingFace = "" # {{< version 0.3.1 >}}
    Threads = "" # {{< version 0.3.1 >}}
    LeetCode = "" # {{< version 0.3.1 >}}
    LeetCodeCN = ""
    Bluesky = "" # {{< version 0.3.1 >}}
    Email = ""
    Phone = ""
    RSS = "" # {{< version 0.2.0 >}}

  # {{< version 0.4.3 >}} 响应式图片
  [params.image]
    # 内容图片（Markdown、image shortcode、特色图片）srcset 的 WebP 宽度（像素，升序）；
    # 不小于原图宽度的值合并为原图宽度副本，上限为最大宽度；
    # src 取不超过 1024 px 的最宽副本（否则取最窄副本）；[] 关闭副本
    widths = [480, 768, 1024, 1440, 1920]
    # 图片 sizes 属性；"" 表示使用主题正文栏宽度
    sizes = ""

  # {{< version 0.2.0 changed >}} 页面默认配置
  [params.page]
    # {{< version 0.2.0 >}} 在首页隐藏文章
    hiddenFromHomePage = false
    # {{< version 0.2.0 >}} 在搜索结果中隐藏页面
    hiddenFromSearch = false
    # {{< version 0.4.3 >}} 禁止搜索引擎收录，见 {{< link "/docs/configuration/seo/#robots" "搜索引擎和 robots.txt" >}}
    hiddenFromSearchEngines = false
    # {{< version 0.4.5 >}} 用灯箱打开正文中的带链接图片
    lightbox = false
    # {{< version 0.2.0 >}} 启用 ruby 扩展语法
    ruby = true
    # {{< version 0.2.0 >}} 启用 fraction 扩展语法
    fraction = true
    # {{< version 0.2.0 >}} 启用 Font Awesome 扩展语法
    fontawesome = true
    # {{< version 0.4.2 >}} Font Awesome 样式与字体加载策略 ["auto", true, false]
    # "auto"：仅在含无法内联为 SVG 的图标（如 "fas fa-spinner fa-spin"）时加载；
    # true：始终加载，适用于自己的布局或脚本添加了 Font Awesome 类的情况；false：从不加载
    fontawesomeCSS = "auto"
    # 在页脚显示 Markdown 版本链接
    linkToMarkdown = true
    # {{< version 1.0.0 >}} 源文件编辑链接模板，如 "https://github.com/me/site/edit/main/{path}"；
    # {path} 为站内相对路径（如 "content/posts/hello.md"），"" 不显示
    editURL = ""
    # {{< version 0.4.3 >}} 为前置参数 canonicalURL 显示“原文发布于”链接
    linkToCanonical = true
    # {{< version 0.2.4 >}} 在 RSS 中输出全文
    rssFullText = false
    # {{< version 0.4.5 changed >}} 按顺序显示的分享按钮；[] 不显示。可选名称：
    # X, Threads, Facebook, Linkedin, Whatsapp, Viber, Pinterest, Tumblr, HackerNews, Reddit,
    # VK, Buffer, Xing, Line, Instapaper, Flipboard, Weibo, Blogger, Odnoklassniki, Evernote,
    # Trello, Diaspora, Mix, Telegram, Bluesky, Email, Douban, Qzone, Pinboard, WordPress
    share = ["X", "Threads", "Facebook", "HackerNews", "Line", "Weibo", "Diaspora", "Telegram"]
    # {{< version 0.2.0 >}} 目录
    [params.page.toc]
      # 为文章和文档启用目录（其他页面需在前置参数设 `toc: true`）
      enable = true
      # {{< version 0.2.9 >}} 在正文前保留静态目录
      keepStatic = false
      # 侧边目录自动折叠
      auto = true
    # {{< version 0.2.0 >}} 代码块
    [params.page.code]
      # 显示复制按钮
      copy = true
      # {{< version 1.0.0 >}} 标题栏显示语言图标
      icon = true
      # 超过此行数时默认折叠
      maxShownLines = 50
      # {{< version 0.4.2 >}} 默认显示行号
      # 可在代码块标题栏切换
      lineNos = false
      # {{< version 0.4.2 >}} 默认自动换行
      # 可在代码块标题栏切换
      wrap = false
    [params.page.code.render]
      # 渲染 goat 代码块为图表
      goat = true
      # 渲染 mermaid 代码块为图表
      mermaid = true
      # {{< version 1.0.0 >}} 渲染 echarts 代码块为图表
      echarts = true
    # {{< version 0.4.2 >}} Mermaid 图表
    [params.page.mermaid]
      # mermaid 代码块与 shortcode 渲染器 ["pele", "mermaid"]
      # "pele"：轻量 {{< link "https://pele.run" Pele >}} 渲染器，配色随主题实时更新，
      # 但布局与 Mermaid 不同，不支持 HTML 标签和点击回调
      # "mermaid"：{{< link "https://mermaid.js.org" Mermaid >}} 库
      renderer = "pele"
    # {{< version 0.2.0 changed >}} {{< link "https://katex.org/" KaTeX >}} 数学公式
    [params.page.math]
      enable = false
      # {{< version 0.2.11 changed >}} 默认行内定界符是 $ ... $ 和 \( ... \)
      inlineLeftDelimiter = ""
      inlineRightDelimiter = ""
      # {{< version 0.2.11 changed >}} 默认块定界符是 $$ ... $$、\[ ... \]、\begin{equation} ... \end{equation} 和一些其它的函数
      blockLeftDelimiter = ""
      blockRightDelimiter = ""
      # KaTeX 插件 copy_tex
      copyTex = true
      # KaTeX 插件 mhchem
      mhchem = true
    # {{< version 0.2.0 >}} {{< link "https://docs.mapbox.com/mapbox-gl-js" "Mapbox GL JS" >}} 配置
    [params.page.mapbox]
      # Mapbox GL JS 的 access token
      accessToken = ""
      # 浅色主题的地图样式
      lightStyle = "mapbox://styles/mapbox/light-v11?optimize=true"
      # 深色主题的地图样式
      darkStyle = "mapbox://styles/mapbox/dark-v11?optimize=true"
      # 是否添加 {{< link "https://docs.mapbox.com/mapbox-gl-js/api#navigationcontrol" NavigationControl >}}
      navigation = true
      # 是否添加 {{< link "https://docs.mapbox.com/mapbox-gl-js/api#geolocatecontrol" GeolocateControl >}}
      geolocate = true
      # 是否添加 {{< link "https://docs.mapbox.com/mapbox-gl-js/api#scalecontrol" ScaleControl >}}
      scale = true
      # 是否添加 {{< link "https://docs.mapbox.com/mapbox-gl-js/api#fullscreencontrol" FullscreenControl >}}
      fullscreen = true
    # {{< version 0.4.0 >}} music shortcode 的配置，平台歌曲通过 {{< link "https://github.com/metowolf/Meting" "Meting" >}} API 获取
    [params.page.music]
      # Meting API 地址，支持 :server、:type、:id、:auth 和 :r 占位符
      api = "https://api.injahow.cn/meting/?server=:server&type=:type&id=:id&r=:r"
    # {{< version 0.2.0 changed >}} 评论系统设置
    [params.page.comment]
      enable = false
      # {{< version 0.4.3 >}} 页面使用的评论系统，参见 {{< link "/docs/configuration/comments/#one-system" "每个页面一个评论系统" >}}
      # 可选 "disqus"、"gitalk"、"telegram"、"utterances"、
      # "giscus"、"waline"、"twikoo"、"mastodon"、"comentario" 和 "remark42"；为空时不显示评论
      type = ""
      # {{< link "https://disqus.com/" Disqus >}} 评论系统设置
      [params.page.comment.disqus]
        # Disqus 的 shortname，用来在页面中启用 Disqus 评论系统
        shortname = ""
      # {{< link "https://github.com/gitalk/gitalk" Gitalk >}} 评论系统设置
      # clientSecret 会公开在启用 Gitalk 的页面中，参见 {{< link "/docs/configuration/comments/#choose" "关于评论系统" >}}
      [params.page.comment.gitalk]
        owner = ""
        repo = ""
        clientId = ""
        clientSecret = ""
      # {{< version 0.2.0 >}} {{< link "https://comments.app/" "Telegram Comments" >}} 评论系统设置
      [params.page.comment.telegram]
        siteID = ""
        limit = 5
        height = ""
        color = ""
        colorful = true
        dislikes = false
        outlined = false
      # {{< version 0.2.5 >}} {{< link "https://utteranc.es/" "utterances" >}} 评论系统设置
      [params.page.comment.utterances]
        # owner/repo
        repo = ""
        issueTerm = "pathname"
        label = ""
        lightTheme = "github-light"
        darkTheme = "github-dark"
      # giscus comment 评论系统设置（https://giscus.app/zh-CN）
      [params.page.comment.giscus]
        # 你可以参考官方文档来使用下列配置
        repo = ""
        repoId = ""
        category = "Announcements"
        categoryId = ""
        # 为空时自动适配当前主题 i18n 配置
        lang = ""
        mapping = "pathname"
        reactionsEnabled = "1"
        emitMetadata = "0"
        inputPosition = "bottom"
        lazyLoading = false
        lightTheme = "light"
        darkTheme = "dark"
      # {{< version 0.3.1 >}} {{< link "https://waline.js.org/" "Waline" >}} 评论系统设置
      # {{< version 0.4.0 changed >}} 内置客户端为 Waline v3，需要 v1.27.1 及以上的 Waline 服务端
      [params.page.comment.waline]
        serverURL = ""
        # 为空时自动适配当前主题 i18n 配置
        lang = ""
        # 表情预设，为空时使用 Waline 的默认值
        emoji = []
        # {{< version 0.4.3 >}} {{< version 0.4.4 changed >}} 在文章末尾显示文章的浏览量，读者接近评论区时由 Waline 服务端统计
        # 浏览量按解码后的页面路径查找，与 Valine 的存储方式相同，因此 Waline 服务端保留 Valine 的 Counter 表
        # （仍在 LeanCloud 中，或与评论一起迁移）时，存储的 URL 与这些路径一致的页面会接着原来的计数；
        # 通过 ".../index.html" 访问的页面按这个路径计数，而 Valine 会去掉 "index.html"
        pageview = false
      # {{< version 0.4.3 >}} {{< link "https://twikoo.js.org/" "Twikoo" >}} 评论系统设置，参见 {{< link "/docs/configuration/comments/#twikoo" "Twikoo 评论" >}}
      [params.page.comment.twikoo]
        # Twikoo 服务端地址，或腾讯云云开发环境的 ID
        envId = ""
        # 腾讯云云开发环境的地域，例如 "ap-guangzhou"，为空时使用 Twikoo 的默认值
        region = ""
        # 为空时自动适配当前主题 i18n 配置
        lang = ""
        # {{< version 0.4.4 changed >}} 在文章末尾显示文章的浏览量，由 Twikoo 服务端统计，参见 {{< link "/docs/configuration/comments/#twikoo" "Twikoo 评论" >}}
        pageview = false
      # {{< version 0.4.2 >}} Mastodon（联邦宇宙）评论系统设置，参见 {{< link "/docs/configuration/comments/#mastodon" "Mastodon 评论" >}}
      [params.page.comment.mastodon]
        # 评论来源的帖子链接，在每个页面的前置参数中设置
        url = ""
      # {{< version 0.4.3 >}} {{< link "https://comentario.app/" "Comentario" >}} 评论系统设置，参见 {{< link "/docs/configuration/comments/#comentario" "Comentario 评论" >}}
      [params.page.comment.comentario]
        # Comentario 服务器的地址，它提供 "/comentario.js"
        url = ""
        # 为空时使用页面的语言
        lang = ""
        # 嵌套回复的最大层级，1 表示不嵌套，为 0 时使用 Comentario 的默认值（10）
        maxLevel = 0
        # 实时显示新发表的评论
        liveUpdate = true
        # 使用主题的字体，而不是 Comentario 的字体
        noFonts = true
        # 覆盖 Comentario 样式的样式表地址，或设为 "false" 不加载 Comentario 的样式
        cssOverride = ""
      # {{< version 0.4.3 >}} {{< link "https://remark42.com/" "Remark42" >}} 评论系统设置，参见 {{< link "/docs/configuration/comments/#remark42" "Remark42 评论" >}}
      [params.page.comment.remark42]
        # Remark42 服务器的地址（即其 REMARK_URL），它提供 "/web/embed.mjs"
        host = ""
        # 站点 ID，即服务器的 SITE，为空时使用 Remark42 的默认值 "remark"
        siteId = ""
        # 为空时使用页面的语言
        locale = ""
        # 初始显示的顶层评论数，为 0 时使用 Remark42 的默认值
        maxShownComments = 0
        # 允许读者通过邮件订阅回复
        showEmailSubscription = true
        # 允许读者通过 RSS 订阅评论
        showRssSubscription = true
        # 隐藏格式工具栏和预览按钮
        simpleView = false
        # 隐藏带有 Remark42 链接的页脚
        noFooter = false
    # {{< version 0.2.7 >}} 第三方库配置
    [params.page.library]
      [params.page.library.css]
        # someCSS = "some.css"
        # 位于 "assets/"
        # 或者
        # someCSS = "https://cdn.example.com/some.css"
      [params.page.library.js]
        # someJavascript = "some.js"
        # 位于 "assets/"
        # 或者
        # someJavascript = "https://cdn.example.com/some.js"
    # {{< version 0.2.10 changed >}} 页面 SEO 配置
    [params.page.seo]
      # 图片 URL
      images = []
      # 出版者信息
      [params.page.seo.publisher]
        name = ""
        logoUrl = ""

  # {{< version 0.2.5 >}} 打字机动画
  [params.typeit]
    # 每步打字间隔（毫秒）
    speed = 100
    # 光标闪烁间隔（毫秒）
    cursorSpeed = 1000
    # 光标字符（支持 HTML）
    cursorChar = "|"
    # 结束后光标保留时间（毫秒，-1 表示永久）
    duration = -1

  # 网站验证代码（Google/Bing/Yandex/Pinterest/Baidu）
  [params.verification]
    google = ""
    bing = ""
    yandex = ""
    pinterest = ""
    baidu = ""

  # {{< version 0.4.0 >}} 安全
  [params.security]
    # 无法设置 HTTP 响应头时的 Content-Security-Policy meta 标签
    # https://content-security-policy.com/examples/meta/
    # {{< version 0.4.4 changed >}} 策略字符串或可扩展指令表，见 {{< link "/docs/configuration/cdn-and-csp/#csp" "Content-Security-Policy" >}}
    contentSecurityPolicy = ""
    # {{< version 0.4.2 >}} <meta name="referrer"> 策略
    # 设为 "no-referrer" 可不发送 Referer 请求头
    referrerPolicy = "strict-origin-when-cross-origin"
    # {{< version 0.4.2 >}} Mermaid 安全级别 ["strict", "loose"]（renderer = "mermaid" 时生效）
    # "loose" 允许点击事件与 HTML 标签
    mermaidSecurityLevel = "strict"

  # {{< version 0.2.10 >}} 网站 SEO
  [params.seo]
    # 图片 URL
    image = ""
    # 缩略图 URL
    thumbnailUrl = ""

  # {{< version 0.2.0 >}} 网站统计
  [params.analytics]
    # 在文章页脚显示 GoatCounter 浏览量（需配置 goatCounter.code）
    enable = false
    # Google Analytics
    [params.analytics.google]
      id = ""
      # {{< version 0.3.1 >}} 遵循浏览器的“Do Not Track”
      respectDoNotTrack = false
    # Fathom Analytics
    [params.analytics.fathom]
      id = ""
      # 自托管追踪器地址
      server = ""
    # Plausible Analytics
    [params.analytics.plausible]
      dataDomain = ""
    # Yandex Metrica
    [params.analytics.yandexMetrica]
      id = ""
    # {{< version 0.3.1 >}} GoatCounter Analytics
    [params.analytics.goatCounter]
      # 站点代码（https://<code>.goatcounter.com 中的 code）
      code = ""

  # {{< version 0.2.7 >}} Cookie 许可
  [params.cookieconsent]
    enable = false
    # {{< version 0.4.5 >}} "notice" 或 "opt-in"，见 {{< link "/docs/configuration/analytics-and-consent/#cookie-consent" "Cookie 许可" >}}
    mode = "notice"
    # {{< version 0.4.5 >}} 再次弹窗的间隔天数（0 表示不再提示）
    expires = 365
    # 弹窗文案（留空用默认翻译）
    [params.cookieconsent.content]
      # "opt-in" 模式须写成包含服务名的问句
      message = ""
      # {{< version 0.4.5 changed >}} 文案后的链接文字与地址（未设 href 时不显示）
      link = ""
      href = ""
      # "notice" 模式按钮文案
      dismiss = ""
      # {{< version 0.4.5 >}} "opt-in" 模式按钮文案
      allow = ""
      deny = ""

  # {{< version 0.4.3 changed >}} 第三方库 CDN
  [params.cdn]
    # CDN 数据文件名；"" 表示使用主题自带本地文件
    # ["jsdelivr.yml", "jsdelivr.fastly.yml", "jsdelivr.cloudflare.yml", "unpkg.yml"]
    # 内置文件位于主题 "assets/data/cdn/"
    # 自定义文件放至项目下的
    # "assets/data/cdn/"
    data = ""

# Hugo 解析配置
[markup]
  # {{< link "https://gohugo.io/content-management/syntax-highlighting" "语法高亮设置" >}}
  [markup.highlight]
    codeFences = true
    guessSyntax = true
    lineNos = true
    lineNumbersInTable = true
    # 必须为 false
    # ({{< link "https://github.com/dillonzq/LoveIt/issues/158" >}})
    noClasses = false
  # Goldmark 自 Hugo 0.60 起为默认 Markdown 解析器
  [markup.goldmark]
    [markup.goldmark.extensions]
      definitionList = true
      footnote = true
      linkify = true
      strikethrough = true
      table = true
      taskList = true
      typographer = true
    [markup.goldmark.renderer]
      # 允许在 Markdown 中写原生 HTML
      unsafe = true
  # 目录
  [markup.tableOfContents]
    startLevel = 2
    endLevel = 6

# 网站地图
[sitemap]
  changefreq = "weekly"
  filename = "sitemap.xml"
  priority = 0.5

# {{< link "https://gohugo.io/content-management/urls#permalinks" "Permalinks 配置" >}}
[Permalinks]
  # posts = ":year/:month/:contentbasename"
  posts = ":contentbasename"

# {{< link "https://gohugo.io/configuration/privacy/" "隐私信息配置" >}}
[privacy]
  # {{< version 0.3.1 changed >}} Google Analytics 隐私设置（也可在 params.analytics.google 配置）
  [privacy.googleAnalytics]
    # ...
  [privacy.twitter]
    # ...
  [privacy.youtube]
    # ...

# {{< version 0.4.2 >}} llms.txt 输出格式，见 {{< link "/docs/configuration/markdown-and-llms/" "Markdown 输出和 llms.txt" >}}
[outputFormats.llms]
  baseName = "llms"
  mediaType = "text/plain"
  isPlainText = true
  notAlternative = true

# {{< version 0.4.5 >}} llms-full.txt 输出格式，见 {{< link "/docs/configuration/markdown-and-llms/" "Markdown 输出和 llms.txt" >}}
[outputFormats.llmsfull]
  baseName = "llms-full"
  mediaType = "text/plain"
  isPlainText = true
  notAlternative = true

# 输出格式
[outputs]
  # {{< version 0.4.2 changed >}}
  home = ["HTML", "RSS", "JSON", "llms"]
  # Hugo 内置的 "markdown" 格式用于生成 .md 页面
  page = ["HTML", "markdown"]
  section = ["HTML", "RSS"]
  taxonomy = ["HTML", "RSS"]
```

{{< admonition >}}
各项功能的详细配置见[配置](/docs/configuration/)下的其他页面。
{{< /admonition >}}

![完整配置下的预览](complete-configuration-preview.zh-cn.png "完整配置下的预览")
