{{- /* A fenced code block: "Content" with the info string "Lang". The fence is longer than any run of backticks in the content. */ -}}
{{- $fence := "```" -}}
{{- range findRE "`{3,}" .Content -}}
    {{- if ge (len .) (len $fence) -}}
        {{- $fence = printf "%s`" . -}}
    {{- end -}}
{{- end -}}
{{ $fence }}{{ .Lang }}
{{ .Content }}
{{ $fence }}
{{- /**/ -}}
