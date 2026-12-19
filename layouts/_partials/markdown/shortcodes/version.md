{{- /* The text of the badge as a link, without its vertical bar, which would split a table cell, to the release */ -}}
{{- $version := .Get 0 -}}
{{- $type := .Get 1 | default "new" | lower -}}
[LoveIt {{ T $type }} {{ $version }}](https://github.com/dillonzq/LoveIt/releases/tag/v{{ $version }})
{{- /**/ -}}
