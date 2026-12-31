// Vehicles: how to get the special ones, step by step, and the 281 Standouts to tick by collection.
import { place, sources } from './data';
import { F, openFilm, showLoop } from './film';
import { num, t, tx, type Text } from './i18n';
import { isDone, prefs, setDone } from './store';
import { coverArt, esc, fold, heroArt, icon, official, tick } from './ui';

/** `pic`: which frame of the video shows the vehicle (0 is its cover). */
interface Film { id: string; by: string; pic: number }
export interface Car { id: string; n: string; g: string; a: string; p?: string[]; /** Seconds of the video that show it. */ t: [number, number] }
export interface Guide { id: string; kind: string; n: Text; when: Text; gift: Text; cars?: string[]; film?: Film; src: string[]; steps: { t: Text; p?: string[]; film?: Film }[]; doubt?: Text }
let cars: Car[] = [], guides: Guide[] = [], byPin = new Map<string, Guide>(), byCar = new Map<string, Guide>(), pending: Promise<void> | undefined;
export const loadCars = () => (pending ??= Promise.all([import('../data/cars.json'), import('../data/car-guides.json')]).then(([{ default: c }, { default: g }]) => {
  cars = c as Car[]; guides = g as unknown as Guide[];
  for (const x of guides) { for (const id of x.cars ?? []) byCar.set(id, x); for (const s of x.steps) for (const p of s.p ?? []) if (!byPin.has(p) && place.get(p)?.c !== 'garage' && place.get(p)?.c !== 'fence') byPin.set(p, x); }
}, () => { pending = undefined; }));
export const guideAt = (pin: string) => byPin.get(pin);
export const carIndex = () => [...guides.map((x) => ({ key: fold(`${tx(x.n)} ${x.n.en} ${x.gift.en}`), kind: 'car' as const, ref: { href: `#/wiki/vehicles/${x.id}`, n: tx(x.n), s: tx(x.when) } })),
  ...cars.filter((c) => !c.p).map((c) => ({ key: fold(`${c.n} ${c.a}`), kind: 'car' as const, ref: { href: `#/wiki/vehicles?find=${encodeURIComponent(c.n)}`, n: c.n, s: c.a } }))];

