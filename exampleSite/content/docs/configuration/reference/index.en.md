---
weight: 211
title: "Complete Configuration"
description: "Reference hugo.toml showing every theme option alongside Hugo global settings."
lightbox: true
---

This sample `hugo.toml` combines [Hugo settings](https://gohugo.io/configuration/), [menus](/docs/getting-started/first-site/#basic-configuration) and theme parameters. Copy only the parts you need. The example changes Git integration, output formats and permalinks, among other settings.

Please open the code block below to view the complete sample configuration :(far fa-hand-point-down)::

```toml
baseURL = "http://example.org/"

# Change the default theme to be used when building the site with Hugo
# the module path of the theme as a Hugo Module, or "LoveIt" for the theme in the "themes/LoveIt" directory
theme = "github.com/dillonzq/LoveIt"

# website title
title = "My New Hugo Site"

# language code ["en", "zh-CN", "fr", "pl", ...]
locale = "en"
# language name ["English", "简体中文", "Français", "Polski", ...]
label = "English"
# whether to include Chinese/Japanese/Korean
hasCJKLanguage = false

# copyright description used only for seo schema
copyright = ""

# whether to use robots.txt
enableRobotsTXT = true
# whether to use git commit log
enableGitInfo = true
# whether to use emoji code
enableEmoji = true

# Pagination config
[pagination]
  disableAliases = false
  pagerSize = 10
  path = "page"

# Menu config
[menu]
  [[menu.main]]
    weight = 1
    identifier = "posts"
    # you can add extra information before the name (HTML format is supported), such as icons
    pre = ""
    # you can add extra information after the name (HTML format is supported), such as icons
    post = ""
    name = "Posts"
    url = "/posts/"
    # title will be shown when you hover on this menu link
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
  # site default theme ["auto", "light", "dark"]
  defaultTheme = "auto"
  # public git repo url only then enableGitInfo is true
  gitRepo = ""
  # {{< version 0.1.1 >}} which hash function used for SRI, when empty, no SRI is used
  # ["sha256", "sha384", "sha512", "md5"]
  fingerprint = ""
  # {{< version 0.2.0 >}} date format
  dateFormat = "2006-01-02"
  # website title for Open Graph and Twitter Cards, used when the site has no title
  title = ""
  # website description for RSS, SEO, Open Graph and Twitter Cards
  description = "This is my new Hugo site"
  # default images for Open Graph and Twitter Cards when a page has none (path under "static/" or "assets/", or a URL)
  images = []

# Author config
  [params.author]
    name = "xxxx"
    email = ""
    link = ""
    # {{< version 0.4.2 >}} author avatar shown in the post meta instead of the user icon (path under "static/" or "assets/", or URL)
    avatar = ""
    # {{< version 0.4.3 >}} job title of the author in the structured data (JSON-LD)
    jobTitle = ""
    # {{< version 0.4.3 >}} profile URLs of the author in the structured data (JSON-LD), such as GitHub, LinkedIn or Mastodon
    sameAs = []
    # {{< version 0.4.5 >}} other name of the author in the structured data (JSON-LD), such as a nickname
    alternateName = ""

  # {{< version 0.4.3 >}} other authors, each referenced in the front matter by its key, such as "author: alice" or "authors: [alice, bob]"
  # with the options of params.author except email
  [params.authors.alice]
    name = "Alice"
    link = ""
    avatar = ""
    jobTitle = ""
    sameAs = []

  # Header config
  [params.header]
    # desktop header mode ["fixed", "normal", "auto"]
    desktopMode = "fixed"
    # mobile header mode ["fixed", "normal", "auto"]
    mobileMode = "auto"
    # {{< version 0.2.0 >}} Header title config
    [params.header.title]
      # URL of the LOGO
      logo = ""
      # {{< version 0.4.5 changed >}} title name, the site title when not set; an empty string shows no name
      # name = "My New Hugo Site"
      # you can add extra information before the name (HTML format is supported), such as icons
      pre = ""
      # you can add extra information after the name (HTML format is supported), such as icons
      post = ""
      # {{< version 0.2.5 >}} whether to use typeit animation for title name
      typeit = false

  # Footer config
  [params.footer]
    enable = true
    # {{< version 0.2.0 >}} Custom content (HTML format is supported)
    custom = ''
    # {{< version 0.2.0 >}} whether to show Hugo and theme info
    hugo = true
    # {{< version 0.2.0 >}} whether to show copyright info
    copyright = true
    # {{< version 0.2.0 >}} whether to show the author
    author = true
    # Site creation time
    since = 2022
    # ICP info only in China (HTML format is supported)
    icp = ""
    # license info (HTML format is supported)
    license = ""

  # {{< version 0.2.0 >}} Section page config
  [params.section]
    # {{< version 1.0.0 >}} how a section page lists its pages ("archive", "summary", "simple", "cards" or "none")
    listStyle = "archive"
    # number of pages listed on each section page
    paginate = 20
    # date format (month and day)
    dateFormat = "01-02"
    # number of RSS items
    rss = 10

  # {{< version 0.2.0 >}} List (category or tag) page config
  [params.list]
    # number of pages listed on each list page
    paginate = 20
    # date format (month and day)
    dateFormat = "01-02"
    # number of RSS items
    rss = 10

  # {{< version 0.2.0 >}} App icon config
  [params.app]
    # optional site title override for the app when added to an iOS home screen or Android launcher, the site title when empty
    title = ""
    # whether to omit favicon resource links
    noFavicon = false
    # modern SVG favicon to use in place of older style .png and .ico files
    svgFavicon = ""
    # browser theme color in the light theme
    themeColor = "#ffffff"
    # {{< version 0.4.3 >}} browser theme color in the dark theme
    themeColorDark = "#1b1c20"

  # {{< version 0.2.0 >}} Search config
  [params.search]
    enable = false
    # {{< version 0.4.3 changed >}} type of search engine ["fuse", "algolia", "pagefind", "hugo"]
    type = "fuse"
    # max index length of the chunked content
    contentLength = 4000
    # placeholder of the search bar
    placeholder = ""
    # {{< version 0.2.1 >}} max number of results length
    maxResultLength = 10
    # {{< version 0.2.3 >}} snippet length of the result
    snippetLength = 30
    # {{< version 0.2.1 >}} HTML tag name of the highlight part in results
    highlightTag = "em"
    # {{< version 0.2.4 >}} whether to use the absolute URL based on the baseURL in search index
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
      ignoreLocation = true # {{< version 0.4.3 changed >}} match anywhere in the content
    # {{< version 0.4.0 >}} {{< link "https://pagefind.app/" "Pagefind" >}} config
    [params.search.pagefind]
      # directory of the Pagefind index, relative to the baseURL
      basePath = "/_pagefind/"

  # Home page config
  [params.home]
    # {{< version 1.0.0 >}} {{< link "/docs/content/home-and-landing/#home-template" "template of the home page" >}}:
    # "profile", "landing" or the name of your own
    template = "profile"
    # {{< version 0.2.0 >}} number of RSS items
    rss = 10
    # Home page profile
    [params.home.profile]
      enable = true
      # Gravatar Email for preferred avatar in home page
      gravatarEmail = ""
      # URL of avatar shown in home page
      avatarURL = ""
      # {{< version 0.2.7 changed >}} title shown in home page (HTML format is supported)
      title = ""
      # subtitle shown in home page (HTML format is supported)
      subtitle = "This is my new Hugo site"
      # whether to use typeit animation for subtitle
      typeit = true
      # {{< version 0.4.0 >}} extra text shown below the subtitle, such as a quote or a short summary (HTML format is supported)
      extra = ""
      # {{< version 0.4.0 >}} whether to show the extra text in italic
      extraItalic = true
      # {{< version 0.4.5 changed >}} whether to show social links,
      # or a list of the links to show in order, such as ["GitHub", "Email", "RSS"]
      social = true
      # {{< version 0.2.0 >}} disclaimer (HTML format is supported)
      disclaimer = ""
    # Home page posts
    [params.home.posts]
      enable = true
      # {{< version 1.0.0 >}} sections listed on the home page and in its RSS feed
      sections = ["posts"]
      # number of posts listed on each home page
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

  # {{< version 0.4.3 >}} Image config
  [params.image]
    # widths in pixels of the WebP copies in the srcset of content images
    # (Markdown images, the image shortcode, featured images), smallest to largest;
    # widths not below the width of an image become one copy at its own width, and the largest width
    # caps the copies; the src is the widest copy of at most 1024 pixels (else the narrowest copy);
    # [] turns the copies off
    widths = [480, 768, 1024, 1440, 1920]
    # sizes attribute of those images, which tells the browser how wide the image is shown
    # ("" uses the width of the content column of the theme)
    sizes = ""

  # {{< version 0.2.0 changed >}} Page global config
  [params.page]
    # {{< version 0.2.0 >}} whether to hide a post from the home page
    hiddenFromHomePage = false
    # {{< version 0.2.0 >}} whether to hide a page from search results
    hiddenFromSearch = false
    # {{< version 0.4.3 >}} whether to ask search engines not to index a page, see {{< link "/docs/configuration/seo/#robots" "Search Engines and robots.txt" >}}
    hiddenFromSearchEngines = false
    # {{< version 0.4.5 >}} whether to open the linked images of the content (such as those with a caption) in a lightbox
    lightbox = false
    # {{< version 0.2.0 >}} whether to enable the ruby extended syntax
    ruby = true
    # {{< version 0.2.0 >}} whether to enable the fraction extended syntax
    fraction = true
    # {{< version 0.2.0 >}} whether to enable the fontawesome extended syntax
    fontawesome = true
    # {{< version 0.4.2 >}} when to load the Font Awesome stylesheet and webfonts ["auto", true, false]
    # "auto": only on pages with icons that cannot be inline SVG, such as "fas fa-spinner fa-spin";
    # true: always, e.g. for your own layouts or scripts that add Font Awesome classes; false: never
    fontawesomeCSS = "auto"
    # whether to show link to Raw Markdown content of the content
    linkToMarkdown = true
    # {{< version 1.0.0 >}} link to edit the source file of a post or a page of a documentation, such as "https://github.com/me/site/edit/main/{path}",
    # where {path} is the path of the file in the site, such as "content/posts/hello.md"; "" shows none
    editURL = ""
    # {{< version 0.4.3 >}} whether to show "Originally published at" with a link to canonicalURL in the front matter of a post
    linkToCanonical = true
    # {{< version 0.2.4 >}} whether to show the full text content in RSS
    rssFullText = false
    # {{< version 0.4.5 changed >}} share buttons of the posts, in order; [] shows none. The names are:
    # X, Threads, Facebook, Linkedin, Whatsapp, Viber, Pinterest, Tumblr, HackerNews, Reddit,
    # VK, Buffer, Xing, Line, Instapaper, Flipboard, Weibo, Blogger, Odnoklassniki, Evernote,
    # Trello, Diaspora, Mix, Telegram, Bluesky, Email, Douban, Qzone, Pinboard, WordPress
    share = ["X", "Threads", "Facebook", "HackerNews", "Line", "Weibo", "Diaspora", "Telegram"]
    # {{< version 0.2.0 >}} Table of the contents config
    [params.page.toc]
      # whether to enable the table of the contents of posts and documentation, other pages need `toc: true` in their front matter
      enable = true
      # {{< version 0.2.9 >}} whether to keep the static table of the contents in front of the content
      keepStatic = false
      # whether to make the table of the contents in the sidebar automatically collapsed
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
    # {{< version 0.2.0 >}} Code config
    [params.page.code]
      # whether to show the copy button of the code block
      copy = true
      # {{< version 1.0.0 >}} whether to show the icon of the language in the header of code blocks
      icon = true
      # collapse the whole block by default if it has more lines than this
      maxShownLines = 50
      # {{< version 0.4.2 >}} whether to show the line numbers of code blocks by default
      # readers can toggle them with a button in the header of a code block
      lineNos = false
      # {{< version 0.4.2 >}} whether to wrap the long lines of code blocks by default
      # readers can toggle it with a button in the header of a code block
      wrap = false
    [params.page.code.render]
      # whether to render goat diagrams in code blocks
      goat = true
      # whether to render mermaid diagrams in code blocks
      mermaid = true
      # {{< version 1.0.0 >}} whether to render echarts code blocks as charts
      echarts = true
    # {{< version 0.4.2 >}} Mermaid diagram config
    [params.page.mermaid]
      # renderer of the mermaid code blocks and shortcodes ["pele", "mermaid"]
      # "pele": the lightweight {{< link "https://pele.run" Pele >}} renderer, colors follow the theme without re-rendering,
      # but its layout differs from Mermaid and it has no HTML labels or click callbacks
      # "mermaid": the {{< link "https://mermaid.js.org" Mermaid >}} library
      renderer = "pele"
    # {{< version 0.2.0 >}} {{< link "https://docs.mapbox.com/mapbox-gl-js" "Mapbox GL JS" >}} config
    [params.page.mapbox]
      # access token of Mapbox GL JS
      accessToken = ""
      # style for the light theme
      lightStyle = "mapbox://styles/mapbox/light-v11?optimize=true"
      # style for the dark theme
      darkStyle = "mapbox://styles/mapbox/dark-v11?optimize=true"
      # whether to add {{< link "https://docs.mapbox.com/mapbox-gl-js/api#navigationcontrol" NavigationControl >}}
      navigation = true
      # whether to add {{< link "https://docs.mapbox.com/mapbox-gl-js/api#geolocatecontrol" GeolocateControl >}}
      geolocate = true
      # whether to add {{< link "https://docs.mapbox.com/mapbox-gl-js/api#scalecontrol" ScaleControl >}}
      scale = true
      # whether to add {{< link "https://docs.mapbox.com/mapbox-gl-js/api#fullscreencontrol" FullscreenControl >}}
      fullscreen = true
    # {{< version 0.4.0 >}} config of the music shortcode, which gets platform songs through a {{< link "https://github.com/metowolf/Meting" "Meting" >}} API
    [params.page.music]
      # Meting API URL, supports :server, :type, :id, :auth and :r placeholders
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

  # {{< version 0.2.5 >}} Typing animation config
  [params.typeit]
    # typing speed between each step (measured in milliseconds)
    speed = 100
    # blinking speed of the cursor (measured in milliseconds)
    cursorSpeed = 1000
    # character used for the cursor (HTML format is supported)
    cursorChar = "|"
    # cursor duration after typing finishing (measured in milliseconds, "-1" means unlimited)
    duration = -1

  # Site verification code config for Google/Bing/Yandex/Pinterest/Baidu
  [params.verification]
    google = ""
    bing = ""
    yandex = ""
    pinterest = ""
    baidu = ""

  # {{< version 0.4.0 >}} Security config
  [params.security]
    # Content-Security-Policy meta tag, for when HTTP headers cannot be set
    # https://content-security-policy.com/examples/meta/
    # {{< version 0.4.4 changed >}} a policy string, or a map of directives that a page can extend,
    # see {{< link "/docs/configuration/cdn-and-csp/#csp" "Content-Security-Policy" >}}
    contentSecurityPolicy = ""
    # {{< version 0.4.2 >}} referrer policy of the <meta name="referrer"> tag
    # set "no-referrer" to send no Referer header at all
    referrerPolicy = "strict-origin-when-cross-origin"
    # {{< version 0.4.2 >}} Mermaid securityLevel ["strict", "loose"], used when params.page.mermaid.renderer is "mermaid"
    # "loose" allows click events and HTML labels in diagrams
    mermaidSecurityLevel = "strict"

  # {{< version 0.2.10 >}} Site SEO config
  [params.seo]
    # image URL
    image = ""
    # thumbnail URL
    thumbnailUrl = ""

  # {{< version 0.2.0 >}} Analytics config
  [params.analytics]
    # whether to show the GoatCounter page view counter in the post footer (only with goatCounter.code set), not set by default
    enable = false
    # Google Analytics
    [params.analytics.google]
      id = ""
      # {{< version 0.3.1 >}} whether to respect the browser’s “do not track” setting
      respectDoNotTrack = false
    # Fathom Analytics
    [params.analytics.fathom]
      id = ""
      # server url for your tracker if you're self hosting
      server = ""
    # Plausible Analytics
    [params.analytics.plausible]
      dataDomain = ""
    # Yandex Metrica
    [params.analytics.yandexMetrica]
      id = ""
    # {{< version 0.3.1 >}} GoatCounter Analytics
    [params.analytics.goatCounter]
      # the code of your site, as in https://<code>.goatcounter.com
      code = ""

  # {{< version 0.2.7 >}} Cookie consent config
  [params.cookieconsent]
    enable = false
    # {{< version 0.4.5 >}} "notice" or "opt-in", see {{< link "/docs/configuration/analytics-and-consent/#cookie-consent" "Cookie consent" >}}
    mode = "notice"
    # {{< version 0.4.5 >}} days until the dialog opens again, 0 for never
    expires = 365
    # texts of the dialog, the default ones are translated
    [params.cookieconsent.content]
      # for "opt-in", write a question that names the services, as the default one does
      message = ""
      # {{< version 0.4.5 changed >}} the text of the link after the message, and its URL (such as the privacy page), without which it does not show
      link = ""
      href = ""
      # the button of "notice"
      dismiss = ""
      # {{< version 0.4.5 >}} the buttons of "opt-in"
      allow = ""
      deny = ""

  # {{< version 0.4.3 changed >}} CDN config for third-party library files
  [params.cdn]
    # CDN data file name, default is "" (serve the library files bundled with the theme)
    # ["jsdelivr.yml", "jsdelivr.fastly.yml", "jsdelivr.cloudflare.yml", "unpkg.yml"]
    # located in the "assets/data/cdn/" directory of the theme
    # you can store your own data files in the same path under your project:
    # "assets/data/cdn/"
    data = ""

# Markup related config in Hugo
[markup]
  # {{< link "https://gohugo.io/content-management/syntax-highlighting" "Syntax Highlighting" >}}
  [markup.highlight]
    codeFences = true
    guessSyntax = true
    lineNos = true
    lineNumbersInTable = true
    # false is a necessary configuration
    # ({{< link "https://github.com/dillonzq/LoveIt/issues/158" >}})
    noClasses = false
  # Goldmark is from Hugo 0.60 the default library used for Markdown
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
      # whether to use HTML tags directly in the document
      unsafe = true
  # Table Of Contents settings
  [markup.tableOfContents]
    startLevel = 2
    endLevel = 6

# Sitemap config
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
  # {{< version 0.3.1 changed >}} privacy of the Google Analytics (can also be configured in params.analytics.google)
  [privacy.googleAnalytics]
    # ...
  [privacy.twitter]
    # ...
  [privacy.youtube]
    # ...

# {{< version 0.4.2 >}} Output format of llms.txt, see {{< link "/docs/configuration/markdown-and-llms/" "Markdown Output and llms.txt" >}}
[outputFormats.llms]
  baseName = "llms"
  mediaType = "text/plain"
  isPlainText = true
  notAlternative = true

# {{< version 0.4.5 >}} Output format of llms-full.txt, see {{< link "/docs/configuration/markdown-and-llms/" "Markdown Output and llms.txt" >}}
[outputFormats.llmsfull]
  baseName = "llms-full"
  mediaType = "text/plain"
  isPlainText = true
  notAlternative = true

# Options to make hugo output files
[outputs]
  # {{< version 0.4.2 changed >}}
  home = ["HTML", "RSS", "JSON", "llms"]
  # "markdown" is the output format built into Hugo for the .md version of a page
  page = ["HTML", "markdown"]
  section = ["HTML", "RSS"]
  taxonomy = ["HTML", "RSS"]
```

{{< admonition >}}
See the other pages under [Configuration](/docs/configuration/) for individual features.
{{< /admonition >}}

![Complete configuration preview](complete-configuration-preview.png "Complete configuration preview")
