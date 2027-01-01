---
weight: 209
title: "CDN 与 CSP"
description: "通过 CDN 加载主题内置的第三方库，并配置 Content-Security-Policy meta 标签。"
---

在 `[params.cdn]` 中配置第三方库的 CDN 来源，在 `[params.security]` 中通过 `Content-Security-Policy` meta 标签限制允许加载的资源来源。

## CDN {#cdn}

{{< version 0.4.3 changed >}}

```toml
[params.cdn]
  # CDN 数据文件名；"" 表示使用主题自带的本地文件
  # ["jsdelivr.yml", "jsdelivr.fastly.yml", "jsdelivr.cloudflare.yml", "unpkg.yml"]
  data = ""
```

主题默认从本地提供内置第三方库，不走 CDN。
将 `data` 设为 `"jsdelivr.yml"` 等数据文件名可改用 CDN。
CDN 仅在 `production` 环境生效，其他环境始终使用本地文件。
默认数据文件位于主题的 `assets/data/cdn/`；自定义文件请放在项目的 `assets/data/cdn/`。
若 `data` 指定的文件不存在，构建时会警告并回退到本地文件。

## Content-Security-Policy (CSP) {#csp}

{{< version 0.4.4 >}}

托管服务无法发送 `Content-Security-Policy` 响应头时，主题可将策略写入每页的 [meta 标签](https://content-security-policy.com/examples/meta/)。
在 `[params.security]` 中将 `contentSecurityPolicy` 设为字符串，即可对全站生效。
若个别页面需放宽权限（如 WebAssembly 需 `'wasm-unsafe-eval'`，或需调用外部 API），请改用指令表，并在前置参数中追加来源：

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

该页最终策略为 `connect-src 'self' https://api.example.com; default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'; upgrade-insecure-requests`，其余页面保持网站策略。

* **指令写法**：值为来源列表（每项一个来源），无来源指令（如 `upgrade-insecure-requests`）填 `true`。填 `false` 可移除某指令（如单语言配置与全站合并时）。移除指令可能放宽权限：缺少 `object-src 'none'` 时会回退到 `default-src`。
* **单页追加**：页面只能新增来源或指令，不能移除或覆盖网站策略。前置参数中写字符串、`false` 或无效指令时会警告并忽略，仅保留有效追加项。
* **单值指令**：`webrtc` 和 `report-to` 仅接受单个值。网站未设时页面可设置；与网站冲突时会警告并忽略。
* **回退覆盖**：页面新增网站未设的指令时，该页不再使用回退指令。例如新增 `connect-src` 会替代 `default-src`，需列出全部所需来源（如 `'self'`）。有其他来源时会自动去掉 `'none'`。
* **校验规则**：网站配置中出现未知指令（如 `default_src`）或格式错误的来源（如一项含两个来源）会导致构建失败。主题不校验来源值本身，拼写错误（如 `'selff'`）由浏览器忽略并在控制台提示。
* **meta 限制**：meta 标签不支持 `frame-ancestors`、`report-uri` 和 `sandbox`。指令表中出现它们时会警告并移除，字符串策略则原样保留；如需生效请改用 HTTP 响应头。
* **实时重载**：`hugo server` 会向 `connect-src` 加入实时重载 WebSocket（`ws://localhost:*`），以支持 `--liveReloadPort`。未设 `connect-src` 时会自动复制 `default-src` 并附加 WebSocket。仅指令表生效，字符串策略需自行放行。

meta 标签只能收紧策略。若托管服务同时发送 `Content-Security-Policy` 响应头，浏览器会同时执行两者，页面无法放开响应头禁止的内容。
策略须允许网站实际加载的资源，包括 CDN、统计和评论系统。

使用 [`map` shortcode](/docs/shortcodes/map/) 及其默认样式时，须允许 OpenFreeMap 和地图库的 worker：

```toml
[params.security.contentSecurityPolicy]
  connect-src = ["'self'", "https://tiles.openfreemap.org"]
  img-src = ["'self'", "data:", "blob:"]
  worker-src = ["'self'"]
```

使用 CDN 时，还须将 CDN 域名加入 `script-src` 和 `style-src`，并将 `worker-src` 设为 `blob:` 和该域名。

为单张地图设置 `width` 或 `height` 时，须在 `style-src` 中加入 `'self'` 和 `'unsafe-inline'`。

如果 `style-src` 禁止行内样式，正数的 `maxShownLines` 会退回 20，行号从 1 开始。
