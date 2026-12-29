---
weight: 209
title: "CDN 与 CSP"
description: "通过 CDN 加载主题内置的第三方库, 并配置 Content-Security-Policy meta 标签."
---

在 `[params.cdn]` 中切换第三方库的 CDN 来源, 或在 `[params.security]` 中通过 `Content-Security-Policy` meta 标签限制页面允许加载的资源来源.

## CDN {#cdn}

{{< version 0.4.3 changed >}}

```toml
[params.cdn]
  # CDN 数据文件名称, 默认是 "" (使用主题自带的库文件)
  # ["jsdelivr.yml", "jsdelivr.fastly.yml", "jsdelivr.cloudflare.yml", "unpkg.yml"]
  data = ""
```

主题默认从你的网站提供主题自带的第三方库文件, 页面不会从 CDN 加载任何库.
将 `data` 设置为 `"jsdelivr.yml"` (或其他 CDN 数据文件) 可改为从 CDN 加载.
只有 `production` 环境会使用 CDN, 其他环境始终使用主题自带的库文件.
默认的 CDN 数据文件位于主题的 `assets/data/cdn/` 目录.
可以在你的项目下相同路径存放你自己的数据文件: `assets/data/cdn/`.
如果 `data` 指定的文件不存在, 构建时会输出警告, 并使用主题自带的本地文件.

## Content-Security-Policy (CSP) {#csp}

{{< version 0.4.4 >}}

当你的托管服务无法发送 `Content-Security-Policy` 响应头时, 主题可以把策略写入每个页面的 [meta 标签](https://content-security-policy.com/examples/meta/).
`[params.security]` 中字符串形式的 `contentSecurityPolicy` 是整个网站的一条策略.
有些页面需要的比其他页面多, 例如需要 `'wasm-unsafe-eval'` 的 WebAssembly 演示页面, 或者调用某个 API 的页面.
为了只在这些页面上允许, 可以把 `contentSecurityPolicy` 设为一个指令表, 并在页面的前置参数中为指令添加来源:

```toml
[params.security.contentSecurityPolicy]
  default-src = ["'self'"]
  script-src = ["'self'", "'unsafe-inline'"]
  upgrade-insecure-requests = true
```

```yaml
security:
  contentSecurityPolicy:
    script-src: ["'wasm-unsafe-eval'"]
    connect-src: ["'self'", "https://api.example.com"]
```

这个页面的策略就是 `connect-src 'self' https://api.example.com; default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'; upgrade-insecure-requests`, 其他页面使用网站的策略.

* 一条指令是一个来源列表, 每项一个来源, 或者 `true` 表示没有来源的指令, 例如 `upgrade-insecure-requests`. `false` 去掉一条指令, 例如在某个语言的配置中, Hugo 会把它与网站的指令表合并. 去掉一条指令可能会放开更多内容: 没有 `object-src 'none'` 时, 浏览器对它使用 `default-src`.
* 页面只能添加来源和指令, 不能去掉指令或代替策略. 前置参数中用字符串或 `false` 代替指令表, 或者某条指令为 `false` 或无效时, 会给出警告并被忽略: 页面保持网站的策略以及其他有效的添加.
* `webrtc` 和 `report-to` 只接受一个值. 网站没有设置时页面可以设置它们, 但与网站不同的值会给出警告并被忽略.
* 页面添加了网站没有设置的指令时, 和任何策略一样, 它在这个页面上代替回退的指令: 没有 `connect-src` 时, 浏览器对它使用 `default-src`, 有了它, 就只使用它自己的来源. 请列出页面需要的所有来源, 例如上面例子中的 `'self'`. 一条指令有了其他来源后会去掉 `'none'`.
* 网站配置中名称未知的指令 (例如 `default_src`) 或格式错误的来源 (例如一项中有两个来源) 会使构建失败: 忽略一条指令可能会允许超出你预期的内容. 主题不检查值本身: 浏览器会忽略拼写错误的值, 例如 `'selff'`, 并在控制台中报告.
* meta 标签不能设置 `frame-ancestors`, `report-uri` 和 `sandbox`, 浏览器会忽略它们. 主题会给出警告并从指令表中去掉它们, 策略字符串则保持原样; 如果需要, 请通过响应头发送.
* `hugo server` 会把实时重载的 WebSocket 添加到 `connect-src`, 允许任意端口 (例如 `ws://localhost:*`), 因此 `--liveReloadPort` 也能使用. 没有 `connect-src` 时, 它会添加一条包含 `default-src` 的来源和该 WebSocket 的 `connect-src`. 这需要指令表: 策略字符串会原样使用, 如果浏览器需要, 请自行在其中允许该 WebSocket.

meta 标签只能让策略更严格. 如果托管服务同时发送 `Content-Security-Policy` 响应头, 浏览器会同时执行两者, 页面不能放开响应头阻止的内容.
策略必须允许主题和你的配置加载的内容, 例如 CDN 的脚本和样式, 网站分析和评论系统.
