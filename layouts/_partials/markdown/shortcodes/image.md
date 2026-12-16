{{- /* A Markdown image, with the caption below it, in italics unless it has emphasis of its own */ -}}
{{- $src := cond .IsNamedParams (.Get "src") (.Get 0) -}}
{{- $alt := cond .IsNamedParams (.Get "alt") (.Get 1) | default $src | plainify | replaceRE `\s+` " " -}}
{{- $caption := cond .IsNamedParams (.Get "caption") (.Get 2) | strings.TrimSpace -}}
{{- $url := dict "Path" $src "Page" .Page | partial "function/markdown-url.html" -}}
{{- $title := "" -}}
{{- if .IsNamedParams -}}
    {{- with .Get "title" -}}
        {{- $title = replace . `"` `\"` | printf ` "%s"` -}}
    {{- end -}}
{{- end -}}
![{{ $alt | replaceRE `([\[\]])` `\$1` }}]({{ $url }}{{ $title }})
{{- with $caption }}

{{ cond (strings.Contains . "*") . (printf "*%s*" .) }}
{{- end -}}
