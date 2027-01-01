{{- /* A quote with the title in bold, then the content */ -}}
{{- $admonition := cond .IsNamedParams (.Get "type") (.Get 0) | partial "function/admonition.html" -}}
{{- $title := cond .IsNamedParams (.Get "title") (.Get 1) | default $admonition.Title -}}
{{- $inner := partial "function/markdown-inner.html" .Inner -}}
{{- $lines := slice (printf "**%s**" $title) -}}
{{- with $inner.Content -}}
    {{- $lines = $lines | append "" | append (split . "\n") -}}
{{- end -}}
{{- $quoted := slice -}}
{{- range $lines -}}
    {{- $quoted = $quoted | append (cond (strings.TrimSpace . | eq "") ">" (printf "> %s" .)) -}}
{{- end -}}
{{- dict "Text" (delimit $quoted "\n") "Indent" $inner.Indent | partial "function/markdown-indent.html" -}}
