{{- /* A quote with the title in bold, then the content */ -}}
{{- $type := cond .IsNamedParams (.Get "type") (.Get 0) | default "note" | partial "function/admonition-type.html" -}}
{{- $title := cond .IsNamedParams (.Get "title") (.Get 1) | default (T $type) | default $type -}}
{{- $lines := slice (printf "**%s**" $title) -}}
{{- with .Inner | partial "function/trim-blank-lines.html" -}}
    {{- $lines = $lines | append "" | append (split . "\n") -}}
{{- end -}}
{{- $quoted := slice -}}
{{- range $lines -}}
    {{- $quoted = $quoted | append (cond (eq . "") ">" (printf "> %s" .)) -}}
{{- end -}}
{{- delimit $quoted "\n" -}}
