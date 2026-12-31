// Builds data/tattoos.json: name, price, body part, parlors and unlock of each tattoo. Facts only: no pictures and no copied text.
// The first source gives the list; the second only confirms names and prices, for Jason.
// The second one lists many prices 10% lower. The game shows both on screen, with the full price struck through, so that counts as a match.
import { readFile, writeFile } from 'node:fs/promises';
import { get } from './fetcher.mjs';

const ZONES = ['head-neck', 'torso', 'back', 'left-arm', 'right-arm', 'front-legs', 'left-leg', 'right-leg', 'back-legs', 'back-left-leg', 'back-right-leg'];
const clean = (s = '') => s.replace(/<!-- -->/g, '').replace(/<[^>]+>/g, ' ').replace(/&#x27;|&#0?39;|&#8217;|’/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const key = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&|\band\b/g, ' ').replace(/[^a-z0-9]+/g, '');
const text = (en, pt, es) => ({ en, 'pt-BR': pt, es });
const places = JSON.parse(await readFile(new URL('../data/places/openmap.json', import.meta.url), 'utf8')).places;
const pin = new Map(places.filter((p) => p.c === 'tattoo').map((p) => [key(p.n), p.id]));
const mags = places.filter((p) => p.c === 'tattoomag');
if (pin.size !== 11) throw new Error(`Expected 11 parlors on the map, found ${pin.size}`);

/** How each one is earned, in our own words. */
const FISH = { 'Great Barracuda': ['a Great Barracuda', 'uma Great Barracuda', 'una Great Barracuda'], 'Candy Fish': ['a Candy Fish', 'um Candy Fish', 'un Candy Fish'], 'Mahi-Mahi': ['a Mahi-Mahi', 'um Mahi-Mahi', 'un Mahi-Mahi'], 'Atlantic Tarpon': ['an Atlantic Tarpon', 'um Atlantic Tarpon', 'un Atlantic Tarpon'], 'Yellowfin Tuna': ['a Yellowfin Tuna', 'um Yellowfin Tuna', 'un Yellowfin Tuna'] };
const HOW = [
  [/Beat Satan in Hell/, text('Beat Satan in Hell first.', 'Vença Satan no Inferno primeiro.', 'Vence antes a Satan en el Infierno.')],
  [/50 basketball hoops/, text('Finish the 50 basketball hoops first.', 'Complete antes as 50 cestas de basquete.', 'Completa antes las 50 canastas de baloncesto.')],
  [/Project Rumba/, text('Finish Project Rumba first.', 'Conclua antes o Project Rumba.', 'Completa antes Project Rumba.')],
  [/35 of the 40 fish/, text('Catch 35 of the 40 fish species first.', 'Pesque antes 35 das 40 espécies.', 'Pesca antes 35 de las 40 especies.')],
  [/Making Gainz/, text('Finish the mission Making Gainz first.', 'Conclua antes a missão Making Gainz.', 'Completa antes la misión Making Gainz.')],
  [/seven pool opponents/, text('Beat all seven pool opponents first.', 'Vença antes os sete adversários da sinuca.', 'Vence antes a los siete rivales de billar.')],
  [/mushroom obstacle course/, text('Finish the mushroom obstacle course in Millport first.', 'Conclua antes o percurso dos cogumelos em Millport.', 'Completa antes el circuito de las setas en Millport.')],
  [/arcade machine at Electric Fang/, text('Players report that the arcade machine at Electric Fang unlocks it at night.', 'Jogadores relatam que o fliperama do Electric Fang libera à noite.', 'Los jugadores cuentan que la recreativa de Electric Fang lo desbloquea de noche.')],
  [/in-game reward unlocks it/, text('A reward in the game unlocks it. Which one is not confirmed.', 'Uma recompensa no jogo libera. Ainda não se sabe qual.', 'Una recompensa del juego lo desbloquea. Aún no se sabe cuál.')],
];
const how = (s) => {
  const fish = /Catch an? (.+?) to unlock it/.exec(s)?.[1];
  if (fish) { const [a, b, c] = FISH[fish]; return text(`Catch ${a} first.`, `Pesque antes ${b}.`, `Pesca antes ${c}.`); }
  return HOW.find(([r]) => r.test(s))?.[1];
};

/* ---- Second opinion: Jason's designs -> prices of every size ---- */
const other = new Map();
for (const row of (await get('https://allthings.how/gta-6-tattoo-list-prices/')).split('<tr').slice(1)) {
  const cells = row.split(/<\/t[dh]>/).map((c) => clean(c.replace(/^[^<]*?>/, ''))), at = cells.findIndex((c) => /^\$[\d,]+$/.test(c));
  if (at > 0) other.set(key(cells[at - 1]), [...(other.get(key(cells[at - 1])) ?? []), ...cells.filter((c) => /^\$[\d,]+$/.test(c)).map((c) => +c.replace(/\D/g, ''))]);
}

/* ---- The list ---- */
const out = [], odd = new Set(), lost = []; let differs = 0;
for (const z of ZONES) for (const part of (await get(`https://gta6guides.cc/clothing/${z}-tattoos/`)).split('<li id="').slice(1)) {
  const x = part.split('<h2')[0];
  if (!/class="item-card"/.test(x.slice(0, 300))) continue;
  const slug = x.slice(0, x.indexOf('"')), n = clean(/data-item-name[^>]*>([\s\S]*?)<\/a>/.exec(x)?.[1]), w = (/data-wearer="(\w+)"/.exec(x)?.[1] ?? 'both').toLowerCase(), price = +(/data-price="(\d+)"/.exec(x)?.[1] ?? 0);
  const s = [...new Set([...x.matchAll(/href="\/stores\/[^"]+">([\s\S]*?)<\/a>/g)].map((m) => { const id = pin.get(key(clean(m[1]))); if (!id) odd.add(clean(m[1])); return id; }).filter(Boolean))].sort();
  const body = clean(x), l = { id: `tattoo-${z}-${slug}`, k: 'tattoo', w, z, n, by: [], s };
  if (price) l.price = price;
  const h = how(body);
  if (/Unlocked by Tattoo Magazine/.test(body)) {
    l.u = 'magazine';
    // The pin is named after one of its designs. These two share a magazine with a design that has a pin.
    const words = ({ Humanatee: 'Mermaid', 'The Tower Tarot': 'Tarot' }[n] ?? n).split(' ').filter((t) => t.length > 4).map(key), m = mags.filter((p) => words.some((t) => key(p.n).includes(t)));
    if (m.length === 1) l.m = m[0].id; else lost.push(`${n} (${/Tattoo Magazine in ([A-Z][\w' ]+?) Scan/.exec(body)?.[1]})`);
  } else if (/Requires the Ultimate Edition/.test(body)) l.u = 'ultimate';
  else if (h) l.u = 'reward';
  else if (!s.length) l.u = 'locked';
  if (h) l.h = h;
  const p = other.get(key(n));
  if (p && w !== 'lucia') { if (p.some((v) => v === price || v === Math.floor(price * 0.9))) l.by.push('allthings-tattoos'); else { differs++; console.log(`price differs: ${n} ${price}, other ${p}`); } }
  out.push(l);
}
if (odd.size) throw new Error('Unknown parlors: ' + [...odd]);
const ids = new Set(out.map((l) => l.id)); if (ids.size !== out.length) throw new Error('Repeated ids');
out.sort((a, b) => a.n.localeCompare(b.n, 'en') || a.id.localeCompare(b.id));
await writeFile(new URL('../data/tattoos.json', import.meta.url), '[\n' + out.map((l) => ' ' + JSON.stringify(l)).join(',\n') + '\n]\n');
const c = (f) => out.filter(f).length;
console.log(`${out.length} tattoos; Lucia ${c((l) => l.w === 'lucia')}, Jason ${c((l) => l.w === 'jason')}, both ${c((l) => l.w === 'both')}; confirmed ${c((l) => l.by.length)}; price differs ${differs}; locks`, Object.fromEntries(['magazine', 'ultimate', 'reward', 'locked'].map((u) => [u, c((l) => l.u === u)])), 'no magazine pin:', lost.join('; '));
