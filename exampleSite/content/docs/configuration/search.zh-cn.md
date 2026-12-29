---
weight: 203
title: "搜索"
description: "使用 Fuse.js, Algolia, Pagefind 或 Hugo 内置搜索为网站启用站内搜索."
---

{{< version 0.2.0 >}}

基于 [Fuse.js](https://fusejs.io/), [algolia](https://www.algolia.com/), [Pagefind](https://pagefind.app/) 或 [Hugo 的内置搜索](https://gohugo.io/configuration/search/), **LoveIt** 主题支持搜索功能.
{{< version 0.4.3 changed >}} Lunr.js 已移除; {{< version 1.0.0 deleted >}} `type = "lunr"` 不再有效.

## 输出配置 {#output}

为了生成搜索功能所需要的 `index.json`, 请在你的 [网站配置](/docs/configuration/reference/) 中添加 `JSON` 输出文件类型到 `outputs` 部分的 `home` 字段中.
`fuse` 和 `algolia` 需要这个文件; `pagefind` 和 `hugo` 有自己的索引, 不需要它.
{{< version 1.0.0 changed >}} 使用 `fuse` 时, 没有这个文件会使构建失败.
{{< version 0.4.3 changed >}} 只有 `params.search.enable` 为 `true` 且 `type` 为 `"fuse"` 或 `"algolia"` 时, 这个文件才会列出页面; 否则它是一个空数组 `[]`.

```toml
[outputs]
  home = ["HTML", "RSS", "JSON"]
```

## 搜索配置 {#search-configuration}

基于 Hugo 生成的 `index.json` 文件, 你可以激活搜索功能.

这是你的 [网站配置](/docs/configuration/reference/) 中的搜索部分:

```toml
[params.search]
  enable = true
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
```

{{< admonition note "怎样选择搜索引擎?" >}}
以下是几种搜索引擎的对比:

* `fuse` {{< version 0.4.0 >}} (默认 {{< version 0.4.3 >}}): 在浏览器中基于 `index.json` 做模糊搜索, 无需同步到任何服务, 也不需要语言库, 但首次搜索时要下载完整的 `index.json`
* `algolia`: 高性能并且占用带宽低, 但需要同步 `index.json` 且有 `contentLength` 的限制
* `pagefind` {{< version 0.4.0 >}}: 静态索引被切分成小块按需加载, 大型网站占用带宽也低, 无需同步到任何服务, 但每次构建后都要重新生成索引
* `hugo` {{< version 1.0.0 >}} (实验性): 同样是切分成小块的静态索引, 由 Hugo 0.173.0 或更高版本自行生成, 但结果不显示匹配处的上下文. 在小型网站上, `fuse` 的下载量并不比它大

{{< version 0.2.3 >}} 使用 `fuse` 和 `algolia` 时, 页面内容按 `h2` 到 `h6` {{< version 1.0.0 changed >}} 标题切分来提高查询效果并且基本实现全文搜索.
`contentLength` 用来限制每个部分的最大长度. 它和 `absoluteURL` 只对这两个引擎有效.

{{< version 1.0.0 >}} 打开搜索结果会定位到匹配的小节. 如果文章标题包含查询内容而小节标题不包含, 或只有标签或分类匹配, 则打开页首.
同一个页面最多有三条结果.

{{< version 1.0.0 >}} 设置了 `hiddenFromSearch` 的页面, 以及 Hugo 不列出的页面 (front matter 中的 `build.list`), 使用任何搜索引擎都搜不到.
{{< /admonition >}}

{{< admonition tip "关于 algolia 的使用技巧" >}}
你需要上传 `index.json` 到 algolia 来激活搜索功能. 你可以使用浏览器来上传 `index.json` 文件但是一个自动化的脚本可能效果更好.
官方提供的 [Algolia CLI](https://github.com/algolia/algolia-cli) 是一个不错的选择.
为了兼容 Hugo 的多语言模式, 你需要上传不同语言的 `index.json` 文件到对应的 algolia index, 例如 `zh-cn/index.json` 或 `fr/index.json`...

页面的每个小节都是一条单独的记录, 因此较长的页面可能会把其他页面挤出搜索结果.
要避免这种情况, 请在 Algolia 索引的设置中将 `attributeForDistinct` 设为 `"uri"`, 并将 [`distinct`](https://www.algolia.com/doc/api-reference/api-parameters/distinct) 设为 `3`.
{{< /admonition >}}

{{< admonition tip "关于 Pagefind 的使用技巧" >}}
{{< version 0.4.0 >}}

Pagefind 索引的是 Hugo 已经发布的 HTML 文件, 所以每次构建后都要生成索引:

```bash
hugo
npx pagefind --site public --output-subdir _pagefind
```

Hugo 不会从 `public` 中删除已删除或改名的页面, Pagefind 会再次索引它们.
删除或改名页面后, 请先删除 `public` 再运行 `hugo`.
关闭搜索或改用其他搜索引擎后也要删除它: 旧的索引会留在 `public` 中并被发布. 不是由 Hugo 生成的文件请放在 `static` 中.
`npx` 随 [Node.js](https://nodejs.org/) 一起安装; 如果没有 Node.js, 可以使用 [Pagefind 独立可执行文件](https://pagefind.app/docs/installation/), 参数相同.

`--output-subdir` 必须和 `[params.search.pagefind]` 中的 `basePath` 是同一个目录.
设置了 `hiddenFromSearch` 的页面, 以及关闭了搜索或使用其他搜索引擎的语言的页面, 都不会被索引. 单主机站点运行一次即可索引所有语言.
[多主机](https://gohugo.io/configuration/languages/#multihost) 站点的每种语言会生成到单独的目录中, 例如 `public/en`.
请对每种使用 Pagefind 搜索的语言的目录分别运行一次命令, 例如 `npx pagefind --site public/en --output-subdir _pagefind`, 使每个主机都有自己的索引.
请跳过其他语言的目录; 没有语言使用 Pagefind 搜索时也不要运行这个命令: Pagefind 找不到可索引的页面时会报错.

`hugo server` 不会生成索引. 要预览搜索效果, 请先构建网站, 再启动 Pagefind 自带的服务:

```bash
npx pagefind --site public --output-subdir _pagefind --serve
```

预览时 `public` 目录位于根路径. 如果你的 `baseURL` 带有子路径, 请用 `hugo --baseURL /` 构建后再预览.
多主机站点需要逐个语言预览, 例如 `npx pagefind --site public/en --output-subdir _pagefind --serve`.
{{< /admonition >}}

{{< admonition tip "关于 Hugo 内置搜索的使用技巧" >}}
{{< version 1.0.0 >}}

[Hugo 的内置搜索](https://gohugo.io/configuration/search/) 是实验性功能, 它的配置可能会在之后的 Hugo 版本中改变.
它需要 Hugo 0.173.0 或更高版本. Hugo 负责生成索引, 主题负责显示结果, 所以要在两处启用:

```toml
[params.search]
  enable = true
  type = "hugo"

[search]
  enable = true
  # 让搜索结果定位到匹配的小节
  fragments = true
  # 搜索哪些内容, 以及它们的权重
  [search.fields]
    title = 5
    headings = 2
    description = 1
    content = 1
    "params.tags" = 2
    "params.categories" = 2
    # 落地页的大标题和描述
    "params.hero.title" = 5
    "params.hero.description" = 1
```

`[search]` 决定索引的内容, 参考 [Hugo 的选项](https://gohugo.io/configuration/search/). `[params.search]` 决定怎样显示结果:
`maxResultLength`, `snippetLength`, `highlightTag` 和 `placeholder` 对这个引擎同样有效.
搜索结果只能显示小节前 160 个字符中的内容, 所以往往不是匹配处的上下文.

设置了 `hiddenFromSearch` 的页面不会显示在搜索结果中, **但它们的文字仍然在公开的索引文件里**.
要让页面也不进入索引, 请按路径排除它. Hugo 无法根据 front matter 排除页面:

```toml
[[search.excludes]]
  path = "/posts/private"
```

`[languages.<code>.search]` 会替换网站的整个 `[search]`, 包括 `excludes`, 所以请在其中重复该语言需要的配置.
为某种语言关闭 `[params.search]` 并不会让 Hugo 停止发布它的索引. 请同时关闭两处:

```toml
[languages.fr.params.search]
  enable = false
[languages.fr.search]
  enable = false
```

Hugo 不会删除旧的索引文件. 排除页面或关闭搜索时, 请先删除 `public` 再构建.
{{< /admonition >}}
