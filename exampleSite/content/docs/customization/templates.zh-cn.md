---
weight: 502
title: "模板"
description: "在 layouts/_partials/custom/ 中添加自定义模板片段，向页头、正文和页脚插入 HTML。"
---

{{< version 1.0.0 >}}

无需复制主题模板，在**项目根目录**的 `layouts/_partials/custom/` 中创建以下任意文件即可向页面插入 HTML：

| 文件 | 插入位置 | 生效页面 | 适用场景 |
|:---- |:-------- |:-------- |:-------- |
| `head-end.html` | `<head>` 末尾 | 除重定向页外的所有页面 | 主题未内置的统计或聊天脚本、额外的 `<meta>` 标签 |
| `content-begin.html` | 目录之后、正文之前 | 文章、其他单页、[文档](/docs/content/documentation/)和[落地页](/docs/content/home-and-landing/#landing-pages) | 过期提醒、公告、系列说明 |
| `content-end.html` | 正文之后、许可协议和标签之前 | 同上 | 赞赏按钮、公众号二维码、相关文章 |
| `footer-begin.html` | 页脚开头、`params.footer.custom` 之前 | 显示页脚的页面 | 友情链接、徽章、随页面变化的内容。单行固定内容用 `params.footer.custom` 即可 |

下图蓝色区域表示各文件在文章页中的位置：

{{< style `
display: grid;
gap: 0.75rem;
max-width: 30rem;
margin: 1rem 0;
color: var(--global-font-secondary-color);
font-size: 0.875rem;
div { display: grid; gap: 0.5rem; padding: 0.75rem; background-color: var(--code-background-color); border-radius: 0.5rem; }
div div, p, span { margin: 0; padding: 0.375rem 0.75rem; background-color: var(--global-background-color); border-radius: 0.375rem; }
div div { padding-bottom: 0.75rem; }
div div span { padding: 0; }
p::after { content: ""; display: block; height: 3.5rem; margin: 0.5rem 0; background: repeating-linear-gradient(var(--table-thead-color) 0 0.5rem, transparent 0.5rem 1rem); }
b { padding: 0.375rem 0.75rem; color: var(--single-link-color); font-family: var(--code-font-family); background-color: var(--admonition-note-background-color); border: 1px dashed; border-radius: 0.375rem; }
` >}}
<div>&lt;head&gt;
  <span>标题、meta 标签</span>
  <b>head-end.html</b>
</div>
<div>&lt;body&gt;
  <span>页面头部</span>
  <span>文章标题、目录</span>
  <b>content-begin.html</b>
  <p>正文</p>
  <b>content-end.html</b>
  <span>许可协议、标签、评论</span>
  <div>页脚
    <b>footer-begin.html</b>
    <span>params.footer.custom、版权</span>
  </div>
</div>
{{< /style >}}

这些文件是 [Hugo 模板](https://gohugo.io/templates/introduction/)，上下文 `.` 表示当前页面。例如，下面的 `content-begin.html` 会在发布超过一年的文章中显示提醒：

```go-html-template
{{ if and (eq .Type "posts") .PublishDate (lt .PublishDate (now.AddDate -1 0 0)) }}
  <div class="content">
    {{ .RenderString (dict "display" "block") "> [!WARNING]\n> 本文发布已超过一年，内容可能已经过时。" }}
  </div>
{{ end }}
```

下面的 `head-end.html` 使用 `defer` 加载脚本，在页面解析完成后运行：

```html
<script defer src="https://example.com/widget.js" data-id="my-site"></script>
```

* `<div class="content">` 提供正文样式，提示框需要它。按钮等自带样式的元素不要放在其中。
* 除落地页外，首页和普通栏目页不包含 `content-begin.html` 和 `content-end.html`，直接写在它们的 `_index.md` 中即可。文档栏目页包含这两个片段。只显示正文的普通栏目可在 `_index.md` 中设置 `layout: single` 使用单页布局；写在 `cascade` 下可同时作用于子栏目和页面。
* 除 `head-end.html` 外，`<i class="lucide:heart"></i>` 等[图标](/docs/shortcodes/icon/#other-libraries)会转为内联 SVG。带有 `title`、`style` 等其他属性的图标不会转换，请把这些属性写在外层元素上。
* 灯箱仅打开正文中的图片。Mermaid 图表和数学公式等在 `footer-begin.html` 中可能无法正常显示。自定义标题的 ID 不要与正文重复。
* 搜索、RSS 和 Markdown 输出不包含这些模板片段的内容。
* [Cookie 许可](/docs/configuration/analytics-and-consent/#cookie-consent)不控制此处添加的脚本。如启用了 [Content-Security-Policy](/docs/configuration/cdn-and-csp/#csp)，需放行其来源。
* 若网站覆盖了 `baseof.html`、`_partials/landing.html`、`_partials/single/page.html` 或 `_partials/footer.html`，需从主题版本中补全对这些模板片段的调用。
* 若网站有自己的文章或文档布局，需从主题版本中复制 `paginate` 块。它设置页面末尾和 `<head>` 中的上一页与下一页链接，文档页面的目录树和面包屑也依赖它。
