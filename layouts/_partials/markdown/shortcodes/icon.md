{{- /* The label as plain text; an icon without one is decorative */ -}}
{{- if .IsNamedParams -}}
    {{- .Get "label" | default "" | string | partial "function/markdown-text.html" | replaceRE "[*_~<`]|&#?\\w+;" `\$0` -}}
{{- end -}}
