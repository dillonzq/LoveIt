{{- dict "Content" (trim .InnerDeindent "\n\r") "Lang" (.Get 0) | partial "markdown/shortcodes/fence.md" -}}
