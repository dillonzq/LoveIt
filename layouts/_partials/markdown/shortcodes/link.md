{{- /* A Markdown link */ -}}
{{- $destination := cond .IsNamedParams (.Get "href") (.Get 0) -}}
{{- $content := cond .IsNamedParams (.Get "content") (.Get 1) | default $destination -}}
{{- $title := cond .IsNamedParams (.Get "title") (.Get 2) -}}
{{- $url := dict "Path" $destination "Page" .Page | partial "function/markdown-url.html" -}}
[{{ $content }}]({{ $url }}{{ with $title }} "{{ replace . `"` `\"` }}"{{ end }})
{{- /**/ -}}
