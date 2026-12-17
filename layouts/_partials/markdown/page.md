{{- /* The Markdown version of a page: its title, description, URL and dates, then its content */ -}}
{{- $page := .Page -}}
{{- $lines := slice ($page.Title | replaceRE `\s+` " " | strings.TrimSpace | printf "# %s") -}}
{{- with $page.Description | replaceRE `\s+` " " | strings.TrimSpace -}}
    {{- $lines = $lines | append "" (printf "> %s" .) -}}
{{- end -}}
{{- $meta := slice -}}
{{- with $page.OutputFormats.Get "html" -}}
    {{- /* The canonicalURL of the page, as in the HTML head, otherwise its HTML page */ -}}
    {{- $canonical := partial "function/canonical.html" $page -}}
    {{- if eq $canonical $page.Permalink -}}
        {{- $canonical = .Permalink -}}
    {{- end -}}
    {{- $meta = $meta | append (printf "Canonical URL: %s" $canonical) -}}
{{- end -}}
{{- if not $page.Date.IsZero -}}
    {{- $meta = $meta | append (printf "Published: %s" ($page.Date.Format "2006-01-02")) -}}
{{- end -}}
{{- if and (not $page.Lastmod.IsZero) (ne ($page.Lastmod.Format "2006-01-02") ($page.Date.Format "2006-01-02")) -}}
    {{- $meta = $meta | append (printf "Last modified: %s" ($page.Lastmod.Format "2006-01-02")) -}}
{{- end -}}
{{- with $meta -}}
    {{- $lines = $lines | append "" | append . -}}
{{- end -}}
{{- with partial "function/markdown-content.html" . -}}
    {{- $lines = $lines | append "" . -}}
{{- end -}}
{{- delimit $lines "\n" -}}
