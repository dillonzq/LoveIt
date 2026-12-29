---
weight: 211
title: "Complete Configuration"
description: "Reference hugo.toml showing every theme option alongside Hugo global settings."
lightbox: true
---

This sample `hugo.toml` combines [Hugo settings](https://gohugo.io/configuration/), [menus](/docs/getting-started/first-site/#basic-configuration), and theme options. Copy only what you need—it changes Git info, output formats, and permalinks.

Expand the code block below for the complete configuration :(far fa-hand-point-down)::

```toml
baseURL = "http://example.org/"

# Default theme
# Hugo Module path, or "LoveIt" for "themes/LoveIt"
theme = "github.com/dillonzq/LoveIt"

# Site title
title = "My New Hugo Site"

# Language code ["en", "zh-CN", "fr", "pl", ...]
locale = "en"
# Language name ["English", "简体中文", "Français", "Polski", ...]
label = "English"
# Enable CJK word count and summary splitting
hasCJKLanguage = false

# Copyright text (used in SEO schema only)
copyright = ""

# Generate robots.txt
enableRobotsTXT = true
# Read Git commit dates
enableGitInfo = true
# Enable emoji codes
enableEmoji = true

# Pagination
[pagination]
  disableAliases = false
  pagerSize = 10
  path = "page"

# Menus
[menu]
  [[menu.main]]
    weight = 1
    identifier = "posts"
    # Optional content before name (HTML allowed), such as an icon
    pre = ""
    # Optional content after name (HTML allowed), such as an icon
    post = ""
    name = "Posts"
    url = "/posts/"
    # Tooltip on hover
    title = ""
  [[menu.main]]
    weight = 2
    identifier = "tags"
    pre = ""
    post = ""
    name = "Tags"
    url = "/tags/"
    title = ""
  [[menu.main]]
    weight = 3
    identifier = "categories"
    pre = ""
    post = ""
    name = "Categories"
    url = "/categories/"
    title = ""

[params]
  # Default theme mode ["auto", "light", "dark"]
  defaultTheme = "auto"
  # Public Git repo URL (used when enableGitInfo is true)
  gitRepo = ""
  # {{< version 0.1.1 >}} SRI hash algorithm; "" disables SRI
  # ["sha256", "sha384", "sha512", "md5"]
  fingerprint = ""
  # {{< version 0.2.0 >}} Date format
  dateFormat = "2006-01-02"
  # Fallback site title for Open Graph and Twitter Cards
  title = ""
  # Site description for RSS, SEO, Open Graph, and Twitter Cards
  description = "This is my new Hugo site"
  # Fallback images for Open Graph and Twitter Cards (path in "static/" or "assets/", or URL)
  images = []

# Author
  [params.author]
    name = "xxxx"
    email = ""
    link = ""
    # {{< version 0.4.2 >}} Author avatar in post meta (path in "static/" or "assets/", or URL)
    avatar = ""
    # {{< version 0.4.3 >}} Author job title in JSON-LD
    jobTitle = ""
    # {{< version 0.4.3 >}} Author profile URLs in JSON-LD (GitHub, LinkedIn, Mastodon, etc.)
    sameAs = []
    # {{< version 0.4.5 >}} Alternate author name in JSON-LD (e.g. nickname)
    alternateName = ""

  # {{< version 0.4.3 >}} Additional authors referenced by key in front matter ("author: alice" or "authors: [alice, bob]")
  # Supports all params.author fields except email
  [params.authors.alice]
    name = "Alice"
    link = ""
    avatar = ""
    jobTitle = ""
    sameAs = []

  # Header
  [params.header]
    # Desktop header mode ["fixed", "normal", "auto"]
    desktopMode = "fixed"
    # Mobile header mode ["fixed", "normal", "auto"]
    mobileMode = "auto"
    # {{< version 0.2.0 >}} Header title
    [params.header.title]
      # Logo URL
      logo = ""
      # {{< version 0.4.5 changed >}} Title text; defaults to site title, "" hides it
      # name = "My New Hugo Site"
      # Optional content before name (HTML allowed), such as an icon
      pre = ""
      # Optional content after name (HTML allowed), such as an icon
      post = ""
      # {{< version 0.2.5 >}} Animate title with TypeIt
      typeit = false

  # Footer
  [params.footer]
    enable = true
    # {{< version 0.2.0 >}} Custom footer HTML
    custom = ''
    # {{< version 0.2.0 >}} Show Hugo and theme credits
    hugo = true
    # {{< version 0.2.0 >}} Show copyright symbol and year
    copyright = true
    # {{< version 0.2.0 >}} Show author
    author = true
    # Site start year
    since = 2022
    # ICP filing info (China, HTML allowed)
    icp = ""
    # License info (HTML allowed)
    license = ""

  # {{< version 0.2.0 >}} Section pages
  [params.section]
    # {{< version 1.0.0 >}} Default section list style ("archive", "summary", "simple", "cards", or "none")
    listStyle = "archive"
    # Pages per section page
    paginate = 20
    # Date format (month and day)
    dateFormat = "01-02"
    # Max RSS items
    rss = 10

  # {{< version 0.2.0 >}} Taxonomy list pages (categories and tags)
  [params.list]
    # Pages per list page
    paginate = 20
    # Date format (month and day)
    dateFormat = "01-02"
    # Max RSS items
    rss = 10

  # {{< version 0.2.0 >}} App icon
  [params.app]
    # App title on iOS/Android home screen; defaults to site title
    title = ""
    # Omit favicon links
    noFavicon = false
    # SVG favicon replacing .png and .ico files
    svgFavicon = ""
    # Browser theme color (light mode)
    themeColor = "#ffffff"
    # {{< version 0.4.3 >}} Browser theme color (dark mode)
    themeColorDark = "#1b1c20"

  # {{< version 0.2.0 >}} Search
  [params.search]
    enable = false
    # {{< version 0.4.3 changed >}} Search engine ["fuse", "algolia", "pagefind", "hugo"]
    type = "fuse"
    # Max indexed length per chunk
    contentLength = 4000
    # Search input placeholder
    placeholder = ""
    # {{< version 0.2.1 >}} Max results shown
    maxResultLength = 10
    # {{< version 0.2.3 >}} Result snippet length
    snippetLength = 30
    # {{< version 0.2.1 >}} HTML tag for highlights
    highlightTag = "em"
    # {{< version 0.2.4 >}} Use absolute URLs based on baseURL in index
    absoluteURL = false
    [params.search.algolia]
      index = ""
      appID = ""
      searchKey = ""
    # {{< version 0.4.0 >}} {{< link "https://fusejs.io/api/options.html" "Fuse.js" >}} options
    [params.search.fuse]
      isCaseSensitive = false
      minMatchCharLength = 2
      findAllMatches = false
      location = 0
      threshold = 0.3
      distance = 100
      ignoreLocation = true # {{< version 0.4.3 changed >}} Match anywhere in content
    # {{< version 0.4.0 >}} {{< link "https://pagefind.app/" "Pagefind" >}} config
    [params.search.pagefind]
      # Pagefind index directory relative to baseURL
      basePath = "/_pagefind/"

  # Home page
  [params.home]
    # {{< version 1.0.0 >}} {{< link "/docs/content/home-and-landing/#home-template" "Home page template" >}}:
    # "profile", "landing", or a custom template name
    template = "profile"
    # {{< version 0.2.0 >}} Max RSS items
    rss = 10
    # Home profile
    [params.home.profile]
      enable = true
      # Gravatar email (takes precedence over avatarURL)
      gravatarEmail = ""
      # Home avatar URL or path
      avatarURL = ""
      # {{< version 0.2.7 changed >}} Profile title (HTML allowed)
      title = ""
      # Profile subtitle (HTML allowed)
      subtitle = "This is my new Hugo site"
      # Animate subtitle with TypeIt
      typeit = true
      # {{< version 0.4.0 >}} Extra text below subtitle (HTML allowed)
      extra = ""
      # {{< version 0.4.0 >}} Render extra text in italic
      extraItalic = true
      # {{< version 0.4.5 changed >}} Show social links (true for all),
      # or an ordered list of names, e.g. ["GitHub", "Email", "RSS"]
      social = true
      # {{< version 0.2.0 >}} Disclaimer (HTML allowed)
      disclaimer = ""
    # Home posts
    [params.home.posts]
      enable = true
      # {{< version 1.0.0 >}} Sections listed on home page and its RSS
      sections = ["posts"]
      # Posts per page
      paginate = 6

  # Social config about the author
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
    Wellfound = "" # {{< version 0.4.3 changed >}} formerly Angellist, which still works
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

  # {{< version 0.4.3 >}} Responsive images
  [params.image]
    # WebP srcset widths (px, ascending) for content images (Markdown, image shortcode, featured);
    # widths >= original become one copy at original width, capped at the largest width;
    # src uses the widest copy <= 1024 px (or the narrowest copy);
    # [] disables WebP copies
    # (see Contents Organization)
    widths = [480, 768, 1024, 1440, 1920]
    # Image sizes attribute; "" uses the theme content column width
    # (applies to processed content images)
    sizes = ""

  # {{< version 0.2.0 changed >}} Page defaults
  [params.page]
    # {{< version 0.2.0 >}} Hide posts from home page
    hiddenFromHomePage = false
    # {{< version 0.2.0 >}} Hide pages from search
    hiddenFromSearch = false
    # {{< version 0.4.3 >}} Ask search engines not to index pages; see {{< link "/docs/configuration/seo/#robots" "Search Engines and robots.txt" >}}
    hiddenFromSearchEngines = false
    # {{< version 0.4.5 >}} Open linked content images in lightbox
    lightbox = false
    # {{< version 0.2.0 >}} Enable ruby extended syntax
    ruby = true
    # {{< version 0.2.0 >}} Enable fraction extended syntax
    fraction = true
    # {{< version 0.2.0 >}} Enable Font Awesome extended syntax
    fontawesome = true
    # {{< version 0.4.2 >}} Load Font Awesome CSS/webfonts ["auto", true, false]
    # "auto": only when icons cannot be inlined (e.g. "fas fa-spinner fa-spin");
    # true: always, e.g. when your own layouts or scripts add Font Awesome classes; false: never
    fontawesomeCSS = "auto"
    # Show link to page Markdown output
    linkToMarkdown = true
    # {{< version 1.0.0 >}} Edit link template, e.g. "https://github.com/me/site/edit/main/{path}";
    # {path} is the site-relative file path (e.g. "content/posts/hello.md"); "" hides it
    editURL = ""
    # {{< version 0.4.3 >}} Show "Originally published at" link for front matter canonicalURL
    linkToCanonical = true
    # {{< version 0.2.4 >}} Include full content in RSS
    rssFullText = false
    # {{< version 0.4.5 changed >}} Ordered post share buttons; [] hides all. Names:
    # X, Threads, Facebook, Linkedin, Whatsapp, Viber, Pinterest, Tumblr, HackerNews, Reddit,
    # VK, Buffer, Xing, Line, Instapaper, Flipboard, Weibo, Blogger, Odnoklassniki, Evernote,
    # Trello, Diaspora, Mix, Telegram, Bluesky, Email, Douban, Qzone, Pinboard, WordPress
    share = ["X", "Threads", "Facebook", "HackerNews", "Line", "Weibo", "Diaspora", "Telegram"]
    # {{< version 0.2.0 >}} Table of contents
    [params.page.toc]
      # Enable TOC on posts and docs (other pages need `toc: true`)
      enable = true
      # {{< version 0.2.9 >}} Keep static TOC above content
      keepStatic = false
      # Auto-collapse sidebar TOC
      auto = true
    # {{< version 0.2.0 changed >}} {{< link "https://katex.org/" KaTeX >}} mathematical formulas
    [params.page.math]
      enable = false
      # {{< version 0.2.11 changed >}} default inline delimiter is $ ... $ and \( ... \)
      inlineLeftDelimiter = ""
      inlineRightDelimiter = ""
      # {{< version 0.2.11 changed >}} default block delimiter is $$ ... $$, \[ ... \], \begin{equation} ... \end{equation} and some other functions
      blockLeftDelimiter = ""
      blockRightDelimiter = ""
      # KaTeX extension copy_tex
      copyTex = true
      # KaTeX extension mhchem
      mhchem = true
    # {{< version 0.2.0 >}} Code blocks
    [params.page.code]
      # Show copy button
      copy = true
      # {{< version 1.0.0 >}} Show language icon in header
      icon = true
      # Collapse blocks exceeding this line count
      maxShownLines = 50
      # {{< version 0.4.2 >}} Show line numbers by default
      # Toggleable from the code block header
      lineNos = false
      # {{< version 0.4.2 >}} Wrap long lines by default
      # Toggleable from the code block header
      wrap = false
    [params.page.code.render]
      # Render goat code blocks as diagrams
      goat = true
      # Render mermaid code blocks as diagrams
      mermaid = true
      # {{< version 1.0.0 >}} Render echarts code blocks as charts
      echarts = true
    # {{< version 0.4.2 >}} Mermaid diagrams
    [params.page.mermaid]
      # Renderer for mermaid code blocks and shortcodes ["pele", "mermaid"]
      # "pele": lightweight {{< link "https://pele.run" Pele >}} renderer; theme colors update live,
      # but layout differs from Mermaid and HTML labels/click callbacks are unsupported
      # "mermaid": the {{< link "https://mermaid.js.org" Mermaid >}} library
      renderer = "pele"
    # {{< version 0.2.0 >}} {{< link "https://docs.mapbox.com/mapbox-gl-js" "Mapbox GL JS" >}}
    [params.page.mapbox]
      # Mapbox GL JS access token
      accessToken = ""
      # Light theme map style
      lightStyle = "mapbox://styles/mapbox/light-v11?optimize=true"
      # Dark theme map style
      darkStyle = "mapbox://styles/mapbox/dark-v11?optimize=true"
      # Add {{< link "https://docs.mapbox.com/mapbox-gl-js/api#navigationcontrol" NavigationControl >}}
      navigation = true
      # Add {{< link "https://docs.mapbox.com/mapbox-gl-js/api#geolocatecontrol" GeolocateControl >}}
      geolocate = true
      # Add {{< link "https://docs.mapbox.com/mapbox-gl-js/api#scalecontrol" ScaleControl >}}
      scale = true
      # Add {{< link "https://docs.mapbox.com/mapbox-gl-js/api#fullscreencontrol" FullscreenControl >}}
      fullscreen = true
    # {{< version 0.4.0 >}} Music shortcode (platform tracks via {{< link "https://github.com/metowolf/Meting" "Meting" >}} API)
    [params.page.music]
      # Meting API URL supporting :server, :type, :id, :auth, and :r placeholders
      api = "https://api.injahow.cn/meting/?server=:server&type=:type&id=:id&r=:r"
    # {{< version 0.2.0 changed >}} Comment config
    [params.page.comment]
      enable = false
      # {{< version 0.4.3 >}} the comment system of the pages, see {{< link "/docs/configuration/comments/#one-system" "One comment system per page" >}}
      # one of "disqus", "gitalk", "telegram", "utterances",
      # "giscus", "waline", "twikoo", "mastodon", "comentario" and "remark42"; no comments are shown when empty
      type = ""
      # {{< link "https://disqus.com/" Disqus >}} comment config
      [params.page.comment.disqus]
        # Disqus shortname to use Disqus on pages
        shortname = ""
      # {{< link "https://github.com/gitalk/gitalk" Gitalk >}} comment config
      # clientSecret is published in any page with Gitalk enabled, see {{< link "/docs/configuration/comments/#choose" "Notes about comment systems" >}}
      [params.page.comment.gitalk]
        owner = ""
        repo = ""
        clientId = ""
        clientSecret = ""
      # {{< version 0.2.0 >}} {{< link "https://comments.app/" "Telegram comments" >}} config
      [params.page.comment.telegram]
        siteID = ""
        limit = 5
        height = ""
        color = ""
        colorful = true
        dislikes = false
        outlined = false
      # {{< version 0.2.5 >}} {{< link "https://utteranc.es/" "utterances" >}} comment config
      [params.page.comment.utterances]
        # owner/repo
        repo = ""
        issueTerm = "pathname"
        label = ""
        lightTheme = "github-light"
        darkTheme = "github-dark"
      # giscus comment config (https://giscus.app/)
      [params.page.comment.giscus]
        # You can refer to the official documentation of giscus to use the following configuration.
        repo = ""
        repoId = ""
        category = "Announcements"
        categoryId = ""
        # automatically adapt the current theme i18n configuration when empty
        lang = ""
        mapping = "pathname"
        reactionsEnabled = "1"
        emitMetadata = "0"
        inputPosition = "bottom"
        lazyLoading = false
        lightTheme = "light"
        darkTheme = "dark"
      # {{< version 0.3.1 >}} {{< link "https://waline.js.org/" "Waline" >}} comment config
      # {{< version 0.4.0 changed >}} the bundled client is Waline v3, which requires a Waline server v1.27.1 or later
      [params.page.comment.waline]
        serverURL = ""
        # automatically adapt the current theme i18n configuration when empty
        lang = ""
        # emoji presets, the Waline default is used when empty
        emoji = []
        # {{< version 0.4.3 >}} {{< version 0.4.4 changed >}} show the page views at the end of a post, counted by the
        # Waline server when the reader gets near the comments
        # page views are looked up by the decoded path of the page, as Valine stored them, so a Waline server
        # that keeps the Counter table of Valine (in LeanCloud, or migrated with the comments) continues its counts
        # where the stored URLs match these paths; a page visited at ".../index.html" is counted under that path,
        # where Valine dropped "index.html"
        pageview = false
      # {{< version 0.4.3 >}} {{< link "https://twikoo.js.org/" "Twikoo" >}} comment config, see {{< link "/docs/configuration/comments/#twikoo" "Twikoo comments" >}}
      [params.page.comment.twikoo]
        # URL of the Twikoo server, or the ID of the Tencent CloudBase environment
        envId = ""
        # region of the Tencent CloudBase environment, such as "ap-guangzhou", the Twikoo default is used when empty
        region = ""
        # automatically adapt the current theme i18n configuration when empty
        lang = ""
        # {{< version 0.4.4 changed >}} show the page views at the end of a post, counted by the Twikoo server,
        # see {{< link "/docs/configuration/comments/#twikoo" "Twikoo comments" >}}
        pageview = false
      # {{< version 0.4.2 >}} Mastodon (Fediverse) comment config, see {{< link "/docs/configuration/comments/#mastodon" "Mastodon comments" >}}
      [params.page.comment.mastodon]
        # URL of the post whose replies are the comments, set it in the front matter of each page
        url = ""
      # {{< version 0.4.3 >}} {{< link "https://comentario.app/" "Comentario" >}} comment config, see {{< link "/docs/configuration/comments/#comentario" "Comentario comments" >}}
      [params.page.comment.comentario]
        # URL of your Comentario server, which serves "/comentario.js"
        url = ""
        # the language of the page when empty
        lang = ""
        # deepest level of nested replies, 1 turns nesting off, the Comentario default (10) when 0
        maxLevel = 0
        # update the comments as they are posted
        liveUpdate = true
        # use the fonts of the theme instead of the Comentario font
        noFonts = true
        # URL of a stylesheet that overrides the Comentario styles, or "false" to load no Comentario styles
        cssOverride = ""
      # {{< version 0.4.3 >}} {{< link "https://remark42.com/" "Remark42" >}} comment config, see {{< link "/docs/configuration/comments/#remark42" "Remark42 comments" >}}
      [params.page.comment.remark42]
        # URL of your Remark42 server (its REMARK_URL), which serves "/web/embed.mjs"
        host = ""
        # site ID, the SITE of the server, "remark" (the Remark42 default) when empty
        siteId = ""
        # the language of the page when empty
        locale = ""
        # number of top-level comments shown at first, the Remark42 default when 0
        maxShownComments = 0
        # let readers subscribe to the replies by email
        showEmailSubscription = true
        # let readers subscribe to the comments by RSS
        showRssSubscription = true
        # hide the formatting toolbar and the preview button
        simpleView = false
        # hide the footer with the links to Remark42
        noFooter = false
    # {{< version 0.2.7 >}} Third-party library config
    [params.page.library]
      [params.page.library.css]
        # someCSS = "some.css"
        # located in "assets/"
        # Or
        # someCSS = "https://cdn.example.com/some.css"
      [params.page.library.js]
        # someJavascript = "some.js"
        # located in "assets/"
        # Or
        # someJavascript = "https://cdn.example.com/some.js"
    # {{< version 0.2.10 changed >}} Page SEO config
    [params.page.seo]
      # image URL
      images = []
      # Publisher info
      [params.page.seo.publisher]
        name = ""
        logoUrl = ""

  # {{< version 0.2.5 >}} TypeIt animation
  [params.typeit]
    # Typing speed per step (ms)
    speed = 100
    # Cursor blink interval (ms)
    cursorSpeed = 1000
    # Cursor character (HTML allowed)
    cursorChar = "|"
    # Cursor duration after finish (ms; -1 for unlimited)
    duration = -1

  # Site verification codes (Google/Bing/Yandex/Pinterest/Baidu)
  [params.verification]
    google = ""
    bing = ""
    yandex = ""
    pinterest = ""
    baidu = ""

  # {{< version 0.4.0 >}} Security
  [params.security]
    # Content-Security-Policy meta tag (when HTTP headers are unavailable)
    # https://content-security-policy.com/examples/meta/
    # {{< version 0.4.4 changed >}} Policy string or extensible directive map;
    # see {{< link "/docs/configuration/cdn-and-csp/#csp" "Content-Security-Policy" >}}
    contentSecurityPolicy = ""
    # {{< version 0.4.2 >}} <meta name="referrer"> policy
    # Set "no-referrer" to omit the Referer header
    referrerPolicy = "strict-origin-when-cross-origin"
    # {{< version 0.4.2 >}} Mermaid securityLevel ["strict", "loose"] (for renderer = "mermaid")
    # "loose" enables click events and HTML labels
    mermaidSecurityLevel = "strict"

  # {{< version 0.2.10 >}} Site SEO
  [params.seo]
    # Image URL
    image = ""
    # Thumbnail URL
    thumbnailUrl = ""

  # {{< version 0.2.0 >}} Analytics
  [params.analytics]
    # Show GoatCounter view count in post footer (requires goatCounter.code)
    enable = false
    # Google Analytics
    [params.analytics.google]
      id = ""
      # {{< version 0.3.1 >}} Respect browser "Do Not Track"
      respectDoNotTrack = false
    # Fathom Analytics
    [params.analytics.fathom]
      id = ""
      # Self-hosted tracker host URL
      server = ""
    # Plausible Analytics
    [params.analytics.plausible]
      dataDomain = ""
    # Yandex Metrica
    [params.analytics.yandexMetrica]
      id = ""
    # {{< version 0.3.1 >}} GoatCounter Analytics
    [params.analytics.goatCounter]
      # Site code from https://<code>.goatcounter.com
      code = ""

  # {{< version 0.2.7 >}} Cookie consent
  [params.cookieconsent]
    enable = false
    # {{< version 0.4.5 >}} "notice" or "opt-in"; see {{< link "/docs/configuration/analytics-and-consent/#cookie-consent" "Cookie consent" >}}
    mode = "notice"
    # {{< version 0.4.5 >}} Days before re-prompting (0 = never)
    expires = 365
    # Dialog copy (defaults are translated)
    [params.cookieconsent.content]
      # For "opt-in", phrase as a question naming the services
      message = ""
      # {{< version 0.4.5 changed >}} Link text and URL after message (hidden if href is empty)
      link = ""
      href = ""
      # Button label for "notice"
      dismiss = ""
      # {{< version 0.4.5 >}} Button labels for "opt-in"
      allow = ""
      deny = ""

  # {{< version 0.4.3 changed >}} Third-party library CDN
  [params.cdn]
    # CDN data file name; "" serves bundled local files
    # ["jsdelivr.yml", "jsdelivr.fastly.yml", "jsdelivr.cloudflare.yml", "unpkg.yml"]
    # Built-in files live in theme "assets/data/cdn/"
    # Place custom files under your project's
    # "assets/data/cdn/"
    data = ""

# Hugo markup settings
[markup]
  # {{< link "https://gohugo.io/content-management/syntax-highlighting" "Syntax Highlighting" >}}
  [markup.highlight]
    codeFences = true
    guessSyntax = true
    lineNos = true
    lineNumbersInTable = true
    # Required by LoveIt
    # ({{< link "https://github.com/dillonzq/LoveIt/issues/158" >}})
    noClasses = false
  # Goldmark is Hugo's default Markdown renderer since 0.60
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
      # Allow raw HTML in Markdown
      unsafe = true
  # Table of contents
  [markup.tableOfContents]
    startLevel = 2
    endLevel = 6

# Sitemap
[sitemap]
  changefreq = "weekly"
  filename = "sitemap.xml"
  priority = 0.5

# {{< link "https://gohugo.io/content-management/urls#permalinks" "Permalinks config" >}}
[Permalinks]
  # posts = ":year/:month/:contentbasename"
  posts = ":contentbasename"

# {{< link "https://gohugo.io/configuration/privacy/" "Privacy config" >}}
[privacy]
  # {{< version 0.3.1 changed >}} Google Analytics privacy (also configurable under params.analytics.google)
  [privacy.googleAnalytics]
    # ...
  [privacy.twitter]
    # ...
  [privacy.youtube]
    # ...

# {{< version 0.4.2 >}} llms.txt output format; see {{< link "/docs/configuration/markdown-and-llms/" "Markdown Output and llms.txt" >}}
[outputFormats.llms]
  baseName = "llms"
  mediaType = "text/plain"
  isPlainText = true
  notAlternative = true

# {{< version 0.4.5 >}} llms-full.txt output format; see {{< link "/docs/configuration/markdown-and-llms/" "Markdown Output and llms.txt" >}}
[outputFormats.llmsfull]
  baseName = "llms-full"
  mediaType = "text/plain"
  isPlainText = true
  notAlternative = true

# Output formats
[outputs]
  # {{< version 0.4.2 changed >}}
  home = ["HTML", "RSS", "JSON", "llms"]
  # Hugo's built-in "markdown" format outputs .md pages
  page = ["HTML", "markdown"]
  section = ["HTML", "RSS"]
  taxonomy = ["HTML", "RSS"]
```

{{< admonition >}}
See the other pages under [Configuration](/docs/configuration/) for individual features.
{{< /admonition >}}

![Complete configuration preview](complete-configuration-preview.png "Complete configuration preview")
