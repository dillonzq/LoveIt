{{- $inner := partial "function/markdown-inner.html" .Inner -}}
{{- with .Store.Get "cards" -}}
    {{- dict "Text" (delimit . "\n") "Indent" $inner.Indent | partial "function/markdown-indent.html" -}}
{{- end -}}
