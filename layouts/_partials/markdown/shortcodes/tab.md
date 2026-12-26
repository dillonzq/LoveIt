{{- /* The title in bold, then the content; tabs.md puts the tabs it collects here in place */ -}}
{{- $title := cond .IsNamedParams (.Get "title") (.Get 0) | printf "%v" | strings.TrimSpace -}}
{{- $inner := partial "function/markdown-inner.html" .Inner -}}
{{- /* A title is plain text: no character of it is Markdown. */ -}}
{{- $text := $title | replaceRE "([\\\\`*_~\\[\\]<&])" `\$1` | printf "**%s**" -}}
{{- with $inner.Content -}}
    {{- $text = printf "%s\n\n%s" $text . -}}
{{- end -}}
{{- with .Parent -}}
    {{- .Store.Add "tabs" (slice $text) -}}
{{- end -}}
