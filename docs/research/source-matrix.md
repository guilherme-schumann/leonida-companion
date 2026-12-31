# Source matrix

Rules are enforced in code: [`tools/fetcher.mjs`](../../tools/fetcher.mjs) reads the whole `robots.txt`, obeys groups for AI crawlers too, waits between requests, caches, and stops on a refusal. A person reads the terms of a site too: `robots.txt` alone does not settle it.

## Collected automatically

| Source | Licence | What we take |
| --- | --- | --- |
| [Open GTA 6 Map](https://github.com/fbritoferreira/gta6) | CC BY 4.0, invites reuse | Id, name, category, position, area of selected categories. Coast, surface, roads, railways and route numbers, restyled (see [BASEMAP.md](../BASEMAP.md)). No descriptions, images or tiles |
| [GTA6Help data](https://github.com/clientswebynite-blip/gta6-leonida-data) | Mixed, per row | No row copied. Positions are compared, and its own rows (CC BY 4.0) tell which district each of our pins is in |

Both are files published on GitHub for reuse, pinned to a commit.

**Provenance risk.** Both datasets may share an origin, and part of GTAVIMap's positions come from game files. The licence covers what each author can license, not Rockstar's rights. So "cross-checked" means *two public datasets agree*, not *two people saw it*.

## Read for facts, never copied

| Source | Terms seen | Used for |
| --- | --- | --- |
| [The Click GG](https://www.theclick.gg/gta-6-standout-vehicles-locations/) and [Grand Theft Finder](https://grandtheftfinder.com/guides), vehicles | All rights reserved. Their robots.txt allows us | Facts only: names, collections, areas and how to get a vehicle, in our own words. No text, map or picture copied |
| PowerPyx | robots allows all; no terms page found | Trophy and 100% numbers |
| Game Checklists | robots allows these pages | Trophy names, tiers, scores |
| GTA6Maps dataset | CC BY 4.0 | Second opinion on totals |
| The Click GG | robots allows | Salon list and services |
| GameMapa | Quote with link; **no automated bulk download** | Totals, 55 haircuts our base list lacked, and links to photos taken in the game |
| [GTA 6 Guides](https://gta6guides.cc/clothing/) | robots invites assistants by name; no terms page found | List of looks: names, prices, salons, unlocks |
| Game World, GAMINGbible, gta6.house, HowToVideoGame | robots allows; no ban on reading found in their terms | Second opinion on looks |
| Wikipedia | CC BY-SA 4.0 | Setting, counties, inspirations |
| Rockstar support | Read once | Fan content policy |

## Not used

| Source | Why |
| --- | --- |
| gta.wiki | `robots.txt` disallows `api.php` for everyone and blocks ClaudeBot and Claude-SearchBot from the site. People are welcome to read it and contribute facts by hand |
| MapGenie | Terms forbid scraping and building datasets |
| gameta.gg, games.gg, maggta.com | Terms forbid automated access |
| [deya420/gta6-map](https://github.com/deya420/gta6-map) | No licence; its looks and photos come from sites that do not allow it |
| Game8, ExploreGTA6, MeowDB, sidqol, gtafits.com, Game Rant, KeenGamer, Dexerto | Block AI crawlers |
| Fandom, Push Square | Answered 403 |
| [vi-data](https://github.com/ragetools/vi-data) | Dump of game files, no licence |
| Any map's tiles, screenshots, icons | Game art or someone else's work |
