# Contributing

Thank you for helping. Most contributions need the game and a phone, not code.

## Ground rules

- **Facts only, with a source.** Say how you know: you saw it in the game, or a link.
- **Never guess.** An empty field is better than a wrong one.
- **Do not copy other maps or guides**: no lists, texts, images or coordinates taken from them, unless their licence allows it and you say so.
- **No game files, tiles or art**, and nothing obtained from a modified game or leak.
- **No story spoilers** in names or notes.

## Without code

Open an issue with one of the forms:

| Form | Use it to |
| --- | --- |
| Verify a place | Confirm, move or remove a pin |
| Add a place | Send something that is missing |
| Style menu | List what a barber, salon or store sells |
| Bug | Report something broken in the app |

A screenshot of the in-game map with your marker is the best evidence. Hide your player name if you prefer.

## Sending places by pull request

Add an entry to [`data/places/community.json`](data/places/community.json):

```json
{ "id": "salon-example-1", "c": "salon", "n": "Name as shown in the game", "x": -1234, "y": 567, "a": "Hamlet", "k": 3, "proof": "https://link-to-a-screenshot" }
```

| Field | Meaning |
| --- | --- |
| `id` | Letters, numbers and hyphens. **Reuse the id of an imported place to correct it** |
| `c` | Category id, from [`data/categories.json`](data/categories.json) |
| `n` | Name exactly as in the game |
| `x`, `y` | Metres in the game: x grows east, y grows north, 0,0 is the map centre |
| `a` | Town or district, optional |
| `e` | `"ultimate"` if it needs the Ultimate Edition |
| `k` | `1` listed, `2` cross-checked, `3` verified in the game |
| `proof` | Required link to the evidence |

Do not know the coordinates? Send the issue instead: a marked screenshot is enough and we place it.

Do not edit `openmap.json` by hand: `npm run import` rewrites it.

## Wiki pages

Pages live in `content/wiki/<slug>.<language>.md`, and their details in `content/wiki/index.json`. We prefer a few complete pages to many empty ones.

- Write in your own words, in short sentences.
- List every source in `data/sources.json`.
- A new page needs the three languages. If you do not speak one of them, say so in the pull request and someone will help.

## Translations

Interface texts are in `src/i18n.ts`, in the order English, Brazilian Portuguese, Spanish. Keep names as the game shows them.

## Code

```sh
npm install
npm run dev
npm test && npm run build && npm run e2e
```

- TypeScript, no UI framework. Think twice before adding a dependency.
- Test at phone width first. Touch targets are at least 44 px.
- Collectors must go through `tools/fetcher.mjs`, which obeys `robots.txt`. Do not work around a block.

By contributing you confirm that you have the right to share what you send. Code is accepted under the [MIT licence](LICENSE); data, wiki pages and illustrations under [CC BY 4.0](LICENSE-DATA.md).
