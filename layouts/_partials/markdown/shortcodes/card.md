{{- /* The title as a link, then the description; cards.md puts the cards it collects here in a list */ -}}
{{- $text := .Get "title" | default "" | string | strings.TrimSpace -}}
{{- $description := .Get "description" | default "" | string | strings.TrimSpace -}}
{{- /* The titles, and the description of a page, are plain text: no character of them is Markdown. */ -}}
{{- $special := "([\\\\`*_~\\[\\]<&])" -}}
{{- if not $text -}}
    {{- with .Get "href" -}}
        {{- with dict "Path" . "Page" $.Page | partial "function/link-page.html" -}}
            {{- $text = .Title | strings.TrimSpace -}}
            {{- $description = $description | default (.Description | replaceRE $special `\$1`) -}}
        {{- end -}}
    {{- end -}}
{{- end -}}
{{- $text = $text | replaceRE $special `\$1` -}}
{{- with dict "Path" (.Get "href") "Page" .Page | partial "function/link-url.html" -}}
    {{- $text = dict "Path" . "Page" $.Page | partial "function/markdown-url.html" | printf "[%s](%s)" $text -}}
{{- else -}}
    {{- /* Neither a heading, a quote nor a list */ -}}
    {{- $text = $text | replaceRE `^(\d*)([#>+.)-])` `$1\$2` -}}
{{- end -}}
{{- with $description -}}
    {{- $text = . | replaceRE `\s*\n\s*` " " | printf "%s: %s" $text -}}
{{- end -}}
{{- $parent := "" -}}
{{- with .Parent -}}
    {{- $parent = .Name -}}
{{- end -}}
{{- if eq $parent "cards" -}}
    {{- .Parent.Store.Add "cards" (slice (printf "- %s" $text)) -}}
{{- else -}}
    {{- $text -}}
{{- end -}}
