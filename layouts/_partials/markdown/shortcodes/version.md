{{- /* The text of the badge as a link to the release */ -}}
{{- $version := .Get 0 -}}
{{- $type := .Get 1 | default "new" | lower -}}
[LoveIt {{ T $type }} | {{ $version }}](https://github.com/dillonzq/LoveIt/releases/tag/v{{ $version }})
{{- /**/ -}}
