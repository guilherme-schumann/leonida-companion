// Builds data/places/openmap.json, data/land.json and data/coverage.json.
// Input: two openly published datasets, pinned to a commit. Nothing is scraped from a live map.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { get } from './fetcher.mjs';

const PIN = { openmap: '79416f554b6412a4438cdbde24302a6b7cd28945', gta6help: '1b5ded10c916b838a4af801f31d084e0fe39de61' };
const RAW = 'https://raw.githubusercontent.com';
const root = new URL('../', import.meta.url);
const read = async (p) => JSON.parse(await readFile(new URL(p, root), 'utf8'));
const categories = await read('data/categories.json');
const upstream = JSON.parse(await get(`${RAW}/fbritoferreira/gta6/${PIN.openmap}/public/data/locations.json`));
const named = JSON.parse(await get(`${RAW}/fbritoferreira/gta6/${PIN.openmap}/public/data/places.json`));
const otherCsv = await get(`${RAW}/clientswebynite-blip/gta6-leonida-data/${PIN.gta6help}/data/map/places.csv`);

function parseCsv(text) {
  const rows = []; let row = [], cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else quoted = false; } else cell += c; }
    else if (c === '"') quoted = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell.replace(/\r$/, '')); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  const [head, ...body] = rows;
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i]])));
}
// Upstream map units -> game metres (0,0 at the centre, y grows north).
const gx = (x) => Math.round(x * 32 - 16384);
const gy = (y) => Math.round(16384 - y * 32);

const other = new Map();
// Rows the second dataset took from the first one prove nothing, so they are skipped.
for (const r of parseCsv(otherCsv)) if (r.source !== 'openmap') {
  if (!other.has(r.category)) other.set(r.category, []);
  other.get(r.category).push([Number(r.x), Number(r.y)]);
}
const RADIUS = 60; // metres
const rule = new Map();
for (const c of categories) for (const f of c.from) rule.set(f, c);

const places = [];
for (const l of upstream) {
  const c = rule.get(`${l.kind}:${l.type}`) ?? rule.get(l.kind);
  if (!c) continue;
  const x = gx(l.x), y = gy(l.y);
  const peers = c.compare.flatMap((k) => k.endsWith('*') ? [...other.keys()].filter((o) => o.startsWith(k.slice(0, -1))).flatMap((o) => other.get(o)) : other.get(k) ?? []);
  const matched = peers.some(([a, b]) => Math.hypot(a - x, b - y) <= RADIUS);
  places.push({ id: l.id, c: c.id, n: l.name.replace(/^Easter Egg: /, '').trim(), x, y,
    ...(l.area ? { a: l.area } : {}), ...(l.edition ? { e: l.edition } : {}), ...(c.id === 'bank' && /Robbery: Vault/.test(l.description) ? { v: 1 } : {}), k: matched ? 2 : 1 });
}
places.sort((a, b) => a.c.localeCompare(b.c) || a.id.localeCompare(b.id, 'en', { numeric: true }));
await mkdir(new URL('data/places/', root), { recursive: true });
await writeFile(new URL('data/places/openmap.json', root), JSON.stringify({
  source: 'openmap', license: 'CC BY 4.0', commit: PIN.openmap, imported: '2026-12-30',
  changes: 'Selected categories, renamed fields, coordinates converted to game metres, names trimmed. Confirmation level added by this project.',
  fields: { c: 'category', n: 'name', x: 'metres east', y: 'metres north', a: 'area', e: 'edition', v: 'bank with a vault', k: 'confirmation: 1 listed, 2 cross-checked, 3 verified in game' },
}, null, 1).replace(/\n}$/, ',\n "places": [\n' + places.map((p) => '  ' + JSON.stringify(p)).join(',\n') + '\n ]\n}\n'));

// Our own base map: hexagons that contain something standing on land. It is an
// estimate made from points, NOT the coastline, and the UI says so.
const WATER = new Set(['underwater', 'doubloon', 'treasure', 'bottle', 'fishing', 'basejump', 'bridge', 'meteorite', 'other', 'playlist']);
const S = 170, W = Math.sqrt(3) * S, H = 1.5 * S; // pointy-top hexagon, metres
const cellOf = (x, y) => { let best, bd = Infinity; const r0 = Math.round(y / H);
  for (let r = r0 - 1; r <= r0 + 1; r++) { const off = r & 1 ? W / 2 : 0; const q0 = Math.round((x - off) / W);
    for (let q = q0 - 1; q <= q0 + 1; q++) { const d = Math.hypot(q * W + off - x, r * H - y); if (d < bd) { bd = d; best = `${q},${r}`; } } } return best; };
const around = (k) => { const [q, r] = k.split(',').map(Number); const o = r & 1 ? 1 : 0;
  return [[q - 1, r], [q + 1, r], [q - 1 + o, r - 1], [q + o, r - 1], [q - 1 + o, r + 1], [q + o, r + 1]].map(String); };
const count = new Map();
for (const l of [...upstream.filter((l) => !WATER.has(l.kind)), ...named]) { const k = cellOf(gx(l.x), gy(l.y)); count.set(k, (count.get(k) ?? 0) + 1); }
let land = new Set(count.keys());
for (let i = 0; i < 6; i++) { const next = new Set(land);
  for (const k of land) for (const n of around(k)) if (!land.has(n) && around(n).filter((m) => land.has(m)).length >= 3) next.add(n);
  land = next; }
const hexes = [...land].map((k) => [...k.split(',').map(Number), Math.min(3, Math.ceil(Math.log2(1 + (count.get(k) ?? 0))))]).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
await writeFile(new URL('data/land.json', root), JSON.stringify({ note: 'Land estimated from the position of public points. Not a coastline.', size: S, hexes }));

const coverage = categories.map((c) => { const p = places.filter((x) => x.c === c.id);
  return { id: c.id, name: c.name.en, total: c.total ?? null, pins: p.length, crossChecked: p.filter((x) => x.k === 2).length }; });
await writeFile(new URL('data/coverage.json', root), '[\n' + coverage.map((c) => ' ' + JSON.stringify(c)).join(',\n') + '\n]\n');
console.table(coverage); console.log(places.length, 'places', hexes.length, 'hexes');
