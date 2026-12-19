{{- /* A link to the gist */ -}}
{{- $gist := printf "%v/%v" (index .Params 0) (index .Params 1) -}}
{{- $file := cond (len .Params | eq 3) (index .Params 2 | string) "" -}}
[{{ $gist }}{{ with $file }} {{ partial "function/markdown-text.html" . }}{{ end }}](https://gist.github.com/{{ $gist }}{{ with $file }}#file-{{ . | lower | replaceRE `[^a-z0-9]+` "-" }}{{ end }})
{{- /**/ -}}
