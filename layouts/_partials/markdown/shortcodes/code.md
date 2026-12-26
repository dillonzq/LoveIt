{{- with partial "function/code-file.html" . -}}
    {{- $info := .Lang -}}
    {{- /* A backtick is not allowed after the fence. */ -}}
    {{- with .Options.title -}}
        {{- if not (in . "`") -}}
            {{- $info = printf "%s {title=%q}" $info . -}}
        {{- end -}}
    {{- end -}}
    {{- dict "Content" .Content "Lang" $info | partial "markdown/shortcodes/fence.md" -}}
{{- end -}}
