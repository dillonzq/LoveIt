---
weight: 211
title: "完整配置清单"
description: "包含全部主题参数和 Hugo 全局设置的完整 hugo.toml 参考示例。"
lightbox: true
---

下面的 `hugo.toml` 示例包含 [Hugo 全局配置](https://gohugo.io/configuration/)、[菜单配置](/docs/getting-started/first-site/#basic-configuration)和主题参数。请按需选用，示例中的 Git、输出格式和固定链接等设置会改变网站行为。

请打开下面的代码块查看完整的示例配置 :(far fa-hand-point-down)::

```toml
baseURL = "http://example.org/"

# 更改使用 Hugo 构建网站时使用的默认主题
# 作为 Hugo 模块时为主题的模块路径, 主题位于 "themes/LoveIt" 目录时为 "LoveIt"
theme = "github.com/dillonzq/LoveIt"

# 网站标题
title = "我的全新 Hugo 网站"

defaultContentLanguage = "zh-cn"
# 网站语言 ["en", "zh-CN", "fr", "pl", ...]
locale = "zh-CN"
# 语言名称 ["English", "简体中文", "Français", "Polski", ...]
label = "简体中文"
# 是否包括中日韩文字
hasCJKLanguage = true

# 版权描述，仅仅用于 SEO
copyright = ""

# 是否使用 robots.txt
enableRobotsTXT = true
# 是否使用 git 信息
enableGitInfo = true
# 是否使用 emoji 代码
enableEmoji = true

# 分页配置
[pagination]
  disableAliases = false
  pagerSize = 10
  path = "page"

# 菜单配置
[menu]
  [[menu.main]]
    weight = 1
    identifier = "posts"
    # 你可以在名称 (允许 HTML 格式) 之前添加其他信息, 例如图标
    pre = ""
    # 你可以在名称 (允许 HTML 格式) 之后添加其他信息, 例如图标
    post = ""
    name = "文章"
    url = "/posts/"
    # 当你将鼠标悬停在此菜单链接上时, 将显示的标题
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
  # 网站默认主题样式 ["auto", "light", "dark"]
  defaultTheme = "auto"
  # 公共 git 仓库路径，仅在 enableGitInfo 设为 true 时有效
  gitRepo = ""
  # {{< version 0.1.1 >}} 哪种哈希函数用来 SRI, 为空时表示不使用 SRI
  # ["sha256", "sha384", "sha512", "md5"]
  fingerprint = ""
  # {{< version 0.2.0 >}} 日期格式
  dateFormat = "2006-01-02"
  # 网站标题, 用于 Open Graph 和 Twitter Cards, 仅在网站没有标题时使用
  title = ""
  # 网站描述, 用于 RSS, SEO, Open Graph 和 Twitter Cards
  description = "这是我的全新 Hugo 网站"
  # 页面没有图片时用于 Open Graph 和 Twitter Cards 的默认图片 (位于 "static/" 或 "assets/" 下的路径, 或者 URL)
  images = []

  # 作者配置
  [params.author]
    name = "xxxx"
    email = ""
    link = ""
    # {{< version 0.4.2 >}} 文章元信息中代替用户图标显示的作者头像 (位于 "static/" 或 "assets/" 下的路径, 或者 URL)
    avatar = ""
    # {{< version 0.4.3 >}} 结构化数据 (JSON-LD) 中作者的职位
    jobTitle = ""
    # {{< version 0.4.3 >}} 结构化数据 (JSON-LD) 中作者的个人主页 URL, 例如 GitHub, LinkedIn 或 Mastodon
    sameAs = []
    # {{< version 0.4.5 >}} 结构化数据 (JSON-LD) 中作者的其他名字, 例如昵称
    alternateName = ""

  # {{< version 0.4.3 >}} 其他作者, 在前置参数中用其键名引用, 例如 "author: alice" 或 "authors: [alice, bob]"
  # 选项与 params.author 相同 (email 除外)
  [params.authors.alice]
    name = "Alice"
    link = ""
    avatar = ""
    jobTitle = ""
    sameAs = []

  # 页面头部导航栏配置
  [params.header]
    # 桌面端导航栏模式 ["fixed", "normal", "auto"]
    desktopMode = "fixed"
    # 移动端导航栏模式 ["fixed", "normal", "auto"]
    mobileMode = "auto"
    # {{< version 0.2.0 >}} 页面头部导航栏标题配置
    [params.header.title]
      # LOGO 的 URL
      logo = ""
      # {{< version 0.4.5 changed >}} 标题名称, 未设置时使用网站标题; 设为空字符串则不显示
      # name = "我的全新 Hugo 网站"
      # 你可以在名称 (允许 HTML 格式) 之前添加其他信息, 例如图标
      pre = ""
      # 你可以在名称 (允许 HTML 格式) 之后添加其他信息, 例如图标
      post = ""
      # {{< version 0.2.5 >}} 是否为标题显示打字机动画
      typeit = false

  # 页面底部信息配置
  [params.footer]
    enable = true
    # {{< version 0.2.0 >}} 自定义内容 (支持 HTML 格式)
    custom = ''
    # {{< version 0.2.0 >}} 是否显示 Hugo 和主题信息
    hugo = true
    # {{< version 0.2.0 >}} 是否显示版权信息
    copyright = true
    # {{< version 0.2.0 >}} 是否显示作者
    author = true
    # 网站创立年份
    since = 2022
    # ICP 备案信息，仅在中国使用 (支持 HTML 格式)
    icp = ""
    # 许可协议信息 (支持 HTML 格式)
    license = ""

  # {{< version 0.2.0 >}} Section 页面配置
  [params.section]
    # {{< version 1.0.0 >}} section 页面列出页面的样式 ("archive", "summary", "simple", "cards" 或 "none")
    listStyle = "archive"
    # section 页面每页列出的页面数量
    paginate = 20
    # 日期格式 (月和日)
    dateFormat = "01-02"
    # RSS 条目数量
    rss = 10

  # {{< version 0.2.0 >}} List (目录或标签) 页面配置
  [params.list]
    # list 页面每页列出的页面数量
    paginate = 20
    # 日期格式 (月和日)
    dateFormat = "01-02"
    # RSS 条目数量
    rss = 10

  # {{< version 0.2.0 >}} 应用图标配置
  [params.app]
    # 当添加到 iOS 主屏幕或者 Android 启动器时的标题, 覆盖默认标题, 为空时使用网站标题
    title = ""
    # 是否隐藏网站图标资源链接
    noFavicon = false
    # 更现代的 SVG 网站图标, 可替代旧的 .png 和 .ico 文件
    svgFavicon = ""
    # 浅色主题下的浏览器主题色
    themeColor = "#ffffff"
    # {{< version 0.4.3 >}} 深色主题下的浏览器主题色
    themeColorDark = "#1b1c20"

  # {{< version 0.2.0 >}} 搜索配置
  [params.search]
    enable = false
    # {{< version 0.4.3 changed >}} 搜索引擎的类型 ["fuse", "algolia", "pagefind", "hugo"]
    type = "fuse"
    # 页面内容最长索引长度
    contentLength = 4000
    # 搜索框的占位提示语
    placeholder = ""
    # {{< version 0.2.1 >}} 最大结果数目
    maxResultLength = 10
    # {{< version 0.2.3 >}} 结果内容片段长度
    snippetLength = 30
    # {{< version 0.2.1 >}} 搜索结果中高亮部分的 HTML 标签
    highlightTag = "em"
    # {{< version 0.2.4 >}} 是否在搜索索引中使用基于 baseURL 的绝对路径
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
      ignoreLocation = true # {{< version 0.4.3 changed >}} 在内容的任意位置匹配
    # {{< version 0.4.0 >}} {{< link "https://pagefind.app/" "Pagefind" >}} 配置
    [params.search.pagefind]
      # Pagefind 索引所在目录, 相对于 baseURL
      basePath = "/_pagefind/"

  # 首页配置
  [params.home]
    # {{< version 1.0.0 >}} {{< link "/docs/content/home-and-landing/#home-template" "首页模板" >}}:
    # "profile", "landing" 或你自己的模板名
    template = "profile"
    # {{< version 0.2.0 >}} RSS 条目数量
    rss = 10
    # 首页个人信息
    [params.home.profile]
      enable = true
      # Gravatar 邮箱，用于优先在首页显示的头像
      gravatarEmail = ""
      # 首页显示头像的 URL
      avatarURL = ""
      # {{< version 0.2.7 changed >}} 首页显示的网站标题 (支持 HTML 格式)
      title = ""
      # 首页显示的网站副标题 (允许 HTML 格式)
      subtitle = "这是我的全新 Hugo 网站"
      # 是否为副标题显示打字机动画
      typeit = true
      # {{< version 0.4.0 >}} 副标题下方显示的额外文本, 例如引用或简短介绍 (支持 HTML 格式)
      extra = ""
      # {{< version 0.4.0 >}} 是否以斜体显示额外文本
      extraItalic = true
      # {{< version 0.4.5 changed >}} 是否显示社交账号,
      # 也可以是要按顺序显示的账号列表, 例如 ["GitHub", "Email", "RSS"]
      social = true
      # {{< version 0.2.0 >}} 免责声明 (支持 HTML 格式)
      disclaimer = ""
    # 首页文章列表
    [params.home.posts]
      enable = true
      # {{< version 1.0.0 >}} 首页和首页 RSS 列出的栏目
      sections = ["posts"]
      # 首页每页显示文章数量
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
    Wellfound = "" # {{< version 0.4.3 changed >}} 原名 Angellist, 原名仍然可用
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

  # {{< version 0.4.3 >}} 图片配置
  [params.image]
    # 内容图片 (Markdown 图片, image shortcode, 特色图片) srcset 中 WebP 副本的宽度 (像素), 从小到大;
    # 不小于图片宽度的值会合并为一个原始宽度的副本, 最大的宽度是副本宽度的上限;
    # src 使用不超过 1024 像素的最宽副本 (没有时使用最窄的副本); [] 关闭副本
    widths = [480, 768, 1024, 1440, 1920]
    # 这些图片的 sizes 属性, 告诉浏览器图片显示的宽度 ("" 使用主题内容栏的宽度)
    sizes = ""

  # {{< version 0.2.0 changed >}} 页面全局配置
  [params.page]
    # {{< version 0.2.0 >}} 是否在首页隐藏一篇文章
    hiddenFromHomePage = false
    # {{< version 0.2.0 >}} 是否在搜索结果中隐藏一个页面
    hiddenFromSearch = false
    # {{< version 0.4.3 >}} 是否要求搜索引擎不收录一个页面, 参见 {{< link "/docs/configuration/seo/#robots" "搜索引擎和 robots.txt" >}}
    hiddenFromSearchEngines = false
    # {{< version 0.4.5 >}} 是否在灯箱中打开内容中带链接的图片 (例如有标题的图片)
    lightbox = false
    # {{< version 0.2.0 >}} 是否使用 ruby 扩展语法
    ruby = true
    # {{< version 0.2.0 >}} 是否使用 fraction 扩展语法
    fraction = true
    # {{< version 0.2.0 >}} 是否使用 fontawesome 扩展语法
    fontawesome = true
    # {{< version 0.4.2 >}} 何时加载 Font Awesome 样式和字体 ["auto", true, false]
    # "auto": 仅在含有无法内联为 SVG 的图标 (例如 "fas fa-spinner fa-spin") 的页面加载;
    # true: 总是加载, 例如你自己的布局或脚本添加了 Font Awesome 类; false: 从不加载
    fontawesomeCSS = "auto"
    # 是否在文章页面显示原始 Markdown 文档链接
    linkToMarkdown = true
    # {{< version 1.0.0 >}} 编辑文章或文档源文件的链接, 例如 "https://github.com/me/site/edit/main/{path}",
    # 其中 {path} 是文件在网站中的路径, 例如 "content/posts/hello.md"; "" 表示不显示
    editURL = ""
    # {{< version 0.4.3 >}} 是否在文章中显示 "原文发布于" 及指向前置参数 canonicalURL 的链接
    linkToCanonical = true
    # {{< version 0.2.4 >}} 是否在 RSS 中显示全文内容
    rssFullText = false
    # {{< version 0.4.5 changed >}} 文章页面的分享按钮, 按顺序显示; [] 表示不显示. 可用的名称:
    # X, Threads, Facebook, Linkedin, Whatsapp, Viber, Pinterest, Tumblr, HackerNews, Reddit,
    # VK, Buffer, Xing, Line, Instapaper, Flipboard, Weibo, Blogger, Odnoklassniki, Evernote,
    # Trello, Diaspora, Mix, Telegram, Bluesky, Email, Douban, Qzone, Pinboard, WordPress
    share = ["X", "Threads", "Facebook", "HackerNews", "Line", "Weibo", "Diaspora", "Telegram"]
    # {{< version 0.2.0 >}} 目录配置
    [params.page.toc]
      # 是否使用文章和文档的目录, 其他页面需要在前置参数中设置 `toc: true`
      enable = true
      # {{< version 0.2.9 >}} 是否保持使用正文前面的静态目录
      keepStatic = false
      # 是否使侧边目录自动折叠展开
      auto = true
    # {{< version 0.2.0 >}} 代码配置
    [params.page.code]
      # 是否显示代码块的复制按钮
      copy = true
      # {{< version 1.0.0 >}} 是否在代码块的标题栏中显示语言图标
      icon = true
      # 代码行数超过此值时，默认折叠整个代码块
      maxShownLines = 50
      # {{< version 0.4.2 >}} 是否默认显示代码块的行号
      # 读者可以通过代码块标题栏中的按钮切换
      lineNos = false
      # {{< version 0.4.2 >}} 是否默认对代码块的长行自动换行
      # 读者可以通过代码块标题栏中的按钮切换
      wrap = false
    [params.page.code.render]
      # 是否渲染代码块中的 goat 图表
      goat = true
      # 是否渲染代码块中的 mermaid 图表
      mermaid = true
      # {{< version 1.0.0 >}} 是否将 echarts 代码块渲染为图表
      echarts = true
    # {{< version 0.4.2 >}} Mermaid 图表配置
    [params.page.mermaid]
      # mermaid 代码块和 shortcode 的渲染器 ["pele", "mermaid"]
      # "pele": 轻量的 {{< link "https://pele.run" Pele >}} 渲染器, 切换主题时只更新颜色而不重新渲染,
      # 但它的布局与 Mermaid 不同, 并且不支持 HTML 标签和点击回调
      # "mermaid": {{< link "https://mermaid.js.org" Mermaid >}} 库
      renderer = "pele"
    # {{< version 0.2.0 changed >}} {{< link "https://katex.org/" KaTeX >}} 数学公式
    [params.page.math]
      enable = false
      # {{< version 0.2.11 changed >}} 默认行内定界符是 $ ... $ 和 \( ... \)
      inlineLeftDelimiter = ""
      inlineRightDelimiter = ""
      # {{< version 0.2.11 changed >}} 默认块定界符是 $$ ... $$, \[ ... \],  \begin{equation} ... \end{equation} 和一些其它的函数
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
    # {{< version 0.4.0 >}} music shortcode 的配置, 平台歌曲通过 {{< link "https://github.com/metowolf/Meting" "Meting" >}} API 获取
    [params.page.music]
      # Meting API 地址, 支持 :server, :type, :id, :auth 和 :r 占位符
      api = "https://api.injahow.cn/meting/?server=:server&type=:type&id=:id&r=:r"
    # {{< version 0.2.0 changed >}} 评论系统设置
    [params.page.comment]
      enable = false
      # {{< version 0.4.3 >}} 页面使用的评论系统, 参见 {{< link "/docs/configuration/comments/#one-system" "每个页面一个评论系统" >}}
      # 可选 "disqus", "gitalk", "telegram", "utterances",
      # "giscus", "waline", "twikoo", "mastodon", "comentario" 和 "remark42"; 为空时不显示评论
      type = ""
      # {{< link "https://disqus.com/" Disqus >}} 评论系统设置
      [params.page.comment.disqus]
        # Disqus 的 shortname，用来在页面中启用 Disqus 评论系统
        shortname = ""
      # {{< link "https://github.com/gitalk/gitalk" Gitalk >}} 评论系统设置
      # clientSecret 会公开在启用 Gitalk 的页面中, 参见 {{< link "/docs/configuration/comments/#choose" "关于评论系统" >}}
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
      # giscus comment 评论系统设置 (https://giscus.app/zh-CN)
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
      # {{< version 0.4.0 changed >}} 内置客户端为 Waline v3, 需要 v1.27.1 及以上的 Waline 服务端
      [params.page.comment.waline]
        serverURL = ""
        # 为空时自动适配当前主题 i18n 配置
        lang = ""
        # 表情预设, 为空时使用 Waline 的默认值
        emoji = []
        # {{< version 0.4.3 >}} {{< version 0.4.4 changed >}} 在文章末尾显示文章的浏览量, 读者接近评论区时由 Waline 服务端统计
        # 浏览量按解码后的页面路径查找, 与 Valine 的存储方式相同, 因此 Waline 服务端保留 Valine 的 Counter 表
        # (仍在 LeanCloud 中, 或与评论一起迁移) 时, 存储的 URL 与这些路径一致的页面会接着原来的计数;
        # 通过 ".../index.html" 访问的页面按这个路径计数, 而 Valine 会去掉 "index.html"
        pageview = false
      # {{< version 0.4.3 >}} {{< link "https://twikoo.js.org/" "Twikoo" >}} 评论系统设置, 参见 {{< link "/docs/configuration/comments/#twikoo" "Twikoo 评论" >}}
      [params.page.comment.twikoo]
        # Twikoo 服务端地址, 或腾讯云云开发环境的 ID
        envId = ""
        # 腾讯云云开发环境的地域, 例如 "ap-guangzhou", 为空时使用 Twikoo 的默认值
        region = ""
        # 为空时自动适配当前主题 i18n 配置
        lang = ""
        # {{< version 0.4.4 changed >}} 在文章末尾显示文章的浏览量, 由 Twikoo 服务端统计, 参见 {{< link "/docs/configuration/comments/#twikoo" "Twikoo 评论" >}}
        pageview = false
      # {{< version 0.4.2 >}} Mastodon (联邦宇宙) 评论系统设置, 参见 {{< link "/docs/configuration/comments/#mastodon" "Mastodon 评论" >}}
      [params.page.comment.mastodon]
        # 评论来源的帖子链接, 在每个页面的前置参数中设置
        url = ""
      # {{< version 0.4.3 >}} {{< link "https://comentario.app/" "Comentario" >}} 评论系统设置, 参见 {{< link "/docs/configuration/comments/#comentario" "Comentario 评论" >}}
      [params.page.comment.comentario]
        # Comentario 服务器的地址, 它提供 "/comentario.js"
        url = ""
        # 为空时使用页面的语言
        lang = ""
        # 嵌套回复的最大层级, 1 表示不嵌套, 为 0 时使用 Comentario 的默认值 (10)
        maxLevel = 0
        # 实时显示新发表的评论
        liveUpdate = true
        # 使用主题的字体, 而不是 Comentario 的字体
        noFonts = true
        # 覆盖 Comentario 样式的样式表地址, 或设为 "false" 不加载 Comentario 的样式
        cssOverride = ""
      # {{< version 0.4.3 >}} {{< link "https://remark42.com/" "Remark42" >}} 评论系统设置, 参见 {{< link "/docs/configuration/comments/#remark42" "Remark42 评论" >}}
      [params.page.comment.remark42]
        # Remark42 服务器的地址 (即其 REMARK_URL), 它提供 "/web/embed.mjs"
        host = ""
        # 站点 ID, 即服务器的 SITE, 为空时使用 Remark42 的默认值 "remark"
        siteId = ""
        # 为空时使用页面的语言
        locale = ""
        # 初始显示的顶层评论数, 为 0 时使用 Remark42 的默认值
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

  # {{< version 0.2.5 >}} 打字动画配置
  [params.typeit]
    # 每一步的打字速度 (单位是毫秒)
    speed = 100
    # 光标的闪烁速度 (单位是毫秒)
    cursorSpeed = 1000
    # 光标的字符 (支持 HTML 格式)
    cursorChar = "|"
    # 打字结束之后光标的持续时间 (单位是毫秒, "-1" 代表无限大)
    duration = -1

  # 网站验证代码，用于 Google/Bing/Yandex/Pinterest/Baidu
  [params.verification]
    google = ""
    bing = ""
    yandex = ""
    pinterest = ""
    baidu = ""

  # {{< version 0.4.0 >}} 安全配置
  [params.security]
    # 当无法设置 HTTP 响应头时使用的 Content-Security-Policy meta 标签
    # https://content-security-policy.com/examples/meta/
    # {{< version 0.4.4 changed >}} 一条策略字符串, 或者页面可以扩展的指令表, 参见 {{< link "/docs/configuration/cdn-and-csp/#csp" "Content-Security-Policy" >}}
    contentSecurityPolicy = ""
    # {{< version 0.4.2 >}} <meta name="referrer"> 标签的引荐来源策略
    # 设置为 "no-referrer" 则完全不发送 Referer 请求头
    referrerPolicy = "strict-origin-when-cross-origin"
    # {{< version 0.4.2 >}} Mermaid 安全级别 ["strict", "loose"], 在 params.page.mermaid.renderer 为 "mermaid" 时使用
    # "loose" 允许图表中的点击事件和 HTML 标签
    mermaidSecurityLevel = "strict"

  # {{< version 0.2.10 >}} 网站 SEO 配置
  [params.seo]
    # 图片 URL
    image = ""
    # 缩略图 URL
    thumbnailUrl = ""

  # {{< version 0.2.0 >}} 网站分析配置
  [params.analytics]
    # 是否在文章页脚显示 GoatCounter 浏览量 (仅在设置了 goatCounter.code 时有效), 默认不设置
    enable = false
    # Google Analytics
    [params.analytics.google]
      id = ""
      # {{< version 0.3.1 >}} 是否遵循浏览器的 “Do Not Track” 设置
      respectDoNotTrack = false
    # Fathom Analytics
    [params.analytics.fathom]
      id = ""
      # 自行托管追踪器时的主机路径
      server = ""
    # Plausible Analytics
    [params.analytics.plausible]
      dataDomain = ""
    # Yandex Metrica
    [params.analytics.yandexMetrica]
      id = ""
    # {{< version 0.3.1 >}} GoatCounter Analytics
    [params.analytics.goatCounter]
      # 你的站点代码, 即 https://<code>.goatcounter.com 中的 code
      code = ""

  # {{< version 0.2.7 >}} Cookie 许可配置
  [params.cookieconsent]
    enable = false
    # {{< version 0.4.5 >}} "notice" 或 "opt-in", 参见 {{< link "/docs/configuration/analytics-and-consent/#cookie-consent" "Cookie 许可" >}}
    mode = "notice"
    # {{< version 0.4.5 >}} 多少天后弹窗再次出现, 0 表示永不
    expires = 365
    # 弹窗的文本, 默认文本已翻译
    [params.cookieconsent.content]
      # 对于 "opt-in", 请像默认文本一样写成问题并列出服务名称
      message = ""
      # {{< version 0.4.5 changed >}} 文本后的链接文字及其 URL (例如隐私页面), 未设置 URL 时不显示
      link = ""
      href = ""
      # "notice" 的按钮
      dismiss = ""
      # {{< version 0.4.5 >}} "opt-in" 的按钮
      allow = ""
      deny = ""

  # {{< version 0.4.3 changed >}} 第三方库文件的 CDN 设置
  [params.cdn]
    # CDN 数据文件名称, 默认是 "" (使用主题自带的库文件)
    # ["jsdelivr.yml", "jsdelivr.fastly.yml", "jsdelivr.cloudflare.yml", "unpkg.yml"]
    # 位于主题的 "assets/data/cdn/" 目录
    # 可以在你的项目下相同路径存放你自己的数据文件:
    # "assets/data/cdn/"
    data = ""

# Hugo 解析文档的配置
[markup]
  # {{< link "https://gohugo.io/content-management/syntax-highlighting" "语法高亮设置" >}}
  [markup.highlight]
    codeFences = true
    guessSyntax = true
    lineNos = true
    lineNumbersInTable = true
    # false 是必要的设置
    # ({{< link "https://github.com/dillonzq/LoveIt/issues/158" >}})
    noClasses = false
  # Goldmark 是 Hugo 0.60 以来的默认 Markdown 解析库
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
      # 是否在文档中直接使用 HTML 标签
      unsafe = true
  # 目录设置
  [markup.tableOfContents]
    startLevel = 2
    endLevel = 6

# 网站地图配置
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
  # {{< version 0.3.1 changed >}} Google Analytics 相关隐私设置 (也能在 params.analytics.google 配置)
  [privacy.googleAnalytics]
    # ...
  [privacy.twitter]
    # ...
  [privacy.youtube]
    # ...

# {{< version 0.4.2 >}} llms.txt 的输出格式, 参见 {{< link "/docs/configuration/markdown-and-llms/" "Markdown 输出和 llms.txt" >}}
[outputFormats.llms]
  baseName = "llms"
  mediaType = "text/plain"
  isPlainText = true
  notAlternative = true

# {{< version 0.4.5 >}} llms-full.txt 的输出格式, 参见 {{< link "/docs/configuration/markdown-and-llms/" "Markdown 输出和 llms.txt" >}}
[outputFormats.llmsfull]
  baseName = "llms-full"
  mediaType = "text/plain"
  isPlainText = true
  notAlternative = true

# 用于 Hugo 输出文档的设置
[outputs]
  # {{< version 0.4.2 changed >}}
  home = ["HTML", "RSS", "JSON", "llms"]
  # "markdown" 是 Hugo 内置的输出格式, 用于生成页面的 .md 版本
  page = ["HTML", "markdown"]
  section = ["HTML", "RSS"]
  taxonomy = ["HTML", "RSS"]
```

{{< admonition >}}
各项功能的详细配置见[配置](/docs/configuration/)下的其他页面。
{{< /admonition >}}

![完整配置下的预览](complete-configuration-preview.zh-cn.png "完整配置下的预览")
