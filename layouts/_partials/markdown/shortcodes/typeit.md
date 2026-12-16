{{- /* The text that the animation types: code as a fenced code block */ -}}
{{- $content := trim .Inner "\n" -}}
{{- with .Get "code" -}}
    {{- dict "Content" $content "Lang" . | partial "markdown/shortcodes/fence.md" -}}
{{- else -}}
    {{- $content | strings.TrimSpace -}}
{{- end -}}
