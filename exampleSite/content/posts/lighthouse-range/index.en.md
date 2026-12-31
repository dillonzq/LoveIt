---
title: "How Far Does a Lighthouse Shine?"
date: 2026-12-30T09:00:00+08:00
lastmod: 2026-12-30T09:00:00+08:00
draft: false
author: "Dillon"
description: "From the beach, the horizon is only 5 km away, yet ships can see a lighthouse from tens of kilometers out. We work out why for Cape Byron in Australia, from the curve of the Earth to the air and the lamp."
images: []
resources:
- name: "featured-image"
  src: "featured-image.png"

tags: ["Lighthouse", "Geography"]
categories: ["Science"]

lightbox: true
math:
  enable: true
---

The ocean looks endless from the water's edge. With your eyes about 2 m above the sea, though, the horizon is only 5 km away, and past it the water curves down out of sight.

A sailor on deck at night can still catch a lighthouse's first flash from tens of kilometers out. When you can't see a light at sea, either the curve of the Earth is in the way or the air between you has dimmed it too much. This post works through both for one lighthouse, at Cape Byron in New South Wales, Australia.

<!--more-->

## How Far Away Is the Horizon? {#horizon}

Start with where that 5 km comes from. When you look at the horizon, your line of sight just skims the sea there. A line from that grazing point to the Earth's center has length $R$, meeting your line of sight at a right angle.

Treat the Earth as a sphere of radius $R \approx 6371\text{ km}$. With your eyes at height $h$ above the water, you sit $R + h$ from the center, at distance $d$ from the horizon. That right triangle gives $(R + h)^2 = R^2 + d^2$. Expand it and cancel $R^2$ to get $d^2 = 2Rh + h^2$, or $d = \sqrt{2Rh + h^2}$. Since $h$ is measured in meters while $R$ runs into thousands of kilometers, $h^2$ is tiny beside $2Rh$, leaving $d \approx \sqrt{2Rh}$.

Put $d$ in kilometers and $h$ in meters, and it becomes a rule you can remember:

$$ d \approx 3.57\sqrt{h} $$

Plug in $h = 2\text{ m}$ at the shore, and $d$ is 5.0 km.

## How Far a Lighthouse Can Be Seen {#two-horizons}

If a 2 m eye runs out of sea at 5 km, how does a ship spot a light dozens of kilometers away? Because the lamp is high above the water too, with a horizon of its own.

As the ship closes in, the first gleam appears when the two horizons touch: a ray falling from height $H$ grazes the sea, then rises to an eye at height $h$. Put the two segments end to end, and the geometric range is just their sum:

$$ D \approx 3.57(\sqrt{H} + \sqrt{h}) $$

Both heights count. A higher lamp has a farther horizon, and a sailor who climbs to a higher deck sees the light sooner.

## Example: Cape Byron Lighthouse {#cape-byron}

Cape Byron is the easternmost point of the Australian mainland, in New South Wales (28.64° S, 153.64° E). First lit in 1901, its lighthouse flashes white every 15 seconds and carries a listed range of 27 nautical miles, or 50 km.[^cape-byron]

![Cape Byron Lighthouse against a deep blue sky, its white cylindrical tower rising from a crenellated white square base with blue trim while visitors look out along a coastal railing](tower.jpg "Cape Byron Lighthouse, its white cylindrical tower rising above the blue-trimmed base. Photo by Bernard Spragg, CC0")

The tower is almost stubby, only about 22 m to the top of the lantern. But it stands on a headland, which puts the light 118 m above sea level.

Ignore the air for a moment and run that height for a 2 m eye. The lantern's horizon reaches 38.8 km, and your 5 km at the shore brings the total to about 44 km. Put that same 22 m tower at the waterline and its share drops to 16.7 km, about 22 km altogether. The headland doubles the distance.

{{< map lng=153.63639 lat=-28.63861 zoom=9 scale=true >}}

Eddystone Lighthouse, off Plymouth, England, is 49 m tall, more than twice the height of Cape Byron's tower. It stands on a rock in the sea, though, so its lamp is just 41 m above the water. The same 2 m eye can see it from roughly 28 km without refraction, well short of Cape Byron.[^eddystone]

## The Effect of Height {#height}

What if the light were twice as high? Because of the square root, doubling a light's height multiplies its own reach by only $\sqrt{2} \approx 1.41$.

Lift Cape Byron's light from 118 m to 236 m, and its horizon stretches from 38.8 km to 54.8 km. Add 5 km for a 2 m eye and you reach about 60 km, just 1.37 times the original distance. To double the light's own share, you need four times the height.

The chart shows the distance for a 2 m eye and lights from 0 to 160 m high, with and without refraction. Cape Byron is marked at 118 m. The first few tens of meters matter most: adding 20 m to a low tower gains far more than adding 20 m on top of a tall cliff.

