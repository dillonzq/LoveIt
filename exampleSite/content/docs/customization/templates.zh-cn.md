---
weight: 502
title: "模板"
description: "在 layouts/_partials/custom/ 中添加自定义模板片段, 向页头, 正文和页脚插入 HTML."
---

{{< version 1.0.0 >}}

要在页面中加入自己的 HTML, 不需要复制主题的模板. 在 **你的项目根目录** 的 `layouts/_partials/custom/` 中创建下面的任意文件即可:

| 文件 | 内容出现的位置 | 生效页面 | 适用场景 |
|:---- |:-------------- |:-------- |:-------- |
| `head-end.html` | `<head>` 的末尾 | 除重定向页外的所有页面 | 主题没有内置的统计或聊天脚本, 额外的 `<meta>` 标签 |
| `content-begin.html` | 目录之后, 紧挨正文之前 | 文章, 其他单页和[落地页](/docs/content/home-and-landing/#landing-pages) | 过期提醒, 公告, 系列文章说明 |
| `content-end.html` | 紧接正文之后, 在文章的许可协议和标签之前 | 同上 | 赞赏按钮, 公众号二维码, 相关文章 |
| `footer-begin.html` | 页脚的开头, 在 `params.footer.custom` 之前 | 显示页脚的页面 | 友情链接, 徽章, 随页面变化的内容. 只有一行固定内容时, 用 `params.footer.custom` 即可 |

下图中的蓝色部分是它们在文章页中的位置:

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
  <span>标题, meta 标签</span>
  <b>head-end.html</b>
</div>
<div>&lt;body&gt;
  <span>页面头部</span>
  <span>文章标题, 目录</span>
  <b>content-begin.html</b>
  <p>正文</p>
  <b>content-end.html</b>
  <span>许可协议, 标签, 评论</span>
  <div>页脚
    <b>footer-begin.html</b>
    <span>params.footer.custom, 版权</span>
  </div>
</div>
{{< /style >}}

这些文件是 [Hugo 模板](https://gohugo.io/templates/introduction/), 其中的 `.` 是当前页面. 例如, 这个 `content-begin.html` 会在发布超过一年的文章中显示提醒:

```go-html-template
{{ if and (eq .Type "posts") .PublishDate (lt .PublishDate (now.AddDate -1 0 0)) }}
  <div class="content">
    {{ .RenderString (dict "display" "block") "> [!WARNING]\n> 本文发布已超过一年, 内容可能已经过时." }}
  </div>
{{ end }}
```

这个 `head-end.html` 加载一个脚本, `defer` 让它在页面解析完成后运行:

```html
<script defer src="https://example.com/widget.js" data-id="my-site"></script>
```

* `<div class="content">` 让你的 HTML 使用正文的样式, 提示框需要它. 按钮等有自己样式的元素不要放在里面.
* 除落地页外, 首页和栏目页没有 `content-begin.html` 和 `content-end.html`: 请直接写在它们的 `_index.md` 中. 只显示正文的栏目可以使用单页的布局: 在它的 `_index.md` 中设置 `layout: single`, 写在 `cascade` 下则对其子栏目和页面同样生效.
* 除 `head-end.html` 外, `<i class="fas fa-heart"></i>` 这样的 Font Awesome 图标会转为内联 SVG. 带有 `fa-spin` 等修饰或 `title` 等属性的图标需要在 `[params.page]` 中设置 `fontawesomeCSS = true`.
* 灯箱只能打开正文中的图片, Mermaid 图表和数学公式等在 `footer-begin.html` 中可能无法显示. 标题的 ID 不要与正文中的重复.
* 搜索, RSS 和 Markdown 输出不包含这些内容.
* [Cookie 许可](/docs/configuration/analytics-and-consent/#cookie-consent) 不会控制你在这里添加的脚本. 如果设置了 [Content-Security-Policy](/docs/configuration/cdn-and-csp/#csp), 请允许它们的来源.
* 如果你的网站复制了 `baseof.html`, `single.html`, `posts/single.html` 或 `_partials/footer.html`, 请从主题的版本中补上对这些文件的调用.
