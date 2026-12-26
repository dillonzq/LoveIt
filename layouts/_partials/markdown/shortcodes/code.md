{{- with partial "function/code-file.html" . -}}
    {{- /* Backticks and line breaks are not allowed in the info string of a backtick fence. */ -}}
    {{- $info := cond (findRE "[`\r\n]" .Lang 1) "" .Lang -}}
    {{- with .Options.title -}}
        {{- if not (in . "`") -}}
            {{- $info = printf "%s {title=%q}" ($info | default "text") . -}}
        {{- end -}}
    {{- end -}}
    {{- dict "Content" .Content "Lang" $info | partial "markdown/shortcodes/fence.md" -}}
{{- end -}}
