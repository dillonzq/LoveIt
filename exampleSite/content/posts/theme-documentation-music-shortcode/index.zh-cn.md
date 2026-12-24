---
weight: 8
title: "主题文档 - music Shortcode"
date: 2020-03-03T12:29:59+08:00
lastmod: 2020-03-03T12:29:59+08:00
draft: false
author: "Dillon"
description: "music shortcode 提供了一个响应式音乐播放器, 可以播放本地音乐, 也可以播放网易云音乐, QQ 音乐等平台的歌曲."
images: []
resources:
- name: "featured-image"
  src: "featured-image.png"

tags: ["shortcodes"]
categories: ["documentation"]

hiddenFromHomePage: true
---

`music` shortcode 提供了一个响应式音乐播放器, 可以播放本地音乐, 也可以播放网易云音乐, QQ 音乐等平台的歌曲.

<!--more-->

{{< version 0.4.5 changed >}} 播放器由主题自己实现, 不再使用 APlayer 和 MetingJS.

有三种方式使用 `music` shortcode. 第一种播放本地音乐, 后两种通过 [Meting](https://github.com/metowolf/Meting) API 播放平台上的歌曲, 并显示封面和歌词.
无法播放的歌曲会自动跳过; 如果全都无法播放, 播放器会显示前往网易云音乐或 QQ 音乐的链接.

## 1 自定义音乐 URL {#custom-music-url}

{{< version 0.2.10 >}} 支持[本地资源引用](../theme-documentation-content#contents-organization)的完整用法.

`music` shortcode 有以下命名参数来使用自定义音乐 URL:

* **url** *[必需]*

    音乐的链接.

* **name** *[可选]*

    音乐的名称.

* **artist** *[可选]*

    音乐的创作者.

* **cover** *[可选]*

    音乐的封面链接.

* **lrc** *[可选]*

    {{< version 0.4.5 >}} 音乐的歌词链接, 即 UTF-8 编码的 LRC 文件. 如果它在其它网站上, 该网站必须允许跨域请求 (CORS).

一个使用自定义音乐 URL 的 `music` 示例:

```markdown
{{</* music url="/music/Wavelength.mp3" name=Wavelength artist=oldmanyoung cover="/images/Wavelength.jpg" */>}}
```

呈现的输出效果如下:

{{< music url="/music/Wavelength.mp3" name=Wavelength artist=oldmanyoung cover="/images/Wavelength.jpg" >}}

## 2 音乐平台 URL 的自动识别 {#automatic-identification}

`music` shortcode 有一个命名参数来使用音乐平台 URL 的自动识别:

* **auto** *[必需]* (**第一个**位置参数)

    用来自动识别的音乐平台 URL, 支持 `netease` 和 `tencent` 平台. 其它 URL 会显示为链接.

一个使用音乐平台 URL 的自动识别的 `music` 示例:

```markdown
{{</* music auto="https://music.163.com/#/playlist?id=60198" */>}}
或者
{{</* music "https://music.163.com/#/playlist?id=60198" */>}}
```

呈现的输出效果如下:

{{< music auto="https://music.163.com/#/playlist?id=60198" >}}

## 3 自定义音乐平台, 类型和 ID {#custom-server}

`music` shortcode 有以下命名参数来使用自定义音乐平台:

* **server** *[必需]* (**第一个**位置参数)

    [`netease`, `tencent`...]

    音乐平台. 可用的平台取决于 Meting API, 默认的 API 支持 `netease` 和 `tencent`.

* **type** *[必需]* (**第二个**位置参数)

    [`song`, `playlist`, `album`, `search`, `artist`]

    音乐类型.

* **id** *[必需]* (**第三个**位置参数)

    歌曲 ID, 或者播放列表 ID, 或者专辑 ID, 或者搜索关键词, 或者创作者 ID.

一个使用自定义音乐平台的 `music` 示例:

```markdown
{{</* music server="netease" type="song" id="1868553" */>}}
或者
{{</* music netease song 1868553 */>}}
```

呈现的输出效果如下:

{{< music netease song 1868553 >}}

## 4 其它参数 {#other-parameters}

`music` shortcode 还有一些其它命名参数. 它们只能以命名参数的方式使用 (不能使用位置参数), 以下参数适用于以上三种方式 (`api` 不适用于自定义音乐 URL):

* **api** *[可选]*

    {{< version 0.4.0 >}} Meting API 地址, 仅适用于音乐平台 URL 自动识别和自定义音乐平台, 默认值是[主题配置](../theme-documentation-basics#site-configuration)中的 `params.page.music.api`.

* **theme** *[可选]*

    {{< version 0.4.5 changed >}} 音乐播放器的主题色, 默认值是链接的颜色.

* **fixed** *[可选]*

    是否开启固定模式, 默认值是 `false`.
    播放器会固定在窗口角落, 起初只显示封面和展开按钮.

    ```markdown
    {{</* music fixed=true url="/music/Wavelength.mp3" name=Wavelength artist=oldmanyoung cover="/images/Wavelength.jpg" */>}}
    ```

* **mini** *[可选]*

    是否开启只显示封面的迷你模式, 默认值是 `false`.

    ```markdown
    {{</* music mini=true url="/music/Wavelength.mp3" name=Wavelength artist=oldmanyoung cover="/images/Wavelength.jpg" */>}}
    ```

    呈现的输出效果如下:

    {{< music mini=true url="/music/Wavelength.mp3" name=Wavelength artist=oldmanyoung cover="/images/Wavelength.jpg" >}}

* **autoplay** *[可选]*

    是否自动播放音乐, 默认值是 `false`.

* **loop** *[可选]*

    [`all`, `one`, `none`]

    {{< version 0.4.5 changed >}} 音乐的循环模式, 默认值是 `all`.

* **volume** *[可选]*

    第一次打开播放器时的默认音量, 会被保存在浏览器缓存中, 默认值是 `0.7`.

* **mutex** *[可选]*

    是否自动暂停其它播放器, 默认值是 `true`.

`music` shortcode 还有一些只适用于音乐平台 URL 自动识别和自定义音乐平台 (不适用于自定义音乐 URL) 的其它命名参数:

* **order** *[可选]*

    [`list`, `random`]

    音乐列表的播放顺序, 默认值是 `list`.

* **list-folded** *[可选]*

    初次打开的时候音乐列表是否折叠, 默认值是 `false`, 在固定模式下是 `true`.

* **list-max-height** *[可选]*

    音乐列表的最大高度, 默认值是 `250px`.
