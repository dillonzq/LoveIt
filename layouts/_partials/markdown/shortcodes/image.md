{{- /* A Markdown image, with the title and the caption after it on the same line, so the image may sit in a list item or a table cell; the caption is in italics unless it has emphasis of its own */ -}}
{{- $src := cond .IsNamedParams (.Get "src") (.Get 0) -}}
{{- $text := partial "function/image-text.html" . -}}
{{- $caption := cond .IsNamedParams (.Get "caption") (.Get 2) | strings.TrimSpace -}}
{{- $url := dict "Path" $src "Page" .Page "Resource" true | partial "function/markdown-url.html" -}}
{{- /* Alt and title are plain text: no emphasis, code, HTML or character references. */ -}}
{{- $plain := "[*_~<`]|&#?\\w+;" -}}
![{{ partial "function/markdown-text.html" $text.Alt | replaceRE $plain `\$0` }}]({{ $url }})
{{- with $text.Title }} **{{ partial "function/markdown-text.html" . | replaceRE $plain `\$0` }}**{{ end -}}
{{- with $caption | replaceRE `\s+` " " }} {{ cond (strings.Contains . "*") . (printf "*%s*" .) }}{{ end -}}
