{{- /* A link to the song or playlist, if the shortcode has a URL */ -}}
{{- if .IsNamedParams -}}
    {{- with .Get "url" -}}
        {{- $url := dict "Path" . "Page" $.Page | partial "function/markdown-url.html" -}}
        {{- $label := $.Get "name" | default $url -}}
        {{- with $.Get "artist" -}}
            {{- $label = printf "%s - %s" $label . -}}
        {{- end -}}
        [{{ $label }}]({{ $url }})
    {{- else -}}
        {{- with .Get "auto" -}}
            <{{ . }}>
        {{- end -}}
    {{- end -}}
{{- else if (.Get 0 | urls.Parse).Host -}}
    <{{ .Get 0 }}>
{{- end -}}
