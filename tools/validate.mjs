// Checks every data file. Runs before each build and in CI.
import { readFile, readdir } from 'node:fs/promises';
const root = new URL('../', import.meta.url);
const read = async (p) => JSON.parse(await readFile(new URL(p, root), 'utf8'));
const errors = [];
const bad = (m) => errors.push(m);
const LANGS = ['en', 'pt-BR', 'es'];
const texts = (o, w) => { for (const l of LANGS) if (!o?.[l]?.trim()) bad(`${w}: missing ${l}`); };
const unique = (list, w) => { const s = new Set(); for (const x of list) { if (s.has(x)) bad(`${w}: repeated id ${x}`); s.add(x); } return s; };

const [cats, trophies, goals, sources, wiki, open, community] = await Promise.all(['data/categories.json', 'data/trophies.json', 'data/completion.json', 'data/sources.json', 'content/wiki/index.json', 'data/places/openmap.json', 'data/places/community.json'].map(read));
const icons = await read('src/icons.json');
const C = unique(cats.map((c) => c.id), 'categories'), S = unique(sources.map((s) => s.id), 'sources');
unique([...open.places.map((p) => p.id), ...trophies.map((t) => t.id)], 'places and trophies');
unique(community.places.map((p) => p.id), 'community');
for (const s of sources) if (!/^https:\/\//.test(s.url) || !s.license || !/^\d{4}-\d\d-\d\d$/.test(s.accessed)) bad(`source ${s.id}: needs url, license and date`);
for (const c of cats) { texts(c.name, `category ${c.id}`); if (!icons[c.icon]) bad(`category ${c.id}: icon ${c.icon} missing, run npm run icons`); if (c.total && !S.has(c.totalSource)) bad(`category ${c.id}: total without source`); }
for (const [file, list] of [['openmap', open.places], ['community', community.places]]) for (const p of list) {
  const w = `${file} ${p.id}`;
  if (!/^[\w-]+$/.test(p.id ?? '')) bad(`${w}: bad id`);
  if (!C.has(p.c)) bad(`${w}: unknown category ${p.c}`);
  if (!p.n?.trim()) bad(`${w}: no name`);
  if (![p.x, p.y].every((v) => Number.isInteger(v) && Math.abs(v) <= 16384)) bad(`${w}: position outside the map`);
  if (![1, 2, 3].includes(p.k)) bad(`${w}: confirmation must be 1, 2 or 3`);
  if (file === 'community' && !/^https:\/\//.test(p.proof ?? '')) bad(`${w}: needs a proof link`);
  if (file === 'openmap' && p.k === 3) bad(`${w}: imported data cannot be "verified in game"`);
}
for (const x of [...trophies, ...goals]) { texts(x.name && typeof x.name === 'object' ? x.name : x.how, x.id); for (const c of x.categories) if (!C.has(c)) bad(`${x.id}: unknown category ${c}`); for (const s of x.sources) if (!S.has(s)) bad(`${x.id}: unknown source ${s}`); }
for (const g of goals) {
  if (g.total && g.required > g.total) bad(`goal ${g.id}: needs more than exist`);
  const pins = open.places.filter((p) => g.categories.includes(p.c)).length;
  if (g.auto && pins !== g.total) bad(`goal ${g.id}: auto needs pins (${pins}) equal to total (${g.total})`);
}
const looks = [...await read('data/styles.json'), ...await read('data/tattoos.json')], P = new Map(open.places.map((p) => [p.id, p.c]));
unique(looks.map((l) => l.id), 'styles');
for (const l of looks) {
  const w = `style ${l.id}`;
  if (!l.n?.trim()) bad(`${w}: no name`);
  if (!['hair', 'haircolor', 'beard', 'beardcolor', 'makeup', 'nails', 'tattoo'].includes(l.k) || !['jason', 'lucia', 'both'].includes(l.w)) bad(`${w}: bad kind or character`);
  const ink = l.k === 'tattoo';
  if (ink && !['head-neck', 'torso', 'back', 'left-arm', 'right-arm', 'front-legs', 'left-leg', 'right-leg', 'back-legs', 'back-left-leg', 'back-right-leg'].includes(l.z)) bad(`${w}: bad body part`);
  if (l.h) texts(l.h, `${w} unlock`); else if (l.u === 'reward') bad(`${w}: reward without a text`);
  if (ink ? false : l.at ? !/^[\w-]+\/#[\w-]+$/.test(l.at) : !(l.k === 'hair' && l.s.length)) bad(`${w}: bad guide link`);
  if (l.f && !['h', 'g'].includes(l.f)) bad(`${w}: bad photo source`);
  if (l.u && !['magazine', 'ultimate', 'pack', 'locked', 'reward'].includes(l.u)) bad(`${w}: bad unlock`);
  if (!l.s.length && l.u !== 'locked') bad(`${w}: no salon`);
  for (const s of l.s) if (P.get(s) !== (ink ? 'tattoo' : 'salon')) bad(`${w}: ${s} is not a salon`);
  if (l.m && !(ink ? /^tattoomag$/ : /^style/).test(P.get(l.m) ?? '')) bad(`${w}: ${l.m} is not a style magazine`);
  for (const p of [l.price, l.long, l.short]) if (p !== undefined && !(Number.isInteger(p) && p > 0 && p < (ink ? 20000 : 1000))) bad(`${w}: strange price ${p}`);
  for (const s of l.by) if (!S.has(s)) bad(`${w}: unknown source ${s}`);
}
const wear = await read('data/clothes.json'), KINDS = ['top', 'jacket', 'bottom', 'onepiece', 'shoes', 'headwear', 'eyewear', 'mask', 'jewelry', 'swim', 'underwear', 'piercing', 'other'];
unique(wear.items.map((i) => i.id), 'clothes');
for (const s of wear.shops) { for (const p of s.pins) if (!P.has(p)) bad(`shop ${s.n}: unknown pin ${p}`); if (s.near && !P.has(s.near[0])) bad(`shop ${s.n}: unknown neighbour`); for (const [v, at = 0] of Object.values(s.film ?? {})) if (!/^[\w-]{11}$/.test(v) || !Number.isInteger(at)) bad(`shop ${s.n}: bad video`); }
for (const i of wear.items) if (!i.n?.trim() || !KINDS.includes(i.z) || !['jason', 'lucia', 'both'].includes(i.w) || !(Number.isInteger(i.p) && i.p > 0) || !i.s.length || i.s.some((s) => !wear.shops[s])) bad(`clothes ${i.id}: bad entry`);
const found = await read('data/found.json'), WAYS = ['street', 'map', 'activity', 'mission', 'outfit', 'watch', 'shop', 'worn', 'unknown'];
unique(found.items.map((i) => i.id), 'found clothes');
for (const [n, x] of found.tips.entries()) if (x) { for (const l of LANGS) if (!x.t[l]?.trim()) bad(`tip ${n}: missing ${l}`); for (const p of x.p ?? []) if (!P.has(p)) bad(`tip ${n}: unknown pin ${p}`); }
for (const i of found.items) if (!i.n?.trim() || !KINDS.includes(i.z) || !['jason', 'lucia', 'both'].includes(i.w) || !i.ways.length || i.ways.some((x) => !WAYS.includes(x.k) || (x.tip !== undefined && !found.tips[x.tip]) || x.s?.some((s) => !wear.shops[s]))) bad(`found ${i.id}: bad entry`);
const towns = await read('data/districts.json'); unique(towns.map((d) => d.id), 'districts'); unique(towns.flatMap((d) => d.p), 'pins in districts');
for (const d of towns) for (const p of d.p) if (!P.has(p)) bad(`district ${d.id}: unknown pin ${p}`);
const wild = await read('data/animals.json'), real = await read('data/real.json'), townIds = new Set(towns.map((d) => d.id)); unique(wild.map((a) => a.id), 'animals');
if (wild.length !== goals.find((g) => g.id === 'animals').total) bad(`animals: ${wild.length} in the list`);
for (const a of wild) if (!(a.t?.[0] > 20 && a.t[1] - a.t[0] >= 3 && a.t[1] - a.t[0] <= 15 && a.t[1] < 10092)) bad(`animal ${a.id}: no picture`);
unique(wild.map((a) => a.t?.join()), 'pictures of animals');
const rare = await read('data/animal-extras.json'); unique(rare.map((x) => x.id), 'rare animals');
for (const x of rare) if (!P.has(x.p) || !/^[\w-]{11}$/.test(x.film.id) || !x.film.by || !(x.t[1] > x.t[0]) || LANGS.some((l) => !x.n[l]?.trim() || !x.d[l]?.trim())) bad(`rare animal ${x.id}: bad entry`);
for (const a of wild) for (const p of a.p ?? []) if (!P.has(p)) bad(`animal ${a.id}: unknown pin ${p}`);
for (const r of real) if (!r.n || !r.r || (r.d && !townIds.has(r.d))) bad(`real place ${r.n}: bad entry`);
const rides = await read('data/cars.json'), ways = await read('data/car-guides.json'), rideIds = new Set(rides.map((c) => c.id)); unique(rides.map((c) => c.id), 'vehicles'); unique(ways.map((g) => g.id), 'vehicle guides');
if (rides.length !== 281) bad(`vehicles: ${rides.length} in the list`);
for (const c of rides) if (!(c.t?.[0] > 97 && c.t[1] - c.t[0] >= 1.5 && c.t[1] < 1430)) bad(`vehicle ${c.id}: no picture`);
for (const c of rides) for (const p of c.p ?? []) if (!P.has(p)) bad(`vehicle ${c.id}: unknown pin ${p}`);
const film = (f, w) => { if (!/^[\w-]{11}$/.test(f.id) || !f.by || ![0, 1, 2, 3].includes(f.pic)) bad(`${w}: bad video`); };
for (const g of ways) {
  const w = `vehicle guide ${g.id}`;
  for (const k of ['n', 'when', 'gift', ...(g.doubt ? ['doubt'] : [])]) texts(g[k], `${w} ${k}`);
  if (g.film) film(g.film, w); if (!g.src.length) bad(`${w}: no sources`);
  for (const s of g.src) if (!S.has(s)) bad(`${w}: unknown source ${s}`);
  for (const c of g.cars ?? []) if (!rideIds.has(c)) bad(`${w}: unknown vehicle ${c}`);
  g.steps.forEach((s, i) => { texts(s.t, `${w} step ${i + 1}`); if (s.film) film(s.film, w); for (const p of s.p ?? []) if (!P.has(p)) bad(`${w}: unknown pin ${p}`); });
}
const eggs = await read('data/eggs.json');
unique(eggs.map((e) => e.id), 'eggs');
for (const e of eggs) {
  const w = `egg ${e.id}`;
  for (const k of ['n', 'when', 'gift']) texts(e[k], `${w} ${k}`);
  for (const k of ['doubt', 'spoil']) if (e[k]) texts(e[k], `${w} ${k}`);
  if (!icons[e.icon]) bad(`${w}: icon ${e.icon} missing, run npm run icons`);
  if (!/^[\w-]{11}$/.test(e.film?.id ?? '') || !e.film.by) bad(`${w}: needs a video and its author`);
  if (!e.src.length) bad(`${w}: no sources`);
  for (const s of e.src) if (!S.has(s)) bad(`${w}: unknown source ${s}`);
  e.steps.forEach((s, i) => { texts(s.t, `${w} step ${i + 1}`); for (const p of s.p ?? []) if (!P.has(p)) bad(`${w}: unknown pin ${p}`); });
}
const story = await read('data/chapters.json'), shots = new Set(await readdir(new URL('public/official/', root)));
if (story.map((c) => c.missions.length).join() !== '22,11,26,25,7') bad('chapters: not the 91 missions');
unique(story.flatMap((c) => c.missions.map((m) => m.id)), 'missions');
for (const c of story) {
  const w = `chapter ${c.n}`, own = new Set(c.missions.map((m) => m.id)), yt = /^[\w-]{11}$/;
  if (!shots.has(`${c.photo}.webp`)) bad(`${w}: no photo`); if (!own.has(c.end.m)) bad(`${w}: unknown last mission`); unique(c.side.map((s) => s.id), `items of ${w}`);
  for (const [x, k] of [[c.home.t, 'home'], [c.play, 'play'], [c.end.t, 'end'], ...c.end.before.map((b) => [b, 'before']), ...c.more.map((m) => [m.t, 'more'])]) texts(x, `${w} ${k}`);
  for (const m of c.missions) { texts(m.d, `mission ${m.id}`); texts(m.at, `mission ${m.id} place`); if (!yt.test(m.v) || ![1, 2, 3].includes(m.pic) || !(m.len > 60)) bad(`mission ${m.id}: bad video`); }
  for (const s of c.side) { for (const k of ['n', 'when', 'how']) texts(s[k], `${w} ${s.id} ${k}`); if (!s.f || !yt.test(s.f[0]) || !s.f[1] || !(s.f[2] >= 0)) bad(`${w} ${s.id}: bad video`); const [pv, pn, pb] = s.img ?? [s.f?.[0], s.f?.[3], s.f?.[1]]; if (!yt.test(pv) || ![0, 1, 2, 3].includes(pn) || !pb) bad(`${w} ${s.id}: no picture`); if ((s.m && !own.has(s.m)) || (s.in && !own.has(s.in))) bad(`${w} ${s.id}: unknown mission`); }
  for (const p of [c.home.p, ...c.side.flatMap((s) => s.p ?? []), ...c.more.map((m) => m.href.match(/[?&]p=([\w-]+)/)?.[1])]) if (p && !P.has(p)) bad(`${w}: unknown pin ${p}`);
  for (const m of c.more) if (!icons[m.icon]) bad(`${w}: icon ${m.icon} missing`); for (const x of c.tro) if (!trophies.some((y) => y.id === x)) bad(`${w}: unknown trophy ${x}`);
  for (const h of [...c.more.map((m) => m.href), ...c.side.map((s) => s.go)]) { const [, a, b] = h?.match(/#\/(?:wiki\/)?(eggs|vehicles)\/([\w-]+)/) ?? []; if (b && !(a === 'eggs' ? eggs : ways).some((x) => x.id === b)) bad(`${w}: dead link ${h}`); }
}
// A photo needs an author and a right to be here: ours, permitted in writing, or openly licensed.
const photos = await read('data/photos.json'), lookIds = new Set([...looks, ...wear.items, ...found.items].map((l) => l.id)), stored = await readdir(new URL('public/looks/', root)).catch(() => []);
for (const [id, p] of Object.entries(photos)) {
  if (!lookIds.has(id)) bad(`photo ${id}: unknown look`);
  if (!stored.includes(`${id}.webp`)) bad(`photo ${id}: file missing`);
  if (!p.by || !['own capture', 'with permission', 'CC0 1.0', 'CC BY 4.0', 'CC BY-SA 4.0'].includes(p.license)) bad(`photo ${id}: needs an author and an accepted licence`);
  if (p.license !== 'own capture' && !/^https:\/\//.test(p.proof ?? '')) bad(`photo ${id}: needs a proof link`);
}
for (const f of stored) if (!photos[f.replace(/\.webp$/, '')]) bad(`photo file ${f}: no entry in data/photos.json`);
const files = new Set(await readdir(new URL('content/wiki/', root)));
for (const w of wiki) {
  texts(w.title, `wiki ${w.slug}`); texts(w.summary, `wiki ${w.slug}`);
  for (const c of w.categories) if (!C.has(c)) bad(`wiki ${w.slug}: unknown category ${c}`);
  if (!w.sources.length) bad(`wiki ${w.slug}: no sources`);
  for (const s of w.sources) if (!S.has(s)) bad(`wiki ${w.slug}: unknown source ${s}`);
  for (const l of LANGS) if (!files.has(`${w.slug}.${l}.md`)) bad(`wiki ${w.slug}: no ${l} page`);
    else for (const m of (await readFile(new URL(`content/wiki/${w.slug}.${l}.md`, root), 'utf8')).matchAll(/#\/map\?c=([\w,]+)/g)) for (const c of m[1].split(',')) if (!C.has(c)) bad(`wiki ${w.slug}.${l}: link to unknown category ${c}`);
}
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log(`OK: ${open.places.length} imported and ${community.places.length} community places, ${cats.length} categories, ${looks.length} looks, ${wear.items.length} clothes on sale, ${found.items.length} found or earned, ${Object.keys(photos).length} photos, ${eggs.length} easter eggs, ${story.length} chapters, ${goals.length} goals, ${trophies.length} trophies, ${wiki.length} wiki pages in ${LANGS.length} languages`);
