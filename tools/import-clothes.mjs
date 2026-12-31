// Builds data/clothes.json: clothes, shoes, accessories, piercings and grillz on sale, one row per model with its colours. Facts only: no pictures and no copied text.
import { readFile, writeFile } from 'node:fs/promises';
import { get } from './fetcher.mjs';

const BASE = 'https://gta6guides.cc/clothing/';
const clean = (s = '') => s.replace(/<!-- -->/g, '').replace(/<[^>]+>/g, ' ').replace(/&#x27;|&#0?39;|&#8217;|’/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const key = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&|\band\b/g, ' ').replace(/[^a-z0-9]+/g, '');
/** First match wins. */
const TYPES = [
  ['piercing', /pierc|grillz/], ['eyewear', /eyewear|sunglasses/], ['mask', /masks/], ['jewelry', /jewelry|necklace|bracelet|watches/], ['swim', /bikini|swim|sarong/],
  ['shoes', /sneaker|shoes|boots|heels|stiletto|sandal|slide|slip-on|flip-flop|flats|espadrille|ugglies|high-top|low-top/], ['headwear', /caps|hats|headwear|visor|fedora|beanie|headscar|bandana|headphone/],
  ['jacket', /jacket|blazer|gilet|cardigan/], ['underwear', /(^|-)bras$|bralette|lingerie|corset|bustier/], ['onepiece', /dress(es)?$|bodysuit|jumpsuit|overalls/], ['bottom', /pants|jeans|shorts|skirt|legging|denim$|cutoffs/],
  ['top', /shirt|top|hoodie|sweatshirt|blouse|camisole|jersey|tank|layers|merch/], ['other', /./],
];
/** Whole-store tours in the game. By Dragonsubmann, unless `more` below says otherwise. */
const FILMS = {
  'Dr Froogal': { lucia: 'd2x25qqsI_k' }, 'Ferruccio Tucci': { lucia: 'T8BAWRPXiy8', jason: 'uormyViOOic' }, MID: { lucia: 'z91eOb45W0M', jason: 'iqlDlv2eWlI' }, 'Urban Legendz': { lucia: 'Km-OuxjZQ2g' },
  WHS: { lucia: 'svZPq29d-YI', jason: 'LKdWeRIHkEw' }, 'This / That': { lucia: 'aDYdBA7jtuY', jason: 'i1M3BiOu3NM' }, Telegraphe: { lucia: 'WZ1anj8aOBY', jason: 'Vy4Btxw9sqE' }, 'Drip Drops': { lucia: 'AjFY8BfPLBg' }, Nola: { lucia: '2H0M2Kl7uFY', jason: 'YeAbhFbVyoE' },
  "Leroy's": { lucia: 'RPQ3pI4M1IE', jason: 'QwTJm_o5k14' }, 'Island Gifts': { lucia: '_Kyn-0dfuLQ', jason: 'ySDqJCDs7v8' }, 'Stock 305': { lucia: '0F46xHbG3lM' }, 'Nifty Threads Island Wear': { lucia: 'lpTIzMEoKCw', jason: 'kak6XKJB3o4' },
  Endzone: { lucia: 'Ce0aDPldT0Y', jason: 'uvdYzNFLJHg' }, 'Washed Ashore': { lucia: 'FSN-W5xSHPc', jason: '5NR7QVhqNUY' }, 'Wonder Whale': { lucia: '4Fvaf-FEVRU', jason: 'OZwlt-CsLlQ' }, 'Key Lento Kahuna': { lucia: 'km2LBhNv0XM', jason: 'reydF268R1o' },
  "Aline's Thrift Store": { lucia: 'zgx8SC7-sXM' }, "Billie's Gift Shop": { lucia: 'K-3WZvdQOWY', jason: 'ysv1ALHM-w8' }, 'Coquina Box': { lucia: 'bNaYGC67eIY' }, Slinger: { lucia: '7jOZdczzlPo', jason: 'YBNsdhoMyD4' }, 'Little Cuba Souvenirs': { lucia: '1Zq-uIfIz18' },
  'Lost Mines Souvenirs': { lucia: 'sY1YPC6kY2U' }, Callus: { lucia: 'kOP78q4YPSs', jason: 'b9ZegGQFBE0' }, 'Starboard Souvenirs': { lucia: 'vvhJ6W9hFRM' }, Suburban: { lucia: 'ArBYb0yRh0w', jason: 'Tsov27jbgR0' }, 'Alpha Sports': { lucia: '0lNloX2_i5w', jason: 'yJUVhZ-lBzE' },
  'Sea Swell Gifts': { lucia: '9kp5R0JJNZc' }, 'Flip Flop House': { lucia: 'sRXqzmuxGHI', jason: 'xrts_j3395A' }, 'Knick Knack Paddle Shack': { lucia: 'GFSze3KIfaQ', jason: 'CNvOLop9kfU' }, 'Podium Sports': { lucia: '8Gqslgu5Ujs', jason: '0yJxNblBS-Y' }, 'Gifts A GoGo': { lucia: 'WnOG2hgvdFQ' },
  'Coastal Souvenirs': { lucia: 'Senp_qhRs2k', jason: 'xQB0m2RA6DQ' }, "Larry's Lagoon": { lucia: 'OmqoAmdTfuE' }, 'Vice Style': { lucia: 'MSIAOgdC27A' }, "De'Luge Swimwear": { jason: 'CzBs4E6QjRI', lucia: 'gybJUPcDWE0' }, 'Hamlet Thrift': { jason: 'FeF9YJiMkBU', lucia: 'WG07cxsQlXo' }, "Sunshine Sally's": { lucia: 'P23Kk3rzuuI' }, 'Dock Ring Souvenirs': { lucia: 'hOYHBhHKm_Q' },
  ACPC: { lucia: 'MHhSlD-Yw58', jason: 'lvEdlZxuemo' }, 'Aural Expert': { lucia: 'QI7pF2b4_vU', jason: 'JBgZ8hbpZP0' }, 'Game Horde': { lucia: 'qtNCp-fpamU' },
};
/** Tours by others, as [video, second, author]. One name shows both characters, two entries show one each. */
const LOVE = 'LoveDOEKOE', SOUVENIRS = '1GQui7iOv_Q', EPIC = 'EPICTREASURE', both = (...v) => ({ lucia: v, jason: v });
const MORE = {
  Eris: both('fW24hU-gqy8', 0, LOVE), 'Bargain World': both('a7N4qDWFm-Q', 0, LOVE), "Aline's Thrift Store": both('KAz8IZRJ4P4', 0, LOVE), 'Dr Froogal': both('S1DJ8vz9poU', 0, LOVE), 'Stock 305': both('MlM6LjO1G-M', 0, LOVE), 'Urban Legendz': both('JX5AxKgZZOg', 0, LOVE),
  'Drip Drops': both('U71qkNYF6gA', 0, LOVE), 'Thrillbilly Mud Club': both('ZC3m6iAgbfQ', 0, LOVE), 'Little Cuba Souvenirs': both(SOUVENIRS, 803, LOVE), 'Lost Mines Souvenirs': both(SOUVENIRS, 831, LOVE), "Larry's Lagoon": both(SOUVENIRS, 939, LOVE), Waves: both(SOUVENIRS, 995, LOVE),
  'Gellhorn Outfitters': both('GukIQDQIH2k', 0, EPIC), "Phil's Ammu-Nation": { jason: ['gbICPBSeeNU', 120, 'Gaming Guides'] },
};
/** Every tattoo parlor has the same piercing menu. */
const PIERCINGS = { jason: ['9yXydxpEXTI', 766, EPIC], lucia: ['9yXydxpEXTI', 838, EPIC] };
const films = (n, parlor) => { const f = {}; for (const w of ['lucia', 'jason']) { const v = FILMS[n]?.[w] ? [FILMS[n][w]] : MORE[n]?.[w] ?? (parlor ? PIERCINGS[w] : null); if (v) f[w] = v; } return Object.keys(f).length ? { film: f } : {}; };
/** Shops whose pin has a different name or stands in another category. */
const SPOT = {
  'Thrillbilly Mud Club': ['landmark-022'], 'Island Dreams': ['clothing-pickups-085'], 'Hollow Earth Stall': ['clothing-pickups-087'], 'Key Lento Yard Sale': ['random-event-088'], 'Port Gellhorn Yard Sale': ['random-event-028'],
  'Griffin Range': ['shooting-range-014'], 'Rodgers Ranch': ['shooting-range-004'], 'R. Willis Jr. Supplies': ['ammu-nation-025'], 'Shiners Leonida': ['clothing-souvenir-001'], 'Best Priced Electrics': ['electronics-008'], 'Beta Audio': ['electronics-010'],
};
/** No coordinates anywhere open: only a known neighbour, with the distance in metres. */
const NEAR = { 'Discount Sunglasses': ['Hard Cell', 20, 'electronics-016'], 'Rogue Rag': ['Nola - Capri', 40], 'Belville Electronics': ['A Better You', 70] };
/** The same shop under the name used on our map. */
const ALIAS = { wonderwhale: 'thewonderwhale', billiesgiftshop: 'billieskeylentogiftshop', littlecubasouvenirs: 'littlecubasouvenirstore', washedashore: 'washedashoresouvenirs', richardsonhunting: 'richardsonhuntingsupplies', tequestaguns: 'tequestagunsammo', globeoil: 'globeoilfoodcenter', trotmans: 'trotmanssupermarket', poppersconvenience: 'poppersconveniencestore', emiliosautocenter: 'emiliosautocenterfoodstore', blessedmarket: 'blessedfoodmarket' };
const pins = new Map(), parlors = new Set(), places = JSON.parse(await readFile(new URL('../data/places/openmap.json', import.meta.url), 'utf8')).places, exists = new Set(places.map((p) => p.id));
for (const p of places) if (['clothes', 'shoes', 'tattoo', 'gunstore', 'stickup', 'modshop', 'electronics', 'gym', 'stall'].includes(p.c)) { if (p.c === 'tattoo') parlors.add(p.id); const k = key(p.n.split(' - ')[0]); pins.set(k, [...(pins.get(k) ?? []), p.id]); }

const pages = [...new Set([...(await get(BASE)).matchAll(/href="\/clothing\/([a-z0-9-]+)\/"/g)].map((m) => m[1]))].filter((p) => p !== 'free' && !/tattoo|hair|makeup|nails|creative/.test(p));
const shops = [], at = new Map(), models = new Map(); let left = 0;
for (const page of pages) {
  const z = TYPES.find(([, r]) => r.test(page))[0];
  for (const part of (await get(`${BASE}${page}/`)).split('<li id="').slice(1)) {
    const x = part.split('<h2')[0];
    if (!/class="item-card"/.test(x.slice(0, 300))) continue;
    const full = clean(/data-item-name[^>]*>([\s\S]*?)<\/a>/.exec(x)?.[1]), w = (/data-wearer="(\w+)"/.exec(x)?.[1] ?? 'both').toLowerCase(), price = +(/data-price="(\d+)"/.exec(x)?.[1] ?? 0);
    const names = [...new Set([...x.matchAll(/href="\/stores\/[^"]+">([\s\S]*?)<\/a>/g)].map((m) => clean(m[1])).filter((n) => !/, (No\.|Issue) /.test(n)))];
    if (!price || !names.length) { left++; continue; }
    const s = names.map((n) => { if (!at.has(n)) { at.set(n, shops.length); const k = key(n); const spot = SPOT[n] ?? pins.get(k) ?? pins.get(ALIAS[k]) ?? [], near = NEAR[n];
      if (spot.some((p) => !exists.has(p))) throw new Error('Unknown pin for ' + n);
      const by = near && (near[2] ?? places.find((p) => p.n === near[0])?.id); if (near && !by) throw new Error('Unknown neighbour of ' + n);
      shops.push({ n, pins: spot, ...(near ? { near: [by, near[1]] } : {}), ...films(n, parlors.has(spot[0])) }); } return at.get(n); }).sort((a, b) => a - b);
    const [, n, colour] = /^(.*?)(?: \(([^()]*)\))?$/.exec(full), k = [n, w, z, s].join('|'), m = models.get(k) ?? { n, w, z, p: price, s, c: [] };
    if (price < m.p) { m.top = Math.max(m.top ?? 0, m.p); m.p = price; } else if (price > m.p) m.top = Math.max(m.top ?? 0, price);
    if (colour && !m.c.includes(colour)) m.c.push(colour);
    models.set(k, m);
  }
}
// Some models have colours for both characters and colours for one only. Each character then gets one row, with every colour they can wear.
const rowKey = (m, w) => [m.n, w, m.z, m.s].join('|');
for (const m of [...models.values()].filter((x) => x.w === 'both')) {
  const own = ['jason', 'lucia'].map((w) => models.get(rowKey(m, w)));
  if (!own.some(Boolean)) continue;
  ['jason', 'lucia'].forEach((w, i) => {
    const o = own[i], low = Math.min(m.p, o?.p ?? m.p), high = Math.max(m.top ?? m.p, o?.top ?? o?.p ?? 0), { top, ...rest } = m;
    models.set(rowKey(m, w), { ...rest, w, p: low, ...(high > low ? { top: high } : {}), c: [...new Set([...m.c, ...(o?.c ?? [])])] });
  });
  models.delete(rowKey(m, 'both'));
}
const seen = new Map(), items = [...models.values()].sort((a, b) => a.n.localeCompare(b.n, 'en') || a.w.localeCompare(b.w) || a.p - b.p).map(({ c, ...m }) => {
  let id = `clothes-${m.w}-${m.z}-${m.n.normalize('NFD').replace(/[\u0300-\u036f']/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;
  const shop = key(shops[m.s[0]].n); if (seen.has(id)) id += `-${shop}`; if (seen.has(id)) id += `-${m.s.length}`; if (seen.has(id)) throw new Error('Repeated id ' + id);
  seen.set(id, 1); return { id, ...m, ...(c.length ? { c: c.sort() } : {}) };
});
await writeFile(new URL('../data/clothes.json', import.meta.url), `{"shops":[\n${shops.map((s) => ' ' + JSON.stringify(s)).join(',\n')}\n],"items":[\n${items.map((i) => ' ' + JSON.stringify(i)).join(',\n')}\n]}\n`);
const unused = [...Object.keys(FILMS), ...Object.keys(MORE), ...Object.keys(SPOT), ...Object.keys(NEAR)].filter((n) => !at.has(n)), z = {}; for (const i of items) z[i.z] = (z[i.z] ?? 0) + 1;
console.log(`${items.length} models, ${new Set(items.flatMap((i) => (i.c ?? ['']).map((c) => `${i.n}|${c}`))).size} different colours, ${shops.length} shops (${shops.filter((s) => s.pins.length).length} on the map); left out without price or shop: ${left}`, z);
console.log('with a film', ['jason', 'lucia'].map((w) => `${w} ${items.filter((i) => [w, 'both'].includes(i.w) && i.s.some((s) => shops[s].film?.[w])).length}/${items.filter((i) => [w, 'both'].includes(i.w)).length}`), 'names without shop:', unused.join(', '));
console.log('not on the map:', shops.filter((s) => !s.pins.length).map((s) => s.n).join('; '));
