{{- /* A Markdown image, with the caption below it, in italics unless it has emphasis of its own */ -}}
{{- $src := cond .IsNamedParams (.Get "src") (.Get 0) -}}
{{- $alt := cond .IsNamedParams (.Get "alt") (.Get 1) | default $src | plainify | replaceRE `\s+` " " -}}
{{- $caption := cond .IsNamedParams (.Get "caption") (.Get 2) | strings.TrimSpace -}}
{{- $url := dict "Path" $src "Page" .Page | partial "function/markdown-url.html" -}}
{{- $title := cond .IsNamedParams (.Get "title") "" | partial "function/markdown-title.html" -}}
![{{ partial "function/markdown-text.html" $alt }}]({{ $url }}{{ $title }})
{{- with $caption }}

{{ cond (strings.Contains . "*") . (printf "*%s*" .) }}
{{- end -}}
