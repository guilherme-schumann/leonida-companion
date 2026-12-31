# Base map

The ground is drawn by the app from vectors: coast, water, parks, built-up areas, beaches, buildings, roads and railways. No image of the game's map is used.

## Where it comes from

`npm run basemap` downloads the vectors of [Open GTA 6 Map](https://github.com/fbritoferreira/gta6) by fbritoferreira, pinned to a commit, and writes `data/basemap.json`. They are published under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). We changed them: lines are simplified (2 to 8 metres), coordinates are rounded to 2 metres, and every colour and line style is ours.

`src/basemap.ts` paints them on canvas tiles. Detail appears as you zoom in.

## Known risk

The author of that dataset traced the outlines from Rockstar's printed map and in-game map. The licence covers the author's work; it cannot grant rights that belong to Rockstar or Take-Two. If a rights holder asks, we remove the layer first and talk after.

## Options considered

| Option | Looks | Risk |
| --- | --- | --- |
| Hexagons estimated from pins (first draft) | No coast or roads: useless for finding your way | Lowest |
| **Open vectors with our own style (in use)** | Real coast and roads, sharp at any zoom | Medium |
| Image tiles taken from the game | Closest to the game | Highest, and heavy on a phone |
