{{- /* The coordinates as a link to OpenStreetMap; nothing without them, as the HTML map warns */ -}}
{{- $lng := cond .IsNamedParams (.Get "lng") (.Get 0) -}}
{{- $lat := cond .IsNamedParams (.Get "lat") (.Get 1) -}}
{{- $zoom := cond .IsNamedParams (.Get "zoom") (.Get 2) -}}
{{- /* Not "default", which replaces 0 too */ -}}
{{- if eq $zoom nil "" -}}
    {{- $zoom = 10 -}}
{{- end -}}
{{- if not (or (eq $lng nil "") (eq $lat nil "")) -}}
[{{ $lat }}, {{ $lng }}](https://www.openstreetmap.org/?mlat={{ $lat }}&mlon={{ $lng }}#map={{ $zoom }}/{{ $lat }}/{{ $lng }})
{{- end -}}
