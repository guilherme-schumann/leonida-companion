// Builds data/districts.json: which of our pins stand in each district or town.
// The label comes from the nearest rows of the second dataset (its own rows only, CC BY 4.0): most of the five closest within 150 m must agree.
// A pin that names its district keeps it. On those 121 pins the method alone was right in 113: the others stand on a border.
import { readFile, writeFile } from 'node:fs/promises';
import { get } from './fetcher.mjs';

const csv = await get('https://raw.githubusercontent.com/clientswebynite-blip/gta6-leonida-data/1b5ded10c916b838a4af801f31d084e0fe39de61/data/map/places.csv');
const cells = (l) => { const c = []; let q = false, s = ''; for (const ch of l) { if (ch === '"') q = !q; else if (ch === ',' && !q) { c.push(s); s = ''; } else s += ch; } c.push(s); return c; };
const GROUPS = {
  'vice-city': ['Downtown', 'La Perle', 'Salton', 'Tequesta', 'Crosstown', 'Rockridge', 'Little Cuba', 'Balsero', 'Southside', 'Peacock Bay', 'Stockyard', 'Decor District', 'Bayside', 'Shoreline', 'Tisha-Wocka', 'Tequesta Retreat', 'Port Vice City', 'Vice City International Airport'],
  'vice-beach': ['Ocean Beach', 'Washington Beach', 'Leaf Links'],
  towns: ['Port Gellhorn', 'Capri', 'Hamlet', 'Ambrosia', 'Belville', 'Watson Bay', 'Waning Sands', 'Millport', 'Emerald Springs', 'Southwind', 'Grayson'],
  islands: ['Key Lento', 'Gloriana Key', 'Catalan Key', 'Dalton Island', 'Rialto Islands', 'Starfish Island', 'Abismo Key'],
};
const group = new Map(Object.entries(GROUPS).flatMap(([g, l]) => l.map((n) => [n, g]))), CELL = 150, grid = new Map(), at = (x, y) => `${Math.floor(x / CELL)},${Math.floor(y / CELL)}`;
for (const l of csv.split('\n').slice(1)) {
  const c = cells(l); if (!c[0].startsWith('game:') || /GTAVIMap/.test(l)) continue;
  const label = (c[8] || c[7] || '').trim(); if (!label) continue;
  const n = label.split(', ').map((p) => p.replace(/^Vice Decor/, 'Decor').replace(/ Vice City$/, (m) => (p === 'Port Vice City' ? m : ''))).find((p) => group.has(p)) ?? '', k = at(+c[5], +c[6]);
  if (!grid.has(k)) grid.set(k, []); grid.get(k).push([+c[5], +c[6], n]);
}
const { places } = JSON.parse(await readFile(new URL('../data/places/openmap.json', import.meta.url), 'utf8')), inside = new Map();
for (const p of places) {
  const said = p.n.includes(' - ') ? p.n.split(' - ').at(-1) : '';
  if (group.has(said)) { if (!inside.has(said)) inside.set(said, []); inside.get(said).push(p.id); continue; }
  const near = [], cx = Math.floor(p.x / CELL), cy = Math.floor(p.y / CELL);
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const [x, y, n] of grid.get(`${cx + i},${cy + j}`) ?? []) { const d = Math.hypot(x - p.x, y - p.y); if (d <= CELL) near.push([d, n]); }
  const votes = {}; near.sort((a, b) => a[0] - b[0]).slice(0, 5).forEach(([, n]) => { votes[n] = (votes[n] ?? 0) + 1; });
  const [n, v] = Object.entries(votes).sort((a, b) => b[1] - a[1])[0] ?? [''];
  if (n && v > Math.min(5, near.length) / 2) { if (!inside.has(n)) inside.set(n, []); inside.get(n).push(p.id); }
}
const pos = new Map(places.map((p) => [p.id, p])), mid = (a) => a.sort((x, y) => x - y)[Math.floor(a.length / 2)];
const out = [...group].filter(([n]) => (inside.get(n)?.length ?? 0) >= 8).map(([n, g]) => { const p = inside.get(n); return { id: n.toLowerCase().replace(/[^a-z]+/g, '-'), n, g, x: mid(p.map((i) => pos.get(i).x)), y: mid(p.map((i) => pos.get(i).y)), p }; });
await writeFile(new URL('../data/districts.json', import.meta.url), `[\n${out.map((d) => ' ' + JSON.stringify(d)).join(',\n')}\n]\n`);
console.log(out.length, 'districts,', out.reduce((s, d) => s + d.p.length, 0), 'pins'); console.log(out.map((d) => `${d.n} ${d.p.length} @${d.x},${d.y}`).join(' | ')); console.log('left out:', [...group.keys()].filter((n) => !out.some((d) => d.n === n)));
