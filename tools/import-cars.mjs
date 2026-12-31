// The Standout vehicles of the game: full name, collection, area and our pins for each one.
// Only names and areas (facts of the game) are read, from the tables of The Click GG. Its text and pictures are not kept.
import { readFile, writeFile } from 'node:fs/promises';
import { get } from './fetcher.mjs';
/** Collection, page and how many vehicles the game counts in it. */
const SETS = [['ultra-luxe', 'ultra-luxe-vehicle', 19], ['street-racer', 'street-racer-vehicle', 16], ['stock-car', 'stock-car', 7], ['race-bikes', 'race-bike', 11], ['demolition-derby', 'demolition-derby-vehicle', 6], ['mudder', 'mudder-vehicle', 6], ['donks', 'donks', 5], ['lowriders', 'lowriders', 5], ['hot-rods', 'hot-rods', 10], ['ripped-shredded', 'ripped-and-shredded-vehicle', 13], ['retro', 'retro-vehicle', 20], ['all-terrain', 'all-terrain-vehicle', 17], ['driveshaft', 'driveshaft-famous-vehicle', 8], ['chopper', 'chopper-standout-motorcycle', 7], ['topper', 'topper-vehicle', 6], ['blinged-up', 'blinged-up-vehicle', 15], ['girlypop', 'girlypop-vehicle', 16], ['patriot', 'patriot-vehicle', 12], ['swamp-style', 'swamp-style-vehicle', 10], ['leonida-man', 'leonida-man-vehicle', 30], ['fine-art', 'fine-art-vehicle', 17], ['law-order', 'law-and-order-vehicle', 5], ['clout-chaser', 'clout-chaser-vehicle', 8], ['pedal-power', 'pedal-power-vehicle', 6], ['throwback', 'throwback-vehicle', 5]];
const clean = (s) => s.replace(/<[^>]+>/g, ' ').replace(/&#8217;|&#8216;|&#039;|&rsquo;|’|‘/g, "'").replace(/&#8211;|–/g, '-').replace(/&amp;/g, '&').replace(/&nbsp;|\s+/g, ' ').trim();
const words = (s) => s.normalize('NFD').replace(/[\u0300-\u036f'.]/g, '').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
/** Makers and models: what is left of a name is what makes it one of a kind. */
const MAKERS = new Set(words('Airgator Albany Annis Ascot BF Benefactor Bottcher Botticher Bravado Brute Buckingham Calder Canis Classique Declasse Del Perro Dinka Dundreary Emperor Gallivanter Granforma Grotti Hauners Imponte Invetero JoBuilt Karin LCC Lapwing Lure Maibatsu MerCan Mer Can Nagasaki Ocelot Osprey Pegassi Pfister Piccia Principe Progen Rugger Schyster Shitzu Sirius Truffade Tuff Ubermacht Vapid Walter Western Willard Seashark Enus Reynolds'));
/** Same vehicle, other spelling in the map data. */
const SAME = { 'Hung Carbon RS': 'Nagasaki Hung Carbos RS', 'Nightlight Schafter': 'Benefactor Nightlight Schafer', 'Drifter Elegy': 'Annis Elegy (Drift)' };
const pins = JSON.parse(await readFile(new URL('../data/places/openmap.json', import.meta.url), 'utf8')).places.filter((p) => p.c === 'standout'), out = [];
for (const [g, page, size] of SETS) {
  const html = await get(`https://www.theclick.gg/gta-6-${page}-locations/`);
  const rows = [...html.matchAll(/<table[\s\S]*?<\/table>/g)].map(([t]) => [...t.matchAll(/<tr[\s\S]*?<\/tr>/g)].map(([r]) => [...r.matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/g)].map((m) => clean(m[1])))).find((t) => t.length > size - 2 && t[0].length > 1) ?? [];
  const list = rows.filter((r, i) => i || !/vehicle|name|car|bike|variant|standout/i.test(r[0]));
  if (list.length !== size) console.warn(`${g}: ${list.length} rows, the game counts ${size}`);
  for (const [n, a] of list) {
    const own = words(n).filter((w) => !MAKERS.has(w)), same = Object.entries(SAME).find(([k]) => n.endsWith(k))?.[1];
    const p = pins.filter((x) => (same ? x.n === same : own.every((o) => words(x.n).includes(o)))).map((x) => x.id);
    out.push({ id: `car-${words(n).join('-')}`, n, g, a, ...(p.length && p.length < 5 && { p }) });
  }
}
// The seconds that show each vehicle in the video were read by hand: keep them.
const old = new Map(JSON.parse(await readFile(new URL('../data/cars.json', import.meta.url), 'utf8')).map((c) => [c.id, c.t]));
for (const c of out) if (old.get(c.id)) c.t = old.get(c.id); else console.log(`${c.n}: no picture yet`);
await writeFile(new URL('../data/cars.json', import.meta.url), `[\n${out.map((x) => JSON.stringify(x)).join(',\n')}\n]\n`);
console.log(`${out.length} vehicles, ${out.filter((x) => x.p).length} with pins`);
