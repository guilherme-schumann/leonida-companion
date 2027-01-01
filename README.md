<div align="center">

<img src="public/art/coast.svg" alt="Neon sunset behind a city skyline with palm trees" width="100%">

# Leonida Companion

**An unofficial map, 100% checklist, trophy tracker and wiki for the state of Leonida in GTA VI.**<br>
Made to sit on your phone beside the console.

[![CI](https://github.com/guilherme-schumann/leonida-companion/actions/workflows/ci.yml/badge.svg)](https://github.com/guilherme-schumann/leonida-companion/actions/workflows/ci.yml)
[![Code: MIT](https://img.shields.io/badge/code-MIT-ff2e93)](LICENSE)
[![Data: CC BY 4.0](https://img.shields.io/badge/data-CC%20BY%204.0-22dff2)](LICENSE-DATA.md)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-ff9a4d)](CONTRIBUTING.md)

[Features](#features) · [Run it](#run-it) · [Contribute](#contribute) · [Roadmap](#roadmap) · [Credits](#credits)

</div>

> [!NOTE]
> Fan project. **Not affiliated with or endorsed by Rockstar Games or Take-Two Interactive.** Free, no ads, no account, no tracking.

<img src="docs/images/desktop-card.webp" alt="Desktop view: filters on the left and a dark map with neon coast and highways, with a barber shop selected">

<p align="center">
<img src="docs/images/phone-map.webp" width="24%" alt="Map of Leonida on a phone, with numbered circles for groups of places">
<img src="docs/images/phone-goals.webp" width="24%" alt="100% checklist with progress for each goal">
<img src="docs/images/phone-style.webp" width="24%" alt="Lookbook for hair, make-up, nails, clothes and tattoos">
<img src="docs/images/phone-wiki.webp" width="24%" alt="Wiki page about banks and vaults">
</p>

**[See the site](https://guilherme-schumann.github.io/leonida-companion/)** · **[Open the map](https://guilherme-schumann.github.io/leonida-companion/app/)**

## Why this exists

I kept being torn between two things: building with AI and playing GTA VI. And there was no single place to look everything up. So this is both: a project to understand Leonida down to its small details, and to reach 100% and the platinum along the way.

There are already good maps out there, and [we list them](docs/research/landscape.md). This one focuses on **platinum, style and wiki**.

## Features

- **Map**: 5,415 places in 63 categories, over the real coast and roads. Groups show how many are left.
- **100% checklist**: the 35 requirements. The ones that match the map one to one count themselves.
- **Trophies**: all 55. Story ones stay hidden until you ask.
- **Style**: 3,580 looks for Jason and Lucia with price, shop and how to unlock them: hair, colours, beards, make-up, nails, 737 tattoos and 1,701 clothes, shoes, piercings and accessories in 3,759 colours, plus 689 that no store sells one by one: found, earned or taken from people in the street. Filter by salon, tick what you have done, watch the salon menu in the game without leaving the app, save the exact scene of each look and keep your own captures on your device.
- **Easter eggs**: 13 tutorials with steps to tick, their places on the map and a video of the game, all inside the app. Endings stay closed until you ask.
- **Vehicles**: 29 step-by-step guides on how to get the special ones (jobs, garage codes, hidden cars, tank, jet, helicopter), with frames and videos of the game inside the app, plus all 281 Standouts to tick in their 25 collections, each with its picture from the game, 270 of them pinned on the map.
- **Chapter by chapter**: the 91 story missions in their 5 chapters, each with prints of the game, what to do and a tick. Plus more than 50 things to do or pick up on the way, what each chapter takes with it, and a list of what is still missing before its point of no return. Chapters you have not reached stay closed, in the search too.
- **Wiki**: 39 districts and towns, each with its own progress, shops, landmarks and the clothes people wear there, all 255 animals to tick (they feed the 100%), each with its picture from the game, plus 3 rare ones that the log does not count, 307 places next to their real-life counterparts, 225 shops with what they sell, the main characters without spoilers, plus 4 complete pages.
- **One search** for all of it, and one progress you can export.
- **Works offline** after the first visit, and can keep the screen on.
- **English, Portuguese and Spanish**, including the wiki.

### Honest data

Every pin says how far it was checked. **None has been verified in the game by this project yet**: 2,965 match a second public dataset, and the rest come from one. When the pins do not add up to the game's total, the app shows both numbers. See the [coverage matrix](docs/research/coverage-matrix.md).

## Run it

Needs [Node](https://nodejs.org) 22 or later.

```sh
git clone https://github.com/guilherme-schumann/leonida-companion.git
cd leonida-companion
npm install
npm run dev      # http://localhost:5173
```

<details>
<summary>All commands</summary>

| Command | Does |
| --- | --- |
| `npm run build` | Checks the data and types, then writes `dist/` |
| `npm test` | Unit tests |
| `npm run e2e` | Tests the built app on phone and desktop sizes. Needs Chrome or Edge |
| `npm run build:site` | Builds the presentation site with the app at `/app/` into `dist-site/` |
| `npm run preview:site` | Opens the built site |
| `npm run e2e:site` | Tests the site on three sizes |
| `npm run validate` | Checks only the data |
| `npm run import` | Rebuilds the imported places from the pinned dataset |
| `npm run basemap` | Rebuilds coast, roads and surface from the pinned dataset |
| `npm run art` | Redraws the illustrations and the app icon |
| `npm run photos` | Adds your own captures as photos of the looks |
| `npm run shots` | Retakes the pictures of this README and the site |

</details>

To open it on your phone, run `npm run build`, then `npx vite preview --host`, and visit the address it prints from the same Wi-Fi. Offline use and "keep the screen on" need HTTPS or localhost.

**Built with** TypeScript, [Leaflet](https://leafletjs.com) and [Vite](https://vite.dev). No UI framework and no server: the result is a folder of static files.

## Contribute

You do not need to code. The most useful things right now:

1. **Verify a pin** in the game.
2. **Write down a salon or store menu**: name and price of each haircut, beard, make-up, nail or clothing item. Our [list of looks](data/styles.json) comes from guides: the game menu settles it. 72 of the found clothes still have no confirmed origin: that helps too.
3. **Write or fix a wiki page**: radio stations, brands, or anything we got wrong about a district, an animal or a shop.
4. **Fix a translation.**

[Open an issue](https://github.com/guilherme-schumann/leonida-companion/issues/new/choose) or start with [CONTRIBUTING.md](CONTRIBUTING.md). If this helps your run, a star helps other players find it.

## Roadmap

- [x] **0.1** Map, checklist, trophies, wiki and lookbook in three languages
- [ ] **0.2 Platinum**: verify the pins of the 100% goals and trophies in the game
- [ ] **0.3 Style**: ~~open lists for hair, beards, nails and make-up~~ done; ~~tattoos, piercings, grillz and clothes~~ done; ~~found and earned clothes~~ done; prices checked in the game next
- [x] **Easter eggs**: 13 step-by-step tutorials, linked to the map. More to come
- [x] **Vehicles**: 281 Standouts by collection and 29 guides, linked to the map
- [x] **Chapters**: what to finish before each point of no return, with prints of every mission
- [x] **0.4 Wiki**: districts, wildlife, characters, shops and their real-world references
- [x] **0.5** Move progress between phone and desktop by QR code
- [ ] **1.0** Public website, all 100% categories verified

Details in the [plan](docs/PLAN.md). Progress is told in the [devlog](docs/devlog/).

## Documentation

[Plan and decisions](docs/PLAN.md) · [Research](docs/research/README.md) · [Base map](docs/BASEMAP.md) · [Deploy](docs/DEPLOY.md) · [Rules for fan projects](docs/research/legal.md)

## Credits

This project stands on work that others chose to share.

**Data in the app**

- **[Open GTA 6 Map](https://github.com/fbritoferreira/gta6)** by fbritoferreira and contributors, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/): places, coast, roads, surface and railways. We selected categories, converted coordinates, simplified and restyled the lines, and added confirmation levels.

**Names, prices and salons of the looks.** Facts only: their pictures are not copied.

- [GTA 6 Guides](https://gta6guides.cc/clothing/): the base list
- [HowToVideoGame](https://howtovideogame.com/gta-6-lucia-makeup/) and [GameMapa](https://gamemapa.com/en/gta-6/tools/style/): photos taken in the game, and Jason's shaved designs
- [Dragonsubmann](https://www.youtube.com/@Dragonsubmann) on YouTube: tours of the clothing stores, one by one, for Jason and for Lucia
- [LoveDOEKOE](https://www.youtube.com/@LoveDOEKOE), [EPICTREASURE](https://www.youtube.com/@EPICTREASURE) and Gaming Guides on YouTube: more store tours, the piercing menu, the rare clothes and how to take a hat from somebody
- [AllThings.How](https://allthings.how/gta-6-tattoo-list-prices/): names and prices of Jason's tattoos, to confirm ours
- [TJRH](https://www.youtube.com/watch?v=-7LEnUihniM) and [ItsLauraBear](https://www.youtube.com/watch?v=3NHv3ohDn6w) on YouTube: every tattoo parlor on video, for Jason and for Lucia
- [SpookyFairy](https://www.youtube.com/watch?v=Afojpp3WoTU) and [vanijelli](https://www.youtube.com/watch?v=d237Ogs3ovw) on YouTube: the salon menus on video, in YouTube's own player and only after a tap
- [Game World](https://shopgameworld.com/guides/gta-6-all-lucia-jason-hairstyles-salon-barbershop-locations/), [GAMINGbible](https://www.gamingbible.com/news/gta-6-hairstyle-beauty-options-guide-098503-20261125) and [gta6.house](https://gta6.house/guides/gta-6-lucia-makeup-nails-salons): second opinions

**Vehicles.** Names, collections, areas and steps rewritten in our own words from [The Click GG](https://www.theclick.gg/gta-6-standout-vehicles-locations/) and [Grand Theft Finder](https://grandtheftfinder.com/guides). The pictures are frames of the videos linked in each guide, loaded from YouTube and not stored here. The picture of each Standout comes from [this video](https://www.youtube.com/watch?v=fXEx7k7U2Qk), played inside the app at the seconds that show it. The authors are named in the app.

**Animals.** Names from [The Click GG](https://www.theclick.gg/gta-6-all-animal-locations/), totals checked with [PowerPyx](https://www.powerpyx.com/gta-6-all-animals/). The pictures come from [the full guide by Horizon Gaming](https://www.youtube.com/watch?v=UjBCRRHeEow), played inside the app at the seconds that show each animal, and are not stored here. Rare ones: [Gamerpillar Plus](https://www.youtube.com/watch?v=4UQCbPOvIR8) and [Kyzen](https://www.youtube.com/watch?v=At6cmrmqyI8), with facts about Tootsie from [Gfinity](https://www.gfinityesports.com/article/gta-6-how-to-find-the-talking-cow-tootsie-save-her).

**Chapters.** Missions, missable things and points of no return rewritten in our own words, in three languages, from [Overgear](https://overgear.com/guides/gta-6/mission-list/), [PC Gamer](https://www.pcgamer.com/games/grand-theft-auto/gta-6-mission-list/), [GTABase](https://www.gtabase.com/gta-6/missions/), [Beebom](https://beebom.com/gta-6-missions-list-walkthrough/), [Stealthy Gaming](https://stealthygaming.com/gta-6-missables/), [GamerTweak](https://gamertweak.com/points-of-no-return-gta-6-missables/) and [GameRiv](https://gameriv.com/gta-6-all-points-of-no-return/). The prints are frames of the videos of [GTA Series Videos](https://www.youtube.com/@GTASeriesVideos), loaded from YouTube and not stored here. Moments of the items: [Jay Dunna](https://www.youtube.com/@JasonDunna), [Codename: Gaming](https://www.youtube.com/@codenamegaming), [WoW Quests](https://www.youtube.com/@WoWQuest) and [ZaFrostPet](https://www.youtube.com/@ZaFrostPet). Pictures of the items, also loaded from YouTube: 100% Guides, allBash Gaming Videos, AZAP, Burmario, Cavaliers Gaming, ConCon, DogManX, Gameplay Arena, Games & Apps Tutorials, Gaming Times, GCROCK XTRA, GtaGam3r, Jacob Fox, JauntyM, KefeinTV, Kibbles Gaming, Lucia's Getaway Driver | GTA 6, Mature Minded Gamers, Mgough1200, PanyapiN Gaming ปัญญพินจ์ เกมมิ่ง, PixelRena, Postmode, PowerPyx, RAMBRO plays, Rehan Sajid Gaming, Rishav Goyal, RV PLAYS, the GTA6 Database, TheBadGamer, UntilTammaro, VeyronGTA, Xeon Hacker and xGarbett. Each page names its authors.

**Easter eggs.** Steps rewritten in our own words, in three languages, from [GTA 6 Guides](https://gta6guides.cc/guides/), [gta6.house](https://gta6.house/guides/gta-6-easter-eggs-hidden-references), [Leonida Hub](https://leonidahub.org/en/guides/easter-eggs), [The GTA 6 Map](https://thegta6map.com/easter-eggs), [Game World](https://shopgameworld.com/guides/gta6-easter-eggs/) and [The Click GG](https://www.theclick.gg/gta-6-scarface-easter-egg/). Videos, in YouTube's own player and only after a tap, by [Estinto](https://www.youtube.com/watch?v=pXq1O64MW0k), [LunarGaming](https://www.youtube.com/watch?v=dRZ3I-uP_AU), [RDKtutorials](https://www.youtube.com/watch?v=i68zczzk65U), [Walkwithmewalkthrough](https://www.youtube.com/watch?v=_rQhpVOivzo), [Postmode](https://www.youtube.com/watch?v=DHpqBx0ZBSc), [Leonida Knows](https://www.youtube.com/watch?v=FbWHUuvKJKo), [144Sonz](https://www.youtube.com/watch?v=cEVRg1hgfnI), [OutplayMode](https://www.youtube.com/watch?v=x31aTOVQBGI), [Gamerpillar](https://www.youtube.com/watch?v=AQuyUJgrrtU).

**Used to compare or check facts.** Nothing was copied from these.

- [GTA 6 Leonida Data](https://github.com/clientswebynite-blip/gta6-leonida-data) (GTA6Help), with [GTAVIMap](https://jeanropke.github.io/GTAVIMap/) by jeanropke: position checks, and the district of each pin from GTA6Help's own rows (CC BY 4.0)
- [PowerPyx](https://www.powerpyx.com/gta-6-100-completion-checklist/): 100% requirements and [trophies](https://www.powerpyx.com/gta-6-grand-theft-auto-vi-trophy-guide-roadmap/)
- [Game Checklists](https://game-checklists.com/gta6/achievements-checklist/): trophy names and tiers
- [GTA6Maps data](https://github.com/duanhesen/gta6-leonida-map-data): second source for the requirements
- [The Click GG](https://www.theclick.gg/gta-6-hair-salon-locations/): salons and their services
- [Wikipedia](https://en.wikipedia.org/wiki/Grand_Theft_Auto_VI): release, setting and real-world counterparts

**Software and design**: [Leaflet](https://leafletjs.com) (BSD-2-Clause), [Lucide](https://lucide.dev) icons (ISC), [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) (MIT), [Anybody](https://fontsource.org/fonts/anybody) and [Figtree](https://fontsource.org/fonts/figtree) fonts (OFL 1.1). The illustrations are original, drawn by [code in this repository](tools/make-art.mjs).

Access dates and terms for each source are in [`data/sources.json`](data/sources.json). Something missing or wrong? Please open an issue.

## Licence

Code under [MIT](LICENSE). Data, wiki and illustrations under [CC BY 4.0](LICENSE-DATA.md).

Grand Theft Auto, its characters, places and names belong to Rockstar Games and Take-Two Interactive. The photos in `public/official` and `site/images/official` are official GTA VI screenshots, © Rockstar Games. We use them without profit and without spoilers, under [its policy for fans](https://support.rockstargames.com/articles/7bNaeoMFTV0iUDGhStTXvz/policy-on-posting-copyrighted-rockstar-games-material). They are **not** covered by the licences of this repository, and Rockstar may ask for their removal at any time. There are no game files and no official logo here. If you hold rights over something here and want it removed, open an issue and we will take it down first and talk after.

---

Made by [Guilherme Schumann](https://github.com/guilherme-schumann), with the help of an AI coding assistant.
