{{- /* A Markdown image, in its link if it has one, with the title, the caption and the attribution after it on the same line, so the image may sit in a list item or a table cell; the caption is in italics unless it has emphasis of its own */ -}}
{{- $src := cond .IsNamedParams (.Get "src") (.Get 0) -}}
{{- $text := partial "function/image-text.html" . -}}
{{- $caption := cond .IsNamedParams (.Get "caption") (.Get 2) | strings.TrimSpace -}}
{{- $url := dict "Path" $src "Page" .Page "Resource" true | partial "function/markdown-url.html" -}}
{{- $link := "" -}}
{{- $attribution := "" -}}
{{- if .IsNamedParams -}}
    {{- with dict "Path" (.Get "link") "Page" .Page | partial "function/link-url.html" -}}
        {{- $link = dict "Path" . "Page" $.Page | partial "function/markdown-url.html" -}}
    {{- end -}}
    {{- with $text.Attribution -}}
        {{- $attribution = $.Get "attr" | string | strings.TrimSpace -}}
    {{- end -}}
{{- end -}}
{{- /* Alt and title are plain text: no emphasis, code, HTML or character references. */ -}}
{{- $plain := "[*_~<`]|&#?\\w+;" -}}
{{- with $text.AttributionURL -}}
    {{- /* An attribution without text, such as a license badge, shows its URL. */ -}}
    {{- $attribution = $text.Attribution | plainify | htmlUnescape | strings.TrimSpace | default . | partial "function/markdown-text.html" | replaceRE $plain `\$0` -}}
    {{- $attribution = dict "Path" . "Page" $.Page | partial "function/markdown-url.html" | printf "[%s](%s)" $attribution -}}
{{- end -}}
{{- $image := printf "![%s](%s)" (partial "function/markdown-text.html" $text.Alt | replaceRE $plain `\$0`) $url -}}
{{- with $link }}{{ printf "[%s](%s)" $image . }}{{ else }}{{ $image }}{{ end -}}
{{- with $text.Title }} **{{ partial "function/markdown-text.html" . | replaceRE $plain `\$0` }}**{{ end -}}
{{- with $caption | replaceRE `\s+` " " }} {{ cond (strings.Contains . "*") . (printf "*%s*" .) }}{{ end -}}
{{- with $attribution | replaceRE `\s+` " " }} {{ . }}{{ end -}}
