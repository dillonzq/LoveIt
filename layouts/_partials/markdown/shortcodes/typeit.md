{{- /* The text that the animation types: code as a fenced code block */ -}}
{{- $inner := partial "function/markdown-inner.html" .Inner -}}
{{- $text := $inner.Content -}}
{{- with .Get "code" -}}
    {{- $text = dict "Content" $text "Lang" . | partial "markdown/shortcodes/fence.md" -}}
{{- end -}}
{{- dict "Text" $text "Indent" $inner.Indent | partial "function/markdown-indent.html" -}}
