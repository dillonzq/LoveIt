{{- $inner := partial "function/markdown-inner.html" .Inner -}}
{{- $fence := dict "Content" $inner.Content "Lang" (.Get 0 | default "") | partial "markdown/shortcodes/fence.md" -}}
{{- dict "Text" $fence "Indent" $inner.Indent | partial "function/markdown-indent.html" -}}
