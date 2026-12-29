---
weight: 409
title: "music"
description: "嵌入响应式音乐播放器，播放本地音频或通过 Meting API 播放音乐平台歌曲。"
---

`music` shortcode 嵌入响应式音乐播放器，支持本地音频文件以及网易云音乐、QQ 音乐等平台歌曲。

{{< version 0.4.5 changed >}} 播放器由主题内置实现，不再使用 APlayer 和 MetingJS。

支持三种用法：自定义本地音频 URL、自动识别平台 URL、手动指定平台/类型/ID。后两种通过 [Meting](https://github.com/metowolf/Meting) API 获取歌曲、封面与歌词。无法播放的歌曲会自动跳过；若全部无法播放，则显示前往网易云音乐或 QQ 音乐的链接。

## 自定义音乐 URL {#custom-music-url}

{{< version 0.2.10 >}} 完整支持[本地资源引用](/docs/content/organization/)。

自定义音频支持以下命名参数：

* **url** *[必需]*

    音频文件链接。

* **name** *[可选]*

    歌曲名称。

* **artist** *[可选]*

    歌手或创作者。

* **cover** *[可选]*

    封面图片链接。

* **lrc** *[可选]*

    {{< version 0.4.5 >}} UTF-8 编码的 LRC 歌词文件链接。跨域引用时，目标服务器需允许 CORS。

一个使用自定义音乐 URL 的 `music` 示例：

```markdown
{{</* music url="/music/Wavelength.mp3" name=Wavelength artist=oldmanyoung cover="/images/Wavelength.jpg" */>}}
```

呈现的输出效果如下：

{{< music url="/music/Wavelength.mp3" name=Wavelength artist=oldmanyoung cover="/images/Wavelength.jpg" >}}

## 音乐平台 URL 的自动识别 {#automatic-identification}

自动识别平台 URL 接受以下参数：

* **auto** *[必需]*（**第一个**位置参数）

    音乐平台链接，支持 `netease` 和 `tencent`；其他 URL 会显示为普通链接。

一个使用音乐平台 URL 的自动识别的 `music` 示例：

```markdown
{{</* music auto="https://music.163.com/#/playlist?id=60198" */>}}
或者
{{</* music "https://music.163.com/#/playlist?id=60198" */>}}
```

呈现的输出效果如下：

{{< music auto="https://music.163.com/#/playlist?id=60198" >}}

## 自定义音乐平台、类型和 ID {#custom-server}

自定义平台查询支持以下命名参数：

* **server** *[必需]*（**第一个**位置参数）

    [`netease`, `tencent`...]

    音乐平台。支持的平台取决于 Meting API，默认支持 `netease` 和 `tencent`。

* **type** *[必需]*（**第二个**位置参数）

    [`song`, `playlist`, `album`, `search`, `artist`]

    资源类型。

* **id** *[必需]*（**第三个**位置参数）

    歌曲 ID、播放列表 ID、专辑 ID、搜索关键词或创作者 ID。

一个使用自定义音乐平台的 `music` 示例：

```markdown
{{</* music server="netease" type="song" id="1868553" */>}}
或者
{{</* music netease song 1868553 */>}}
```

呈现的输出效果如下：

{{< music netease song 1868553 >}}

## 其他参数 {#other-parameters}

以下参数仅支持以命名参数方式传入（不支持位置参数），均适用于上述三种用法（`api` 不适用于自定义音乐 URL）：

* **api** *[可选]*

    {{< version 0.4.0 >}} Meting API 地址，仅适用于平台模式，默认为[网站配置](/docs/configuration/reference/)中的 `params.page.music.api`。

* **theme** *[可选]*

    {{< version 0.4.5 changed >}} 播放器主题色，默认使用链接颜色。

* **fixed** *[可选]*

    是否启用固定模式，默认为 `false`。启用后固定在窗口角落，初始仅显示封面和展开按钮。

    ```markdown
    {{</* music fixed=true url="/music/Wavelength.mp3" name=Wavelength artist=oldmanyoung cover="/images/Wavelength.jpg" */>}}
    ```

* **mini** *[可选]*

    是否启用仅显示封面的迷你模式，默认为 `false`。

    ```markdown
    {{</* music mini=true url="/music/Wavelength.mp3" name=Wavelength artist=oldmanyoung cover="/images/Wavelength.jpg" */>}}
    ```

    呈现的输出效果如下：

    {{< music mini=true url="/music/Wavelength.mp3" name=Wavelength artist=oldmanyoung cover="/images/Wavelength.jpg" >}}

* **autoplay** *[可选]*

    是否自动播放，默认为 `false`。

* **loop** *[可选]*

    [`all`, `one`, `none`]

    {{< version 0.4.5 changed >}} 循环模式，默认为 `all`。

* **volume** *[可选]*

    首次打开时的默认音量（浏览器会记住调整结果），默认为 `0.7`。

* **mutex** *[可选]*

    播放时是否自动暂停页面上的其他播放器，默认为 `true`。

以下命名参数仅适用于平台模式（自动识别 URL 和自定义平台），不适用于自定义音乐 URL：

* **order** *[可选]*

    [`list`, `random`]

    播放列表顺序，默认为 `list`。

* **list-folded** *[可选]*

    初始是否折叠播放列表。默认为 `false`，固定模式下默认为 `true`。

* **list-max-height** *[可选]*

    播放列表最大高度，默认为 `250px`。
