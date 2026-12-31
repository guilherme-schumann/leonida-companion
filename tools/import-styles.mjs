// Builds data/styles.json: name, price, salons and unlock of each salon look. Facts only: no text and no pictures.
// The first source gives the list; the others only confirm names and prices. Every page was checked for robots.txt AND terms.
import { readFile, writeFile } from 'node:fs/promises';
import { get } from './fetcher.mjs';

const BASE = 'https://gta6guides.cc/clothing/';
const KINDS = { hairstyle: 'hair', 'hair-color': 'haircolor', 'facial-hair-style': 'beard', 'facial-hair-color': 'beardcolor', makeup: 'makeup', 'long-nails': 'nails', 'short-nails': 'nails', 'special-nails': 'nails' };
const clean = (s = '') => s.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&#0?39;|&#x27;|&#8217;|’/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
const key = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&|\band\b/g, ' ').replace(/[^a-z0-9]+/g, '');
const lines = (h) => h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '').replace(/<\/(td|th|tr|li|p|h\d|div|dt|dd)>|<br[^>]*>/g, '\n').split('\n').map(clean).filter(Boolean);

const places = JSON.parse(await readFile(new URL('../data/places/openmap.json', import.meta.url), 'utf8')).places;
const pin = new Map(places.filter((p) => p.c === 'salon').map((p) => [key(p.n), p.id]));
const mags = places.filter((p) => /^style(jason|lucia)$/.test(p.c));

/* ---- Second opinions: "who|name" -> price or null ---- */
const others = [];
const opinion = async (id, url, read) => { const m = new Map(); read(lines(await get(url)), m); others.push([id, m]); console.log(`${id}: ${m.size} names`); };
await opinion('gameworld', 'https://shopgameworld.com/guides/gta-6-all-lucia-jason-hairstyles-salon-barbershop-locations/', (l, m) => {
  let who = '';
  l.forEach((x, i) => { if (/^3\. Lucia/.test(x)) who = 'lucia'; if (/^4\. Jason/.test(x)) who = 'jason'; if (who && l[i + 1] === 'Price') m.set(`${who}|hair|${key(x)}`, +(l[i + 2].match(/^\$(\d+)$/) ?? [])[1] || null); });
});
await opinion('gamingbible', 'https://www.gamingbible.com/news/gta-6-hairstyle-beauty-options-guide-098503-20261125', (l, m) => {
  let who = '';
  for (const x of l) { const h = /^Every haircut option for (Jason|Lucia)/.exec(x); if (h) who = h[1].toLowerCase(); else if (/^Latest$/.test(x)) who = ''; else if (who && x.length < 160) m.set(`${who}|hair|${key(x.replace(/\s*\(.*/, ''))}`, null); }
});
await opinion('gta6house', 'https://gta6.house/guides/gta-6-lucia-makeup-nails-salons', (l, m) => {
  let kind = '';
  for (const x of l) { if (/^Makeup at each/.test(x) || /^All 8 Pose/.test(x)) kind = 'makeup'; else if (/^Nail sets at each/.test(x)) kind = 'nails'; else if (/^(Some of these salons|For simple nails|To find out)/.test(x)) kind = ''; else if (kind && x.length < 260) for (const n of x.split(',')) m.set(`lucia|${kind}|${key(n)}`, null); }
});
await opinion('howtovideogame', 'https://howtovideogame.com/gta-6-lucia-makeup/', (l, m) => l.forEach((x, i) => { const p = /^\$(\d+), (Signature|Magazine|Standard)/.exec(x); if (p) m.set(`lucia|makeup|${key(l[i - 1])}`, +p[1]); }));

