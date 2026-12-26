{{- /* A Markdown link. The templates pass "Inner" along with the "Shortcode": Hugo only takes a shortcode with a closing tag if its own template has .Inner. */ -}}
{{- $shortcode := .Shortcode -}}
{{- $href := cond $shortcode.IsNamedParams ($shortcode.Get "href") ($shortcode.Get 0) | default "" | string | strings.TrimSpace -}}
{{- if not $href -}}
    {{- errorf "The %q shortcode needs a link: %s" $shortcode.Name $shortcode.Position -}}
{{- end -}}
{{- $text := .Inner | replaceRE `\s+` " " | strings.TrimSpace | default $href -}}
{{- $url := dict "Path" $href "Page" $shortcode.Page | partial "function/link-url.html" -}}
{{- $url = dict "Path" $url "Page" $shortcode.Page | partial "function/markdown-url.html" -}}
{{- /* The text is plain: no emphasis, code, HTML or character references */ -}}
{{- $text = partial "function/markdown-text.html" $text | replaceRE "[*_~<`]|&#?\\w+;" `\$0` -}}
[{{ $text }}]({{ $url }})
{{- /**/ -}}
