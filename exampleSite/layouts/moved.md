{{- /* The Markdown version of moved.html */ -}}
{{- range partial "moved.html" . }}
{{- $page := .page }}
{{- $url := .page.Permalink }}
{{- with .page.OutputFormats.Get "markdown" }}{{ $url = .Permalink }}{{ end }}
- [{{ .text }}]({{ $url }}{{ with .fragment }}#{{ . }}{{ end }})
{{- end }}
