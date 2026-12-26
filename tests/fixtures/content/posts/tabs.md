---
title: 'Tabs'
date: 2024-12-27
hiddenFromHomePage: true
---

<div class="tabs"><button class="tab">Tabs of the site</button></div>

{{< tabs group="os" label="System" >}}
{{< tab "Linux" >}}
One line
{{< /tab >}}
{{< tab title="macOS" >}}
## Several

lines

of

text
{{< /tab >}}
{{< /tabs >}}

{{< tabs group="os" >}}
{{< tab "Windows" >}}
Windows text
{{< /tab >}}
{{< tab "macOS" >}}
```bash
echo mac
```
{{< /tab >}}
{{< tab title="Linux" open=true >}}
Linux text
{{< /tab >}}
{{< /tabs >}}

{{< tabs >}}
{{< tab "Text" >}}
Plain text
{{< /tab >}}
{{< tab "Chart" >}}
{{< echarts >}}
{ "series": [{ "type": "bar", "data": [1, 2, 3] }], "xAxis": { "type": "category", "data": ["a", "b", "c"] }, "yAxis": { "type": "value" } }
{{< /echarts >}}

## Inside a tab
{{< /tab >}}
{{< /tabs >}}
