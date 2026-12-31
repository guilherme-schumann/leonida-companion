# Leonida Companion

*Working title.* An unofficial map, checklist and wiki for the state of Leonida, made to sit on your phone beside the console.

**Not affiliated with or endorsed by Rockstar Games or Take-Two Interactive.** Free, no ads, no account.

<p>
<img src="docs/images/phone-map.webp" width="240" alt="Map of Leonida on a phone, with coloured pins over a land drawn in hexagons">
<img src="docs/images/phone-goals.webp" width="240" alt="100% list with progress for each goal">
</p>
<img src="docs/images/desktop-card.webp" width="720" alt="Desktop view: filters on the left, map with a barber shop selected on the right">

## Why this exists

It started with being torn between two things: building with AI and playing the game. And with a gap: no single place to look things up, a wiki for everything about it. So the goal is to understand Leonida down to its small details, and to reach 100% and the platinum along the way.

There are already good maps out there, and [we list them](docs/research/landscape.md). This is its own project, with three priorities:

1. **Platinum.** The 55 trophies and the 35 goals of the 100% list, with progress.
2. **Style.** Clothes, hair, beard, nails and makeup for Jason and Lucia. The game does not count them towards the 100%; we do it because it is fun.
3. **Wiki.** Leonida explained, with every page linked to the map.

Everything else on the map is a supporting layer. It also aims to be:

- **One place**, with one search and one progress.
- **Made for a thumb.** Big "done" button, next nearest item, option to keep the screen on, works offline.
- **Honest data.** Every pin says how far it was checked. Progress uses the game's own totals, and extra pins are explained, not hidden.
- **English, Portuguese and Spanish**, including the wiki.

## What is in it today

| | |
| --- | --- |
| Places | 5,344 in 59 categories |
| 100% goals | 35 |
| Trophies | 55, story ones hidden until you ask |
| Wiki | 4 complete pages, each in 3 languages |
| Verified in the game | **0 pins so far.** [You can change that](CONTRIBUTING.md) |

The land on the map is an **estimate drawn from the pins**, not the real coast. [Here is why](docs/BASEMAP.md).

## Run it

Needs Node 22 or later.

```sh
npm install
npm run dev      # http://localhost:5173
```

| Command | Does |
| --- | --- |
| `npm run build` | Checks the data and types, then writes `dist/` |
| `npm test` | Unit tests |
| `npm run e2e` | Tests the built app on phone and desktop sizes. Needs Chrome or Edge |
| `npm run validate` | Checks only the data |
| `npm run import` | Rebuilds the imported places from the pinned dataset |

To open it on your phone, run `npm run build`, then `npx vite preview --host`, and visit the address it prints from the same Wi-Fi. Offline use and "keep the screen on" need HTTPS or localhost.

## Contribute

You do not need to code. The most useful things right now:

1. **Verify a pin** in the game.
2. **Write down a salon or store menu**: name and price of each haircut, beard, makeup, nail or clothing item.
3. **Fix a translation.**

Start with [CONTRIBUTING.md](CONTRIBUTING.md).

## Documentation

- [Plan and decisions](docs/PLAN.md)
- [Research](docs/research/README.md): facts, existing maps, source rules, coverage
- [Base map options](docs/BASEMAP.md)
- [Deploy](docs/DEPLOY.md)
- [Devlog](docs/devlog/)

## Credits and licence

- Places: adapted from [Open GTA 6 Map](https://github.com/fbritoferreira/gta6) by fbritoferreira and contributors, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). We selected categories, converted coordinates and added confirmation levels.
- Icons: [Lucide](https://lucide.dev), ISC. Fonts: Anybody and Figtree, OFL. Map engine: [Leaflet](https://leafletjs.com), BSD-2-Clause.
- All sources, with dates: [`data/sources.json`](data/sources.json).

**The licence for our own code and data has not been chosen yet.** Until there is a LICENSE file, no reuse rights are granted for them.

Grand Theft Auto, its characters, places and names belong to Rockstar Games and Take-Two Interactive. No game art, logo, screenshot, font or file is used here.
