{{- /* A Markdown image, with the caption after it on the same line, so the image may sit in a list item or a table cell; the caption is in italics unless it has emphasis of its own */ -}}
{{- $src := cond .IsNamedParams (.Get "src") (.Get 0) -}}
{{- $alt := cond .IsNamedParams (.Get "alt") (.Get 1) | default $src | plainify | replaceRE `\s+` " " -}}
{{- $caption := cond .IsNamedParams (.Get "caption") (.Get 2) | strings.TrimSpace -}}
{{- $url := dict "Path" $src "Page" .Page "Resource" true | partial "function/markdown-url.html" -}}
{{- $title := cond .IsNamedParams (.Get "title") "" | partial "function/markdown-title.html" -}}
![{{ partial "function/markdown-text.html" $alt }}]({{ $url }}{{ $title }})
{{- with $caption | replaceRE `\s+` " " }} {{ cond (strings.Contains . "*") . (printf "*%s*" .) }}{{ end -}}
