{{- /* A link to the song or playlist; without a known page of the platform, its name, the type and the ID */ -}}
{{- $url := "" -}}
{{- if .IsNamedParams -}}
    {{- $url = .Get "url" -}}
{{- end -}}
{{- with $url -}}
    {{- $url := dict "Path" . "Page" $.Page "Resource" true | partial "function/markdown-url.html" -}}
    {{- $label := $.Get "name" | default $url -}}
    {{- with $.Get "artist" -}}
        {{- $label = printf "%s - %s" $label . -}}
    {{- end -}}
    [{{ partial "function/markdown-text.html" $label }}]({{ $url }})
{{- else -}}
    {{- $source := partial "function/music-source.html" . -}}
    {{- $label := printf "%v %v %v" $source.server $source.type $source.id -}}
    {{- if $source.auto -}}
        <{{ dict "Path" $source.auto "Page" $.Page | partial "function/markdown-url.html" }}>
    {{- else if $source.link -}}
        [{{ $label }}]({{ $source.link }})
    {{- else if $source.id -}}
        {{- $label -}}
    {{- end -}}
{{- end -}}
