{{- /* A link to the song or playlist; music given by platform and ID links to NetEase Cloud Music or names the platform and ID */ -}}
{{- $server := "" -}}
{{- $type := "" -}}
{{- $id := "" -}}
{{- $auto := "" -}}
{{- if .IsNamedParams -}}
    {{- with .Get "url" -}}
        {{- $url := dict "Path" . "Page" $.Page "Resource" true | partial "function/markdown-url.html" -}}
        {{- $label := $.Get "name" | default $url -}}
        {{- with $.Get "artist" -}}
            {{- $label = printf "%s - %s" $label . -}}
        {{- end -}}
        [{{ partial "function/markdown-text.html" $label }}]({{ $url }})
    {{- else -}}
        {{- $auto = .Get "auto" -}}
        {{- $server = .Get "server" -}}
        {{- $type = .Get "type" -}}
        {{- $id = .Get "id" -}}
    {{- end -}}
{{- else if (.Get 0 | urls.Parse).Host -}}
    {{- $auto = .Get 0 -}}
{{- else -}}
    {{- $server = .Get 0 -}}
    {{- $type = .Get 1 -}}
    {{- $id = .Get 2 -}}
{{- end -}}
{{- with $auto -}}
    <{{ dict "Path" . "Page" $.Page | partial "function/markdown-url.html" }}>
{{- else -}}
    {{- with $id -}}
        {{- $label := printf "%v %v %v" $server $type . -}}
        {{- if and (eq $server "netease") (in (slice "song" "playlist" "album" "artist") $type) -}}
            [{{ $label }}](https://music.163.com/#/{{ $type }}?id={{ . }})
        {{- else -}}
            {{- $label -}}
        {{- end -}}
    {{- end -}}
{{- end -}}
