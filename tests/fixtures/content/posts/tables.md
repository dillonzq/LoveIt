---
title: 'Tables'
date: 2025-01-14
hiddenFromSearch: true
---

| Option | Deprecated in | Removed in | What to do |
|:-------|:-------------:|:----------:|:-----------|
| `params.compatibility.polyfill` | 0.4.2 | 0.5.0 | Remove it. It has no effect: the theme no longer loads the Polyfill service, which the browsers it supports do not need. |
| `params.compatibility.objectFit` | 0.4.2 | 0.5.0 | Remove it. It has no effect: the theme no longer loads object-fit-images, because the browsers it supports handle `object-fit` natively. |
| `params.cdn.autocompleteJS` | 0.4.2 | 0.5.0 | Remove it. Search no longer uses autocomplete.js. |
| `params.search.type = "lunr"` | 0.4.3 | 0.5.0 | Set it to `"fuse"`: Lunr.js was removed, so the option already searches with Fuse.js from the same `index.json`. |

| 参数 | 类型 | 默认值 | 说明 |
|:-----|:----:|:------:|:-----|
| `params.page.comment.waline` | `boolean` | `false` | 是否开启该功能，开启后会在页面底部显示评论框并自动同步深浅色主题。 |

| LoveIt Branch or Version | Supported Hugo Version |
|:-------------------------|:----------------------:|
| **0.4.X (recommended)** | ≥ 0.146.0 |
| 0.3.X | 0.128.0 - 0.145.0 |

| Language | Hugo Code | HTML `lang` Attribute | Theme Docs |
|:---------|:---------:|:---------------------:|:----------:|
| Simplified Chinese | `zh-cn` | `zh-CN` | Yes |
| Portuguese (Brazil) | `pt-br` | `pt-BR` | No |
| Japanese {{< version 0.3.1 >}} | `ja` | `ja` | No |

| Command | Notes |
|:--------|:------|
| `hugo server --source=exampleSite --themesDir=../.. --disableFastRender` | Run `hugo server --source=exampleSite --themesDir=../.. --disableFastRender` locally to inspect changes. |

| 这是一个非常长的无空格中文表头用来验证可以正常换行 | 值 |
|:-------------------------------------------------|:--:|
| 示例 | 1 |

| Term | Meaning |
|:-----|:--------|
| A longer descriptive term spanning both columns | A matching explanation that is also well over thirty characters long. |

<table>
  <thead><tr><th>Key</th><th>Value</th></tr></thead>
  <tbody><tr><td><code>params.compatibility.veryLongUnwrappedIdentifier</code></td><td>raw</td></tr></tbody>
</table>
