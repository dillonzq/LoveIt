---
title: 'Code rendering details'
date: 2024-12-26
hiddenFromHomePage: true
---

```Python {#py-block .custom-code hl_lines=[1]}
message = "a very long line that definitely overflows the container width so that pre scrolls horizontally and the highlight bar extends all the way across"
print(message)
```

```js
const value = 42;
```

```diff
-removed line
+added line
```

```markdown
Text *italic* and **bold** end
```

```
plain untokenized block
```

```bash {hl_inline=true}
echo "inline fence"
  echo "indented second line"
```

Inline {{< highlight js "hl_inline=true" >}}const x = 1;{{< /highlight >}} snippet.

{{< typeit code=js >}}
const typed = "hello";
{{< /typeit >}}
