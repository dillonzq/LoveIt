{{- /* A Markdown link. The templates pass "Inner" along with the "Shortcode": Hugo only takes a shortcode with a closing tag if its own template has .Inner. */ -}}
{{- $shortcode := .Shortcode -}}
{{- $href := cond $shortcode.IsNamedParams ($shortcode.Get "href") ($shortcode.Get 0) -}}
{{- dict "Href" $href "Text" .Inner "Page" $shortcode.Page "Name" (printf "%s shortcode" $shortcode.Name) "Position" $shortcode.Position | partial "markdown/button.md" -}}