const w = (en: string, pt: string, es: string): Text => ({ en, 'pt-BR': pt, es });
const S = {
  title: w('Vehicles', 'Veículos', 'Vehículos'), sub: w('How to get the special ones, step by step', 'Como pegar os especiais, passo a passo', 'Cómo conseguir los especiales, paso a paso'),
  count: w('of 281 Standouts found', 'de 281 destaques achados', 'de 281 destacados encontrados'), how: w('How to get', 'Como pegar', 'Cómo conseguir'), all: w('All 281', 'Todos os 281', 'Los 281'), hide: w('Not done', 'Não feitos', 'Sin hacer'),
  intro: w('Standouts are one-off vehicles, in 25 collections. They do not count towards the 100%: the goal is 200 ordinary models scanned with WAiNK.', 'Destaques são veículos únicos, em 25 coleções. Eles não contam para o 100%: a meta é escanear 200 modelos comuns com o WAiNK.', 'Los destacados son vehículos únicos, en 25 colecciones. No cuentan para el 100%: la meta es escanear 200 modelos comunes con WAiNK.'),
  goal: w('Open the goal', 'Abrir a meta', 'Abrir la meta'), find: w('Find a vehicle or an area', 'Busque um veículo ou bairro', 'Busca un vehículo o una zona'), none: w('No vehicle matches.', 'Nenhum veículo com estes filtros.', 'Ningún vehículo con estos filtros.'),
  back: w('All vehicles', 'Todos os veículos', 'Todos los vehículos'), when: w('When', 'Quando', 'Cuándo'), gift: w('You get', 'Você ganha', 'Consigues'), steps: w('Steps', 'Passos', 'Pasos'), doubt: w('Good to know', 'Bom saber', 'Conviene saber'),
  pic: w('Picture', 'Imagem', 'Imagen'),
  see: w('Watch this collection', 'Ver esta coleção', 'Ver esta colección'), place: w('spot', 'ponto', 'punto'), type: w('Official capture of the game. It shows the style of the collection, not each vehicle.', 'Captura oficial do jogo. Mostra o estilo da coleção, não cada veículo.', 'Captura oficial del juego. Muestra el estilo de la colección, no cada vehículo.'),
  note: w('Written from the guides below. Not checked in the game by this project yet.', 'Escrito a partir dos guias abaixo. Ainda não conferido no jogo por este projeto.', 'Escrito a partir de las guías de abajo. Este proyecto aún no lo ha comprobado en el juego.'),
  frames: w('The pictures are frames of the videos, shown by YouTube. They need internet.', 'As imagens são quadros dos vídeos, mostrados pelo YouTube. Precisam de internet.', 'Las imágenes son fotogramas de los vídeos, mostrados por YouTube. Necesitan internet.'),
  list: w('Pictures play inside the app, from YouTube, and need internet. Names and areas come from a guide of the community. Not checked in the game by this project yet.', 'As imagens tocam dentro do app, pelo YouTube, e precisam de internet. Nomes e lugares vêm de um guia da comunidade. Ainda não conferidos no jogo por este projeto.', 'Las imágenes se ven dentro de la app, desde YouTube, y necesitan internet. Nombres y zonas vienen de una guía de la comunidad. Este proyecto aún no los ha comprobado en el juego.'),
};
const KINDS: Record<string, Text> = { job: w('Jobs', 'Trabalhos', 'Encargos'), code: w('Garage code', 'Código de garagem', 'Código de garaje'), hidden: w('Hidden', 'Escondido', 'Escondido'), parked: w('Parked', 'Estacionado', 'Aparcado'), military: w('Military', 'Militar', 'Militar'), air: w('Aircraft', 'Aéreo', 'Aéreo'), boat: w('Boat', 'Barco', 'Barco') };
/** Name in the game, start in the video that shows all of them, and an official capture. */
const SETS: Record<string, [string, number, string]> = { 'ultra-luxe': ['Ultra-Luxe', 97, 'set-luxe'], 'street-racer': ['Street Racer', 194, 'card-vehicle'], 'stock-car': ['Stock Car', 269, 'card-vehicle'], 'race-bikes': ['Race Bikes', 305, 'card-stunt'], 'demolition-derby': ['Demolition Derby', 359, 'set-mud'], mudder: ['Mudder', 385, 'set-mud'], donks: ['Donks', 416, 'card-style'], lowriders: ['Lowriders', 448, 'card-style'], 'hot-rods': ['Hot Rods', 473, 'card-style'], 'ripped-shredded': ['Ripped & Shredded', 514, 'set-dirt'], retro: ['Retro', 575, 'card-style'], 'all-terrain': ['All-Terrain', 665, 'set-dirt'], driveshaft: ['DriveShaft Famous', 736, 'card-vehicle'], chopper: ['Chopper', 778, 'set-chopper'], topper: ['Topper', 809, 'card-style'], 'blinged-up': ['Blinged Up', 847, 'set-luxe'], girlypop: ['Girlypop', 917, 'set-luxe'], patriot: ['Patriot', 995, 'card-activity'], 'swamp-style': ['Swamp Style', 1048, 'set-swamp'], 'leonida-man': ['Leonida Man', 1093, 'set-scooter'], 'fine-art': ['Fine Art', 1212, 'card-style'], 'law-order': ['Law & Order', 1287, 'set-police'], 'clout-chaser': ['Clout Chaser', 1319, 'set-luxe'], 'pedal-power': ['Pedal Power', 1359, 'set-scooter'], throwback: ['Throwback', 1390, 'card-vehicle'] };
let tab = 'how', find = '';
export const openCars = (q: string | null) => { find = q ?? ''; if (q) tab = 'all'; };
export const setCars = (g: string) => { tab = g; find = ''; };
const got = (c: Car) => isDone(c.id) || !!c.p?.some(isDone);
export const tickCar = (id: string) => { const c = cars.find((x) => x.id === id)!; if (!got(c)) setDone(id, true); else for (const k of [id, ...(c.p ?? [])]) if (isDone(k)) setDone(k, false); };
const key = (g: Guide, i: number) => `get:${g.id}:${i}`, made = (g: Guide) => g.steps.filter((_, i) => isDone(key(g, i))).length;
export const tickCarStep = (id: string, i: number) => { const k = `get:${id}:${i}`; setDone(k, !isDone(k)); };
export function carFilm(ref: string) {
  if (SETS[ref]) { openFilm({ id: 'fXEx7k7U2Qk', by: 'Atlas Baudelaire', start: SETS[ref][1], title: SETS[ref][0] }); return; }
  const [id, i] = ref.split(':'), g = guides.find((x) => x.id === id), f = i ? g?.steps[Number(i)].film : g?.film;
  if (g && f) openFilm({ ...f, start: 0, title: tx(g.n) });
}
/** The picture of one vehicle, inside the app. The arrows follow the list on the screen. */
export function carShot(id: string) {
  const c = cars.find((x) => x.id === id)!, note = `${SETS[c.g][0]} · ${c.a} · ${tx(F.by)} Atlas Baudelaire`;
  const step = (by: number) => {
    const all = [...document.querySelectorAll<HTMLElement>('#cars [data-car-shot]')], i = all.findIndex((b) => b.dataset.carShot === shown);
    if (all.length) carShot(all[(i + by + all.length) % all.length].dataset.carShot!);
  };
  if (!showLoop('fXEx7k7U2Qk', c.n, note, c.t) && !openFilm({ id: 'fXEx7k7U2Qk', by: 'Atlas Baudelaire', start: Math.floor(c.t[0]), title: c.n, note: `${SETS[c.g][0]} · ${c.a}`, loop: c.t, step })) return;
  shown = id; mark(true);
}
let shown = '';
const mark = (move = false) => document.querySelectorAll<HTMLElement>('#cars li').forEach((l) => { const on = !!document.getElementById('film') && !!l.querySelector(`[data-car-shot="${CSS.escape(shown || '-')}"]`); l.classList.toggle('shown', on); if (on && move) l.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
const shot = (f?: Film) => (f ? `<img class="shot" loading="lazy" alt="" src="https://i.ytimg.com/vi/${f.id}/hq${f.pic || 'default'}.jpg" style="background-image:url(${official('card-vehicle')})">` : `<img class="shot" loading="lazy" alt="" src="${official('card-vehicle')}">`);
export const carTile = () => `<li><a href="#/wiki/vehicles">${coverArt('card-vehicle', 'highway')}<b>${tx(S.title)}</b><small>${tx(S.sub)}</small></a></li>`;
const row = (c: Car) => {
  const on = got(c), g = byCar.get(c.id), n = c.p?.length ?? 0;
  return `<li class="${on ? 'met' : ''}">${tick(`data-car="${c.id}"`, on, c.n)}<div class="grow"><b>${esc(c.n)}</b><small>${tab === 'all' ? `${esc(SETS[c.g][0])} · ` : ''}${esc(c.a)}</small><span class="row"><button class="text" data-car-shot="${c.id}" aria-label="${tx(S.pic)}: ${esc(c.n)}">${icon('camera')}${tx(S.pic)}</button>${(c.p ?? []).map((p, i) => `<a class="text" href="#/map?p=${p}" aria-label="${esc(c.n)}: ${tx(S.place)} ${i + 1}">${icon('map-pin')}${n === 1 ? t('seeMap') : i + 1}</a>`).join('')}${g ? `<a class="text" href="#/wiki/vehicles/${g.id}">${icon('list-checks')}${tx(S.how)}</a>` : ''}</span></div>${g?.film && g.cars!.length === 1 ? `<a class="mini" href="#/wiki/vehicles/${g.id}" tabindex="-1" aria-hidden="true">${shot(g.film)}</a>` : ''}</li>`;
};
const rows = () => cars.filter((c) => (tab === 'all' || c.g === tab) && (!prefs.hideDone || !got(c)) && (!find || fold(find).split(/\s+/).every((q) => fold(`${c.n} ${c.a}`).includes(q)))).map(row).join('') || `<li class="empty">${tx(S.none)}</li>`;
const steps = (g: Guide) => `<ol class="list steps">${g.steps.map((s, i) => { const on = isDone(key(g, i)), many = (s.p?.length ?? 0) > 1; return `<li class="${on ? 'met' : ''}">${tick(`data-car-step="${g.id}:${i}"`, on, `${i + 1}. ${tx(s.t)}`)}<div class="grow"><p><b>${i + 1}.</b> ${esc(tx(s.t))}</p>${s.film ? `<button class="scene" data-car-film="${g.id}:${i}" aria-label="${tx(F.watch)}: ${i + 1}">${shot(s.film)}${icon('play')}</button>` : ''}${s.p ? `<span class="row">${s.p.map((p) => `<a class="text" href="#/map?p=${p}">${icon('map-pin')}${many ? esc(place.get(p)?.n.replace(/ \(.*/, '') ?? '') : t('seeMap')}</a>`).join('')}</span>` : ''}</div></li>`; }).join('')}</ol>`;
function guideView(g: Guide) {
  const by = [...new Set([g.film, ...g.steps.map((s) => s.film)].flatMap((f) => (f ? [f.by] : [])))];
  return `<a class="text back" href="#/wiki/vehicles">${icon('arrow-left')}${tx(S.back)}</a><h1>${esc(tx(g.n))}</h1>
  ${g.film ? `<button class="scene big" data-car-film="${g.id}" aria-label="${tx(F.watch)}">${shot(g.film)}<span>${icon('play')}${tx(F.watch)}</span></button>` : ''}
  <dl class="egg-facts"><div>${icon('clock')}<dt>${tx(S.when)}</dt><dd>${esc(tx(g.when))}</dd></div><div>${icon('gift')}<dt>${tx(S.gift)}</dt><dd>${esc(tx(g.gift))}</dd></div></dl>
  <h3>${tx(S.steps)} <small>${made(g)}/${g.steps.length}</small></h3>${steps(g)}
  ${g.doubt ? `<h3>${tx(S.doubt)}</h3><p>${esc(tx(g.doubt))}</p>` : ''}
  <h3>${t('sources')}</h3><p class="note">${tx(S.note)}</p><p class="note">${g.src.map((i) => esc(sources.find((s) => s.id === i)!.title)).join('; ')}.${by.length ? ` ${tx(F.by)} ${esc(by.join(', '))}. ${tx(S.frames)}` : ''}</p>`;
}
export function carsView(id: string) {
  if (!cars.length) return `<h1>${tx(S.title)}</h1>`;
  const g = guides.find((x) => x.id === id);
  if (g) return guideView(g);
  const n = cars.filter(got).length, set = SETS[tab], of = (k: string) => cars.filter((c) => c.g === k), chip = (k: string, name: string, extra = '') => `<button data-cars="${k}" aria-pressed="${tab === k}">${esc(name)}${extra}</button>`;
  return `<a class="text back" href="#/wiki">${icon('arrow-left')}${t('back')}</a><h1>${tx(S.title)}</h1><div class="hero" ${heroArt(set?.[2] ?? 'card-vehicle', 'highway')}><strong>${num(set ? of(tab).filter(got).length : n)}${set ? `/${of(tab).length}` : ''}</strong><span>${set ? esc(set[0]) : tx(S.count)}</span></div>
  <div class="chips strip" role="group">${chip('how', tx(S.how), ` <small>${guides.length}</small>`)}${chip('all', tx(S.all))}${Object.entries(SETS).map(([k, x]) => chip(k, x[0], ` <small>${of(k).filter(got).length}/${of(k).length}</small>`)).join('')}</div>
  ${tab === 'how' ? `<p>${tx(S.intro)} <a href="#/goals?at=vehicles">${tx(S.goal)}</a></p><ul class="covers garage">${guides.map((x) => { const d = made(x), all = d === x.steps.length; return `<li class="${all ? 'met' : ''}"><a href="#/wiki/vehicles/${x.id}">${shot(x.film)}<i class="tag">${all ? icon('check') : ''}${tx(KINDS[x.kind])}</i><b>${esc(tx(x.n))}</b><small>${d ? `${d}/${x.steps.length} · ` : ''}${esc(tx(x.when))}</small></a></li>`; }).join('')}</ul><p class="note">${tx(S.frames)}</p>`
    : `<div class="sift ink"><input id="car-find" type="search" value="${esc(find)}" placeholder="${tx(S.find)}" aria-label="${tx(S.find)}" autocomplete="off"></div><div class="chips"><button id="hide" aria-pressed="${prefs.hideDone}">${tx(S.hide)}</button>${set ? `<button data-car-film="${tab}">${icon('play')}${tx(S.see)}</button>` : ''}</div><ul class="list" id="cars">${rows()}</ul><p class="note">${set ? `${tx(S.type)} ` : ''}${tx(S.list)}</p>`}`;
}
document.addEventListener('input', (e) => { const i = e.target as HTMLInputElement; if (i.id === 'car-find') { find = i.value.trim(); document.getElementById('cars')!.innerHTML = rows(); } });
