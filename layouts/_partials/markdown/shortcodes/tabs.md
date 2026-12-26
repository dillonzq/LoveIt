{{- $inner := partial "function/markdown-inner.html" .Inner -}}
{{- dict "Shortcode" . "Outside" $inner.Content | partial "function/check-tabs.html" -}}
{{- with .Store.Get "tabs" -}}
    {{- dict "Text" (delimit . "\n\n") "Indent" $inner.Indent | partial "function/markdown-indent.html" -}}
{{- end -}}
