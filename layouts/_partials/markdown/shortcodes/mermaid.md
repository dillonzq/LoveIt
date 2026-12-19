{{- $inner := partial "function/markdown-inner.html" .Inner -}}
{{- $fence := dict "Content" $inner.Content "Lang" "mermaid" | partial "markdown/shortcodes/fence.md" -}}
{{- dict "Text" $fence "Indent" $inner.Indent | partial "function/markdown-indent.html" -}}
