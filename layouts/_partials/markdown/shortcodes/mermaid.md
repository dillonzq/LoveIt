{{- dict "Content" (trim .Inner "\n") "Lang" "mermaid" | partial "markdown/shortcodes/fence.md" -}}
