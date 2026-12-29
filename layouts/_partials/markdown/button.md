{{- /* A button as a Markdown link. The options are those of plugin/button.html. */ -}}
{{- $href := .Href | default "" | string | strings.TrimSpace -}}
{{- if not $href -}}
    {{- errorf "The %s needs a link: %s" .Name .Position -}}
{{- end -}}
{{- $text := .Text | default "" | string | replaceRE `\s+` " " | strings.TrimSpace | default $href -}}
{{- $url := dict "Path" $href "Page" .Page | partial "function/link-url.html" -}}
{{- $url = dict "Path" $url "Page" .Page | partial "function/markdown-url.html" -}}
{{- /* The text is plain: no emphasis, code, HTML or character references */ -}}
{{- $text = partial "function/markdown-text.html" $text | replaceRE "[*_~<`]|&#?\\w+;" `\$0` -}}
[{{ $text }}]({{ $url }})
{{- /**/ -}}
