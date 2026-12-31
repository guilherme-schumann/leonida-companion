// Builds data/found.json: clothes that are found, earned, taken from passers-by or sold only inside an outfit. Facts only, as codes the app writes in each language.
// The steps in data/found-tips.json are ours, from the guide, the open map and a film.
import { readFile, writeFile } from 'node:fs/promises';
import { get } from './fetcher.mjs';
import { TYPES } from './wear-types.mjs';

const BASE = 'https://gta6guides.cc/clothing/', read = async (p) => JSON.parse(await readFile(new URL(`../data/${p}`, import.meta.url), 'utf8'));
const clean = (s = '') => s.replace(/<!-- -->/g, '').replace(/<[^>]+>/g, ' ').replace(/&#x27;|&#0?39;|&#8217;|’/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ').replace(/ ([,.?!])/g, '$1').trim();
const kindOf = (page, name) => /^(merch|bargains|base-layers|frontier)/.test(page) ? (/ (Cap|Headband)$/.test(name) ? 'headwear' : /Shorts|Pants|Leggings/.test(name) ? 'bottom' : 'top') : TYPES.find(([, r]) => r.test(page))[0];
const tips = await read('found-tips.json'), { shops } = await read('clothes.json'), list = (s) => s.replace(/\.$/, '').split(/, or |, | or /).map((x) => x.trim());

/** Reads the note of one piece. Returns null for a sentence it does not know, so nothing is guessed. */
function way(note) {
  let s = ` ${note} `, w = null; const eat = (r, f) => { s = s.replace(r, (...m) => { w = { ...w, ...f(m) }; return ' '; }); };
  eat(/ Requires the Ultimate Edition\./, () => ({ u: 1 }));
  eat(/ Look for ([a-z' -]+?)(?: in ([^.]*))?\. /, (m) => ({ k: 'street', ...(m[1] === 'people wearing this' ? {} : { who: m[1].split(' or ') }), ...(m[2] ? { in: list(m[2]) } : {}) }));
  eat(/ There's no fixed spot for this drop\./, () => ({ k: 'street' }));
  eat(/ Buy the full outfit first\. You can then wear this piece on its own\./, () => ({ k: 'outfit' }));
  eat(/ (?:A reward for|Players report getting this in) the mission (.*?)\.? $/, (m) => ({ k: 'mission', m: list(m[1]), ...(/Players/.test(m[0]) ? { r: 1 } : {}) }));
  eat(/ (?:Appears in \w+'s wardrobe|Unlocks) around the mission (.*?)\. (?:Includes .*)?$/, (m) => ({ k: 'mission', m: [m[1]], a: 1 }));
  eat(/ You wear this during a mission\. .*wardrobe\. /, () => ({ k: 'worn' }));
  eat(/ Part of the Luxury Watches collection of 34 collectibles\./, () => ({ k: 'watch' })); eat(/ Part of a set of \d collectibles\./, () => ({ k: 'map' }));
  eat(/ Found in a (lockbox|large safe|small safe)\./, (m) => ({ k: w?.k ?? 'map', box: m[1].split(' ').at(-1) }));
  eat(/ Picked up (?:somewhere in Leonida|during a mission or activity)\./, () => ({ k: w?.k ?? 'map' }));
  eat(/ (?:A reward from a mission or activity; which one is not confirmed|Check your wardrobe after you earn or pick this up\. It goes straight there|Stores sell it only after an in-game reward unlocks it; which one is not confirmed)\./, () => ({ k: 'unknown' }));
  return { ...w, left: s.trim() };
}
const pages = [...new Set([...(await get(BASE)).matchAll(/href="\/clothing\/([a-z0-9-]+)\/"/g)].map((m) => m[1]))].filter((p) => p !== 'free' && !/tattoo|hair|makeup|nails|creative/.test(p));
const models = new Map(), unread = [], used = new Set(); let pieces = 0;
const seen = new Set();
for (const page of pages) for (const part of (await get(`${BASE}${page}/`)).split('<li id="').slice(1)) {
  const x = part.split('<h2')[0]; if (!/class="item-card"/.test(x.slice(0, 300))) continue;
  const sold = [...x.matchAll(/href="\/stores\/[^"]+">([\s\S]*?)<\/a>/g)].map((m) => clean(m[1])); if (+(/data-price="(\d+)"/.exec(x)?.[1] ?? 0) && sold.length) continue;
  const full = clean(/data-item-name[^>]*>([\s\S]*?)<\/a>/.exec(x)?.[1]), w = (/data-wearer="(\w+)"/.exec(x)?.[1] ?? 'both').toLowerCase(), [, n, raw] = /^(.*?)(?: \(([^()]*)\))?$/.exec(full);
  if (seen.has(full + w)) continue; seen.add(full + w); pieces++;
  const z = kindOf(page, n), note = [...x.matchAll(/class="item-note"[^>]*>([\s\S]*?)<\/p>/g)].map((m) => clean(m[1])).join(' '), { left, ...v } = way(note);
  const tip = tips.find((t) => t.n.includes(n) && (!t.w || t.w === w) && v.k !== 'street' && v.k !== 'outfit');
  if (tip) { used.add(tip); if (tip.t) { v.k = tip.cat ? 'activity' : tip.pins && !tip.miss ? 'map' : v.k === 'mission' ? 'mission' : 'activity'; delete v.m; delete v.box; v.tip = tips.indexOf(tip); } }
  const at = sold.map((s) => shops.findIndex((q) => q.n === s)).filter((i) => i >= 0);
  if (!v.k) v.k = v.u || sold.length ? 'shop' : 'unknown';
  if (left && !tip?.t && !/^(Stores sell|Hand in)/.test(left)) unread.push(`${full}: ${left}`);
  if (sold.length && v.k !== 'activity') { v.sold = sold; if (at.length) v.s = at; }
  const colour = raw?.replace(/,? ?NPC Variant/, ''), key = [n, w, z].join('|'), m = models.get(key) ?? { n, w, z, ways: new Map() }, wk = JSON.stringify(v), g = m.ways.get(wk) ?? { ...v, c: [] };
  if (colour && colour !== 'Unknown' && !g.c.includes(colour)) g.c.push(colour);
  if (tip) { if (tip.at !== undefined) m.at = tip.at; if (tip.miss) m.miss = 1; }
  m.ways.set(wk, g); models.set(key, m);
}
const ids = new Set(), items = [...models.values()].sort((a, b) => a.n.localeCompare(b.n, 'en') || a.w.localeCompare(b.w)).map(({ ways, ...m }) => {
  const id = `found-${m.w}-${m.z}-${m.n.normalize('NFD').replace(/[\u0300-\u036f']/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;
  if (ids.has(id)) throw new Error('Repeated id ' + id); ids.add(id);
  return { id, ...m, ways: [...ways.values()].map((g) => { if (!g.c.length) delete g.c; else g.c.sort(); return g; }) };
});
await writeFile(new URL('../data/found.json', import.meta.url), `{"tips":[\n${tips.map((t) => ' ' + JSON.stringify(t.t ? { t: t.t, ...(t.pins ? { p: t.pins } : {}), ...(t.egg ? { egg: t.egg } : {}), ...(t.cat ? { cat: t.cat } : {}), ...(t.spoil ? { spoil: 1 } : {}) } : null)).join(',\n')}\n],"items":[\n${items.map((i) => ' ' + JSON.stringify(i)).join(',\n')}\n]}\n`);
const by = {}; for (const i of items) for (const k of new Set(i.ways.map((w) => w.k))) by[k] = (by[k] ?? 0) + 1;
console.log(`${items.length} models, ${pieces} pieces`, by, 'who', [...new Set(items.flatMap((i) => i.ways.flatMap((w) => w.who ?? [])))].join(', '));
console.log('not understood:', unread); console.log('tips without a piece:', tips.filter((t) => !used.has(t)).map((t) => t.n.join()));
