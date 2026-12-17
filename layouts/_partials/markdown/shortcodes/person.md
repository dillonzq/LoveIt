{{- /* The name, with the nickname in parentheses, as a link to the person */ -}}
{{- $url := cond .IsNamedParams (.Get "url") (.Get 0) -}}
{{- $name := cond .IsNamedParams (.Get "name") (.Get 1) -}}
{{- $text := cond .IsNamedParams (.Get "text") (.Get 2) -}}
{{- $nick := cond .IsNamedParams (.Get "nick") "" -}}
{{- $label := $name | default $nick -}}
{{- if and $name $nick -}}
    {{- $label = printf "%s (%s)" $name $nick -}}
{{- end -}}
{{- with $url -}}
    {{- $url = dict "Path" . "Page" $.Page | partial "function/markdown-url.html" -}}
    [{{ $label | default $url | partial "function/markdown-text.html" }}]({{ $url }}{{ partial "function/markdown-title.html" $text }})
{{- else -}}
    {{- $label -}}
{{- end -}}
