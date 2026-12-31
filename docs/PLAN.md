# Plan

## Why this exists

Leonida is huge, and what you need to know about it is spread over dozens of tabs. This project puts the map, the 100% checklist, the trophies and a small wiki in one place that works on a phone beside the console.

## First version

In:
- Map with zoom, touch, filters, one search, "done" marks, next nearest item
- 100% checklist (35) and trophies (55)
- Four complete wiki pages linked to the map
- Lookbook: your own captures of hair, beards, make-up, nails, clothes and tattoos
- English, Brazilian Portuguese and Spanish
- Progress on the device, export and import, offline use

Out, for now: accounts, sync between devices, screenshots, routes, GTA Online, other games.

## Architecture

A static site. No server, no account, no tracking.

```
data/*.json      facts, one file per kind, each with sources
content/wiki/    pages in Markdown, one folder per language
tools/           collect, validate, build icons
src/             the app: TypeScript, Leaflet, no framework
dist/            plain files, served by any web server
```

## Data model

| Entity | Key fields |
| --- | --- |
| Place | `id`, `c` category, `n` name, `x`/`y` metres in game, `a` area, `e` edition, `k` confirmation 1 to 3 |
| Category | `id`, group, colour, icon, names in 3 languages, total in game and its source |
| Requirement | `required`, `total`, linked categories, `auto` when pins are one to one with the game's count |
| Trophy | name, tier, score, how-to in 3 languages, `story` flag for spoilers, linked categories |
| Wiki page | title, summary, linked categories and places, sources, date checked |
| Source | URL, licence, date, how it is used |

Confirmation: **1 listed** in one public dataset, **2 cross-checked** against another, **3 verified** in game by a contributor with evidence.

## Decisions

| Decision | Why |
| --- | --- |
| Leaflet, not MapLibre | About 5,000 pins fit a canvas. Leaflet is around a quarter of the size and has no WebGL to drain a phone kept on for hours |
| No UI framework | Few screens; the app stays small and easy to join |
| Open vectors with our own style | Players need the real coast and roads to find their way. No image of the game's map is used. See [BASEMAP.md](BASEMAP.md) |
| Nearby pins become one circle | 1,500 dots on a phone are noise. A number says how much is left there |
| Looks are the player's own captures, kept on the device | We know of no open set of images of every haircut, and copying one from a guide is not ours to do |
| MIT for code, CC BY 4.0 for data and writing | Easy to reuse, and it matches the licence of the places we import |
| Import a selection of an open dataset | Starting from zero would repeat public work. Credit is visible in the app |
| Auto count only when pins match the game's count | 596 card pins for 480 cards would show a false percentage. Those use a manual counter |
| Progress in localStorage | No account, no personal data. Export covers a change of phone |
| Dark theme only | It sits beside a TV at night |

## Roadmap

1. **0.1** (now): this version, local.
2. **0.2**: verify pins in game, starting with the 100% ones; tattoo parlours; bigger wiki.
3. **0.3**: open item lists for hair, beard, nails, makeup and clothes.
4. **0.4**: move progress between phone and desktop by QR code.
5. **1.0**: public domain, all 100% categories verified.

Later, if wanted: other games of the series.
