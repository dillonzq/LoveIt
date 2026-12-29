{{- /* The label as plain text, also at the start of a line; an icon without one is decorative */ -}}
{{- if .IsNamedParams -}}
    {{- .Get "label" | default "" | string | partial "function/markdown-text.html" | replaceRE "[*_~<`]|&#?\\w+;" `\$0` | replaceRE `^(\d*)([#>+.)-])` `$1\$2` -}}
{{- end -}}
