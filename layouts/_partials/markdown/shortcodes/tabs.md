{{- $inner := partial "function/markdown-inner.html" .Inner -}}
{{- with .Store.Get "tabs" -}}
    {{- dict "Text" (delimit . "\n\n") "Indent" $inner.Indent | partial "function/markdown-indent.html" -}}
{{- end -}}
