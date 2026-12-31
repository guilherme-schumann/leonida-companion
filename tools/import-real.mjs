// Builds data/real.json: places of the game and the real ones the community says they are based on.
// Source: Open GTA 6 Map (CC BY 4.0). Only counterparts with a name of their own; street addresses are left out.
import { readFile, writeFile } from 'node:fs/promises';
import { get } from './fetcher.mjs';
const rows = JSON.parse(await get('https://raw.githubusercontent.com/fbritoferreira/gta6/79416f554b6412a4438cdbde24302a6b7cd28945/public/data/places.json'));
const towns = JSON.parse(await readFile(new URL('../data/districts.json', import.meta.url), 'utf8')), out = [], seen = new Set();
const street = /^\d|^[23456789CFGHJMPQRVWX]{4}\+|\b(St|Ave|Blvd|Rd|Hwy|Dr|Pkwy|Ln|Ct|Way|Highway|Street|Avenue|Causeway|Terrace|Pl)\.?$/, house = /\b(house|home|residence|mansion|villa|apartment|apt|condo)\b/i;
for (const r of rows) {
  const parts = (r.real_life ?? '').split(',').map((s) => s.trim()).filter(Boolean), real = parts[0] ?? '';
  if (!real || street.test(real) || house.test(real) || house.test(r.name) || /^(Miami|Florida|Panama City|Sebring|United States)$/i.test(real) || real.length < 4) continue;
  const at = parts.findLastIndex((s) => /^(FL|Florida)\b/.test(s)), city = at > 1 && !/\d/.test(parts[at - 1]) ? parts[at - 1] : '';
  const area = r.area.split(', ').map((a) => a.replace(/^Vice Decor/, 'Decor')), d = towns.find((t) => area.includes(t.n)), k = `${r.name}|${real}`;
  if (seen.has(k)) continue; seen.add(k);
  out.push({ n: r.name.replace(/ #\d+$/, ''), r: real, ...(city ? { c: city } : {}), ...(d ? { d: d.id } : area[0] ? { a: area[0] } : {}), x: Math.round(r.x * 32 - 16384), y: Math.round(16384 - r.y * 32) });
}
out.sort((a, b) => a.n.localeCompare(b.n) || a.r.localeCompare(b.r));
await writeFile(new URL('../data/real.json', import.meta.url), `[\n${out.map((i) => ' ' + JSON.stringify(i)).join(',\n')}\n]\n`);
console.log(out.length, 'of', rows.filter((r) => r.real_life).length, '| no district', out.filter((o) => !o.d).length, '| no city', out.filter((o) => !o.c).length);
console.log(out.filter((_, i) => i % 9 === 0).map((o) => `${o.n} => ${o.r} (${o.c ?? '?'}) ${o.d ?? o.a}`).join('\n'));