{{< echarts >}}
{
  "tooltip": {
    "trigger": "axis"
  },
  "legend": {
    "top": 0
  },
  "grid": {
    "left": 12,
    "right": 20,
    "top": 56,
    "bottom": 38,
    "containLabel": true
  },
  "xAxis": {
    "type": "value",
    "name": "Light height (m)",
    "nameLocation": "middle",
    "nameGap": 26,
    "min": 0,
    "max": 160,
    "interval": 40
  },
  "yAxis": {
    "type": "value",
    "name": "Distance (km)",
    "nameGap": 12,
    "nameTextStyle": {
      "align": "left"
    },
    "min": 0,
    "max": 60,
    "interval": 10
  },
  "series": [
    {
      "name": "Without refraction",
      "type": "line",
      "smooth": true,
      "showSymbol": false,
      "data": [[0,5.0],[0.5,7.6],[1,8.6],[2,10.1],[3,11.2],[4,12.2],[6,13.8],[8,15.1],[10,16.3],[15,18.9],[20,21.0],[30,24.6],[40,27.6],[50,30.3],[60,32.7],[70,34.9],[80,37.0],[90,38.9],[100,40.7],[110,42.5],[118,43.8],[130,45.8],[140,47.3],[150,48.8],[160,50.2]],
      "markLine": {
        "silent": true,
        "symbol": ["none", "none"],
        "lineStyle": {
          "type": "dashed"
        },
        "label": {
          "formatter": "Cape Byron, 118 m",
          "position": "insideEndTop",
          "rotate": 0,
          "align": "right",
          "verticalAlign": "top",
          "distance": [6, -10]
        },
        "data": [
          {
            "xAxis": 118
          }
        ]
      }
    },
    {
      "name": "With refraction",
      "type": "line",
      "smooth": true,
      "showSymbol": false,
      "data": [[0,5.5],[0.5,8.2],[1,9.3],[2,10.9],[3,12.1],[4,13.2],[6,14.9],[8,16.4],[10,17.7],[15,20.4],[20,22.7],[30,26.6],[40,29.9],[50,32.8],[60,35.4],[70,37.8],[80,40.0],[90,42.1],[100,44.1],[110,45.9],[118,47.4],[130,49.5],[140,51.1],[150,52.7],[160,54.3]]
    }
  ]
}
{{< /echarts >}}

## Refraction and Listed Range {#air}

By geometry, Cape Byron's light can be seen from 44 km, but its listed range is 27 nautical miles, or 50 km. The air accounts for part of the difference.

Air near the sea is usually denser than air higher up, so light bends slightly downward and follows the Earth's curve a little longer. Under typical conditions, the factor rises from 3.57 to 3.86, stretching distances by roughly 8%. For Cape Byron and a 2 m eye, the two halves grow to 41.9 km and 5.5 km, about 47 km in total. The bend changes with the weather, so the horizon shifts slightly from day to day.

That is still short of 50 km. The rest comes down to what "range" means, and light lists distinguish three kinds:[^glossary]

| Range | What limits it | Definition |
| --- | --- | --- |
| Geographic range | Curvature, refraction, light height, eye height | Maximum distance at which the sea does not block the line of sight |
| Luminous range | Brightness and current visibility | How far the light stays bright enough to be seen in the weather of the moment |
| Nominal range | Brightness (at 10-nautical-mile visibility) | Luminous range when meteorological visibility is 10 nautical miles; printed in US light lists after 1972 |

Cape Byron's 27 nautical miles (50 km) is its nominal range, a measure of lamp brightness. The lamp is bright enough to be seen from 50 km, but for an eye 2 m above the water the sea gets in the way at 47 km under typical refraction. To see it from the full 50 km, you need to be about 4.4 m up, say on the deck of a larger boat.

In fog it is the other way around. The light fades long before the horizon matters, so brightness and visibility set the range and a tall headland doesn't help. On a clear night you may see a strong light before the lantern itself is above the horizon, as a faint glow in the air that mariners call the loom.[^glossary]

[^cape-byron]: Cape Byron Lighthouse details from [Lighthouses of Australia: Cape Byron Lighthouse](https://lighthouses.org.au/nsw/cape-byron-lighthouse/).
[^eddystone]: Eddystone Lighthouse details from [Trinity House: Eddystone Lighthouse](https://www.trinityhouse.co.uk/lighthouses-and-lightvessels/eddystone-lighthouse).
[^glossary]: Definitions of geographic range, luminous range, nominal range, and loom from [U.S. Lighthouse Society: Light Lists Glossary](https://uslhs.org/gr/light_lists/glossary.php).