/* ---- The list ---- */
const looks = new Map(), odd = [];
// Free with the pre-order pack: Game World, HowToVideoGame and FramesGames say so.
const PACK = new Set(['voluminouscurlylob', 'layeredflow', '80ssoftsmokyglam']);
// The same look under the name used on our map.
const ALIAS = { floralbunwavyframing: 'floralbunwithwavyframing', smokyblue: 'smokeyblue', orangepurpleneoncateye: 'cateyesorangeneonpurple' };
for (const [page, kind] of Object.entries(KINDS)) {
  const h = await get(`${BASE}${page}/`);
  for (const part of h.split('<li id="').slice(1)) {
    const x = part.split('<h2')[0]; // the last card is followed by the page footer, which lists other shops
    if (!/class="item-card"/.test(x.slice(0, 300))) continue;
    const slug = x.slice(0, x.indexOf('"')), name = clean(/data-item-name[^>]*>([\s\S]*?)<\/a>/.exec(x)?.[1]), price = +(/data-price="(\d+)"/.exec(x)?.[1] ?? 0);
    const who = (/data-wearer="(\w+)"/.exec(x)?.[1] ?? 'both').toLowerCase(), body = clean(x.split('<li id="')[0]);
    const salons = [...new Set([...x.matchAll(/href="\/stores\/[^"]+">([\s\S]*?)<\/a>/g)].map((m) => clean(m[1])).filter((t) => !/, (No\.|Issue) /.test(t)).map((t) => { const id = pin.get(key(t)); if (!id) odd.push(t); return id; }).filter(Boolean))].sort();
    const id = kind === 'nails' ? `nails-${key(name)}` : `${kind}-${who === 'both' ? '' : who + '-'}${slug.replace(/-(facial-)?hair-color$/, '')}`;
    const unlock = PACK.has(key(name)) ? 'pack' : /Scan the magazine/.test(body) ? 'magazine' : /Requires the Ultimate Edition/.test(body) ? 'ultimate' : salons.length ? undefined : 'locked';
    const old = looks.get(id), l = old ?? { id, k: kind, w: who, n: name, at: `${page}/#${slug}`, by: [] };
    if (kind === 'nails') { l[page === 'long-nails' ? 'long' : page === 'short-nails' ? 'short' : 'price'] = price || undefined; l.s = [...new Set([...(old?.s ?? []), ...salons])].sort(); }
    else { l.price = price || undefined; l.s = salons; }
    if (unlock) l.u = unlock;
    looks.set(id, l);
  }
}
// The first guide shows hair and beards, but only colour samples of makeup. These two show it on Lucia's face.
const heads = new Map([...(await get('https://howtovideogame.com/gta-6-lucia-makeup/')).matchAll(/<h[34][^>]*>([\s\S]*?)<\/h[34]>(?=\s*(?:<[^>]+>\s*){0,4}<img)/g)].map((m) => [key(clean(m[1])), 'h']));
const faces = new Map([...(await get('https://gamemapa.com/en/gta-6/tools/style/')).matchAll(/<img[^>]+alt="([^"]+) in game"/g)].map((m) => [key(clean(m[1])), 'g']));
for (const l of looks.values()) if (l.k === 'makeup') { const f = heads.get(key(l.n)) ?? faces.get(key(l.n)); if (f) l.f = f; }
let conflicts = 0;
for (const l of looks.values()) for (const [id, m] of others) {
  // Other guides list a look once, without its print: "Top Knot & Hair Tie (Leopard Print)".
  const k = [l.n, l.n.replace(/\s*\(.*/, '')].map((n) => `${l.w}|${l.k}|${key(n)}`).find((x) => m.has(x));
  if (!k) continue;
  const p = m.get(k);
  if (p && l.price && p !== l.price) { conflicts++; console.log(`price differs: ${l.n} ${l.price}, ${id} ${p}`); continue; }
  l.by.push(id);
}
// Magazine looks point at the pin of their magazine when its name says which look it is.
for (const l of looks.values()) if (l.u === 'magazine') { const m = mags.filter((p) => key(p.n).includes(ALIAS[key(l.n)] ?? key(l.n)) || (l.n.length > 8 && key(l.n).includes(key(p.n.split(':')[1] ?? '').replace(/makeup$/, '') || '#'))); if (m.length === 1) l.m = m[0].id; else console.log('no magazine pin:', l.n); }
if (odd.length) throw new Error('Unknown salons: ' + [...new Set(odd)]);
const order = ['hair', 'haircolor', 'beard', 'beardcolor', 'makeup', 'nails'];
const out = [...looks.values()].sort((a, b) => order.indexOf(a.k) - order.indexOf(b.k) || a.n.localeCompare(b.n, 'en') || a.w.localeCompare(b.w));
await writeFile(new URL('../data/styles.json', import.meta.url), '[\n' + out.map((l) => ' ' + JSON.stringify(l)).join(',\n') + '\n]\n');
const n = (f) => out.filter(f).length;
console.log(`${out.length} looks;`, order.map((k) => `${k} ${n((l) => l.k === k)}`).join(', '), `; confirmed by another guide ${n((l) => l.by.length)}; price conflicts ${conflicts}; makeup with a photo ${n((l) => l.f)} (${n((l) => l.f === 'h')} + ${n((l) => l.f === 'g')}); no salon ${n((l) => !l.s.length)}; no price ${n((l) => !(l.price || l.long || l.short))}`);
