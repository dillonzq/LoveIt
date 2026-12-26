{{- /* The title in bold, then the content; tabs.md puts the tabs it collects here in place */ -}}
{{- $title := partial "function/tab-title.html" . -}}
{{- $inner := partial "function/markdown-inner.html" .Inner -}}
{{- /* A title is plain text: no character of it is Markdown. */ -}}
{{- $text := $title | replaceRE "([\\\\`*_~\\[\\]<&])" `\$1` | printf "**%s**" -}}
{{- with $inner.Content -}}
    {{- $text = printf "%s\n\n%s" $text . -}}
{{- end -}}
{{- if $title -}}
    {{- .Parent.Store.Add "tabs" (slice $text) -}}
{{- end -}}
