{{- /* A link to the video */ -}}
{{- $id := cond .IsNamedParams (.Get "id") (.Get 0) -}}
{{- $part := cond .IsNamedParams (.Get "p") (.Get 1) | default 1 -}}
[Bilibili {{ $id }}](https://www.bilibili.com/video/{{ $id }}/{{ if ne (string $part) "1" }}?p={{ $part }}{{ end }})
{{- /**/ -}}
