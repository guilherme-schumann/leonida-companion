// Builds data/animals.json: the 255 entries of the animal log, by tab, with the pins we already have for each one.
// Names come from The Click GG. The total and the size of the eight tabs were also checked against PowerPyx.
import { readFile, writeFile } from 'node:fs/promises';
import { get } from './fetcher.mjs';

const TABS = [['hunting', 'Hunting', 61], ['fish', 'Fish', 35], ['mammal', 'Mammals', 18], ['pet', 'Cats and Dogs', 34], ['reptile', 'Reptiles and Amphibians', 6], ['bird', 'Birds', 60], ['aquatic', 'Aquatic Animals', 18], ['other', 'Other Animals', 23]];
const html = await get('https://www.theclick.gg/?p=134811'), clean = (s) => s.replace(/<[^>]+>/g, '').replace(/&#8217;|&#8216;|&#039;|’|‘/g, "'").replace(/&amp;/g, '&').replace(/&nbsp;|\s+/g, ' ').trim();
const ppx = clean(await get('https://www.powerpyx.com/?p=379993'));
if (!/There are 255 Animals/.test(ppx)) throw new Error('PowerPyx total changed');
const words = (n) => n.toLowerCase().replace(/\(.*\)|^hotspot - /g, '').replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim(), key = (n) => words(n).split(' ').sort().join(' ');
// Pins that use another name for the same animal.
const ALSO = { 'Atlantic Herring': 'Atlantic Thread Herring', 'Florida Gar': 'Leonida Gar', 'Blue Striped Grunt': 'Bluestriped Grunt', 'Spanish Mackerel': 'Atlantic Spanish Mackerel', 'Albino Alligator': 'Albino American Alligator', 'Albino Gators': 'Albino American Alligator', 'Mutant American Crocodile': 'Mutated American Crocodile', 'Mutated American Crocodiles': 'Mutated American Crocodile', 'Mutant Pelican': 'Mutated Eastern Brown Pelican', 'Pristine Northern Albino Raccoon': 'Northern Albino Raccoon', 'Unique Rabbit (soot-spotted cottontail)': 'Soot-Spotted Cottontail Rabbit', 'Tiger in a Cage': 'Bengal Tiger', Manatees: 'Leonida Manatee', 'Blue Peacocks': 'Indian Peacock', 'White-tailed Buck': 'Whitetail Deer', 'Whitetail Doe': 'Whitetail Deer', 'Unique wild hog': 'Unique Wild Boar', 'North American White River Otter': 'White River Otter', 'Blue Axanthic and Super Red Iguanas': 'Blue Axanthic Iguana', 'Albino Alligator (Leaf Links)': 'Albino American Alligator' };
const items = [];
for (const [g, title, size] of TABS) {
  const part = html.split(/<h2/).find((s) => clean('<h2' + s).startsWith(`GTA 6 All Animal Locations: ${title} (${size})`));
  const table = [...part.matchAll(/<table[\s\S]*?<\/table>/g)].at(0)[0], names = [...table.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((m) => clean(m[1])).filter((n) => n && n !== 'Animal');
  if (names.length !== size) throw new Error(`${title}: ${names.length} names, expected ${size}`);
  for (const n of names) items.push({ id: `wild-${n.toLowerCase().replace(/'/g, '').replace(/[^a-z]+/g, '-')}`, n, g });
}
const by = new Map(items.map((i) => [key(i.n), i])), { places } = JSON.parse(await readFile(new URL('../data/places/openmap.json', import.meta.url), 'utf8')), lost = new Set();
for (const p of places) if (p.c === 'hunting' || p.c === 'fishing') {
  const n = p.n.replace(/^Hotspot - /, ''), i = by.get(key(ALSO[n] ?? n));
  if (i) (i.p ??= []).push(p.id); else lost.add(n);
}
// The second of each picture was noted by hand from the video, so it stays.
const old = new Map(JSON.parse(await readFile(new URL('../data/animals.json', import.meta.url), 'utf8')).map((a) => [a.id, a.t]));
for (const i of items) if (old.has(i.id)) i.t = old.get(i.id);
await writeFile(new URL('../data/animals.json', import.meta.url), `[\n${items.map((i) => ' ' + JSON.stringify(i)).join(',\n')}\n]\n`);
console.log(items.length, 'animals,', items.filter((i) => i.p).length, 'with a pin. Pins of no animal:', [...lost].join(', '));
