{{- /* text(annotation) as plain text, escaped like the label in icon.md */ -}}
{{- $text := cond .IsNamedParams (.Get "text") (.Get 0) | string | replaceRE `\s+` " " | strings.TrimSpace -}}
{{- $annotation := cond .IsNamedParams (.Get "annotation") (.Get 1) | string | replaceRE `\s+` " " | strings.TrimSpace -}}
{{- printf "%s(%s)" $text $annotation | partial "function/markdown-text.html" | replaceRE "[*_~<`]|&#?\\w+;" `\$0` | replaceRE `^(\d*)([#>+.)-])` `$1\$2` -}}
