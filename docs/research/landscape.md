# What already exists

Checked on 2026-12-30. Pin counts are the ones each project claims.

## The short version

The field is **crowded**. Six weeks after launch there are dozens of maps, and several are free, open and good. "A free GTA VI map" is not a reason to exist. We looked for what is still poorly served.

## Interactive maps

| Project | Claims | Languages | Open source | Strong at | Gap |
| --- | --- | --- | --- | --- | --- |
| [Open GTA 6 Map](https://github.com/fbritoferreira/gta6) | about 11,000 places | 9, including pt-BR and es | Yes, CC BY 4.0, 56 stars | Data, offline, search, guides, accessibility | No trophy or outfit tracking found in its README; not a wiki |
| [map.gtadb.org](https://map.gtadb.org) ([repo](https://github.com/rolux/gtadb.org)) | about 5,000 landmarks | en | MIT code, CC BY 4.0 data, 30 stars | Real-world counterparts | Not a completion tool |
| [GTAVIMap](https://jeanropke.github.io/GTAVIMap/) | about 5,200 places | not checked | Data reuse allowed | Collectible positions | Not checked on a phone |
| [Leonida Map Tracker](https://github.com/dimouch-design/Leonida-Map-Tracker) | not checked | en, fr | MIT, 70 stars | Ticks items automatically | Needs a modified game |
| [LEONIDA // 616](https://github.com/uh616/gta6-interactive-map) | 6,076 | en, ru | MIT | Vehicle catalogue | No pt or es |
| [LeonidaTracker](https://github.com/sinnss/LeonidaTracker) | 4,000+ | 7 | GPL-3.0 | Trophies and 100% from the save file | Windows only |
| [GTA6Help](https://gta6help.com/map/) | 10,777 | not checked | Data on GitHub | Documented sources | Site is not open |
| [GTA6Maps.io](https://gta6maps.io/gta-6) | 798 | not checked | Part of the data | 100% checklist | Schematic coordinates |
| [Save Garage](https://savegarage.dev/map) | 5,797 | en, zh | GPL-3.0 | Save editor | Map is secondary |
| [MapGenie](https://mapgenie.io) | not checked | en | No | Known brand | Free tracking reported as limited to 100 pins |
| [Game8](https://game8.co/games/GTA-6/archives/638636), [ExploreGTA6](https://exploregta6.com/map), [Lostgamer](https://lostgamer.io/maps/grand-theft-auto-vi/collectibles) | 2,500 to 8,300 | not checked | No | Volume | Closed |

"Not checked" means we did not open the product; most of this table comes from repositories, READMEs and search results. Phone usability was **not** tested on competitors.

## Wikis and guides

| Site | Strong at | Limits |
| --- | --- | --- |
| [gta.wiki](https://gta.wiki) | Deepest reference, per-store clothing lists | Blocks AI crawlers and its API to bots; CC BY-NC-SA |
| [PowerPyx](https://www.powerpyx.com/guide/gta-6-grand-theft-auto-vi/) | Trophies and 100% | English only, long pages |
| [Game Checklists](https://game-checklists.com/gta6/achievements-checklist/) | Checklists | No map in the same view |
| [GameMapa](https://gamemapa.com/en/gta-6/tools/style/) | Styles: 259 looks, 884 clothing items, 464 tattoos | Bulk copying forbidden |

## Where this project can be useful

1. **One companion for the couch.** Map, 100% checklist, 55 trophies and wiki share one progress and one search, sized for a thumb while a controller is in the other hand.
2. **Style as a first-class goal.** Barbers, salons, clothes and style magazines for Jason and Lucia. We found no open item list, so we built one for the salons: [`data/styles.json`](../../data/styles.json).
3. **Honest data.** Each pin says where it comes from and how far it was checked. Totals that do not add up are shown, not hidden.
4. **Portuguese and Spanish from day one**, including the wiki, not only the buttons.

## Decision

The research raised an alternative: contribute to Open GTA 6 Map instead of building another map. On 2026-12-30 the project owner decided to **keep an independent project, focused on platinum, style and wiki**. Those are the parts we found less served.

Data fixes found here should still be offered to Open GTA 6 Map: we use their data, and they should benefit from ours.
