{{- /* The Markdown version of a page: its title, description, URL and dates, the hero of a landing page, then its content. Relative links of the content resolve against the URL: the HTML page, otherwise the page itself. The canonical URL follows only when it is another one. */ -}}
{{- $page := .Page -}}
{{- $title := $page.Title | replaceRE `\s+` " " | strings.TrimSpace | default $page.Path -}}
{{- $lines := slice (printf "# %s" $title) -}}
{{- with $page.Description | replaceRE `\s+` " " | strings.TrimSpace -}}
    {{- $lines = $lines | append "" (printf "> %s" .) -}}
{{- end -}}
{{- $url := $page.Permalink -}}
{{- with $page.OutputFormats.Get "html" -}}
    {{- $url = .Permalink -}}
{{- end -}}
{{- $meta := slice (printf "URL: %s" $url) -}}
{{- $canonical := partial "function/canonical.html" $page -}}
{{- if and (ne $canonical $page.Permalink) (ne $canonical $url) -}}
    {{- $meta = $meta | append (printf "Canonical URL: %s" $canonical) -}}
{{- end -}}
{{- if not $page.Date.IsZero -}}
    {{- $meta = $meta | append (printf "Published: %s" ($page.Date.Format "2006-01-02")) -}}
{{- end -}}
{{- if and (not $page.Lastmod.IsZero) (ne ($page.Lastmod.Format "2006-01-02") ($page.Date.Format "2006-01-02")) -}}
    {{- $meta = $meta | append (printf "Last modified: %s" ($page.Lastmod.Format "2006-01-02")) -}}
{{- end -}}
{{- $lines = $lines | append "" | append $meta -}}
{{- if eq $page.Layout "landing" -}}
    {{- /* The hero; its title and description are above when they are those of the page. */ -}}
    {{- with partial "function/hero.html" $page -}}
        {{- range slice .TitleSource .DescriptionSource -}}
            {{- with . -}}
                {{- $lines = $lines | append "" . -}}
            {{- end -}}
        {{- end -}}
        {{- $buttons := slice -}}
        {{- range .Buttons -}}
            {{- $buttons = $buttons | append (partial "markdown/button.md" . | string) -}}
        {{- end -}}
        {{- with $buttons -}}
            {{- $lines = $lines | append "" (delimit . " ") -}}
        {{- end -}}
    {{- end -}}
{{- end -}}
{{- with partial "function/markdown-content.html" $page -}}
    {{- $lines = $lines | append "" . -}}
{{- end -}}
{{- delimit $lines "\n" -}}
