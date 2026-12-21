{{- /* The content, without the style */ -}}
{{- $inner := partial "function/markdown-inner.html" .Inner -}}
{{- dict "Text" $inner.Content "Indent" $inner.Indent | partial "function/markdown-indent.html" -}}
