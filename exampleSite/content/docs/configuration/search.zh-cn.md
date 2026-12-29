---
weight: 203
title: "搜索"
description: "使用 Fuse.js、Algolia、Pagefind 或 Hugo 内置搜索为网站启用站内搜索。"
---

{{< version 0.2.0 >}}

主题支持 [Fuse.js](https://fusejs.io/)、[algolia](https://www.algolia.com/)、[Pagefind](https://pagefind.app/) 和 [Hugo 内置搜索](https://gohugo.io/configuration/search/)。
{{< version 0.4.3 changed >}} Lunr.js 已移除；{{< version 1.0.0 deleted >}} `type = "lunr"` 不再有效。

## 输出配置 {#output}

在[网站配置](/docs/configuration/reference/)中将 `JSON` 加入 `outputs` 的 `home`，以生成 `index.json`。
`fuse` 和 `algolia` 需要该文件；`pagefind` 和 `hugo` 使用各自索引，不需要它。
{{< version 1.0.0 changed >}} 使用 `fuse` 时缺少该文件会导致构建失败。
{{< version 0.4.3 changed >}} 仅当 `params.search.enable` 为 `true` 且 `type` 为 `"fuse"` 或 `"algolia"` 时，该文件才列出页面；否则为空数组 `[]`。

```toml
[outputs]
  home = ["HTML", "RSS", "JSON"]
```

## 搜索配置 {#search-configuration}

在[网站配置](/docs/configuration/reference/)中配置搜索项：

```toml
[params.search]
  enable = true
  # {{< version 0.4.3 changed >}} 搜索引擎 ["fuse", "algolia", "pagefind", "hugo"]
  type = "fuse"
  # 每段内容的最大索引长度
  contentLength = 4000
  # 搜索框占位提示
  placeholder = ""
  # {{< version 0.2.1 >}} 最大结果数
  maxResultLength = 10
  # {{< version 0.2.3 >}} 结果摘要长度
  snippetLength = 30
  # {{< version 0.2.1 >}} 高亮匹配词的 HTML 标签
  highlightTag = "em"
  # {{< version 0.2.4 >}} 索引中是否使用基于 baseURL 的绝对路径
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
```

{{< admonition note "怎样选择搜索引擎？" >}}
四种引擎对比：

* `fuse` {{< version 0.4.0 >}}（默认 {{< version 0.4.3 >}}）：浏览器端基于 `index.json` 做模糊搜索，无需外部服务或语言库，但首次查询需下载完整 `index.json`。
* `algolia`：查询快、带宽低，但须同步 `index.json` 且受 `contentLength` 限制。
* `pagefind` {{< version 0.4.0 >}}：分块静态索引，大站也省流量，无需外部服务，但每次构建后须生成索引。
* `hugo` {{< version 1.0.0 >}}（实验性）：由 Hugo 0.173.0+ 自动生成的分块静态索引，但结果不显示匹配处上下文；小站下载量不低于 `fuse`。

{{< version 0.2.3 >}} 使用 `fuse` 和 `algolia` 时，页面按 `h2` 到 `h6` 标题切分 {{< version 1.0.0 changed >}} 以提升全文搜索效率。
`contentLength` 限制每段最大长度；它和 `absoluteURL` 仅对这两个引擎生效。

{{< version 1.0.0 >}} 点击结果会跳到匹配的小节。仅页面标题匹配（小节标题未匹配），或仅标签、分类匹配时，跳到页首。每页最多显示三条结果。

{{< version 1.0.0 >}} 任何引擎都不会搜到设置了 `hiddenFromSearch` 或未被 Hugo 列出的页面（前置参数中的 `build.list`）。
{{< /admonition >}}

{{< admonition tip "关于 algolia 的使用技巧" >}}
构建后须上传 `index.json` 到 Algolia。可通过浏览器上传，也可用 [Algolia CLI](https://github.com/algolia/algolia-cli) 自动化上传。
多语言网站须将各语言的 `index.json`（如 `zh-cn/index.json`、`fr/index.json`）分别上传到对应索引。

每个小节单独成条，长页面可能挤占其他页面的结果。
请在 Algolia 索引设置中将 `attributeForDistinct` 设为 `"uri"`，并将 [`distinct`](https://www.algolia.com/doc/api-reference/api-parameters/distinct) 设为 `3`。
{{< /admonition >}}

{{< admonition tip "关于 Pagefind 的使用技巧" >}}
{{< version 0.4.0 >}}

Pagefind 索引构建输出的 HTML 文件，每次构建后须重新生成索引：

```bash
hugo
npx pagefind --site public --output-subdir _pagefind
```

Hugo 不会清理 `public` 中已删除或改名的旧页面，Pagefind 会继续索引它们。
删除或改名页面、关闭搜索或更换引擎后，请先删除 `public` 再运行 `hugo`。非 Hugo 生成的文件请放在 `static`。
`npx` 随 [Node.js](https://nodejs.org/) 安装；无 Node.js 时可用 [Pagefind 独立可执行文件](https://pagefind.app/docs/installation/)，参数相同。

`--output-subdir` 必须与 `[params.search.pagefind]` 的 `basePath` 一致。
设置了 `hiddenFromSearch` 的页面，以及关闭搜索或改用其他引擎的语言不会被索引。单主机站点运行一次即可覆盖所有语言。
[多主机](https://gohugo.io/configuration/languages/#multihost)站点会将各语言输出到独立目录（如 `public/en`）。
请对每个启用 Pagefind 的语言目录分别运行命令，如 `npx pagefind --site public/en --output-subdir _pagefind`。
跳过其余语言目录；若无语言使用 Pagefind 则不要运行（找不到可索引页面会报错）。

`hugo server` 不会生成索引。预览搜索时先构建，再用 Pagefind 启动本地服务：

```bash
npx pagefind --site public --output-subdir _pagefind --serve
```

预览默认以根目录为起点。若 `baseURL` 含子路径，请先用 `hugo --baseURL /` 构建。
多主机站点须按语言逐个预览，例如 `npx pagefind --site public/en --output-subdir _pagefind --serve`。
{{< /admonition >}}

{{< admonition tip "关于 Hugo 内置搜索的使用技巧" >}}
{{< version 1.0.0 >}}

[Hugo 内置搜索](https://gohugo.io/configuration/search/)为实验性功能，配置可能在后续版本中变动。
需要 Hugo 0.173.0+，且须在两处同时启用（Hugo 负责建索引，主题负责展示结果）：

```toml
[params.search]
  enable = true
  type = "hugo"

[search]
  enable = true
  # 跳转到匹配小节
  fragments = true
  # 索引字段与权重
  [search.fields]
    title = 5
    headings = 2
    description = 1
    content = 1
    "params.tags" = 2
    "params.categories" = 2
    # 落地页大标题与描述
    "params.hero.title" = 5
    "params.hero.description" = 1
```

`[search]` 控制索引内容，见 [Hugo 选项](https://gohugo.io/configuration/search/)；`[params.search]` 控制显示效果，`maxResultLength`、`snippetLength`、`highlightTag` 和 `placeholder` 同样生效。
摘要仅截取小节前 160 个字符，通常不包含匹配处的上下文。

设置了 `hiddenFromSearch` 的页面不会出现在结果中，**但文字仍留在公开索引文件里**。
要从索引中彻底排除，须按路径配置（Hugo 不支持按前置参数排除）：

```toml
[[search.excludes]]
  path = "/posts/private"
```

`[languages.<code>.search]` 会整体替换网站的 `[search]`（含 `excludes`），须在其中补全该语言需要的配置。
仅关闭语言级的 `[params.search]` 不会停止生成索引，须两处同关：

```toml
[languages.fr.params.search]
  enable = false
[languages.fr.search]
  enable = false
```

Hugo 不会删除旧索引文件。排除页面或关闭搜索后，请先删除 `public` 再构建。
{{< /admonition >}}
