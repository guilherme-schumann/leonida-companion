// The story, chapter by chapter: what to finish, what can be lost for good, and how to make the most of where you are. Later chapters stay closed until asked.
import { place, sources, trophies } from './data';
import { F, openFilm } from './film';
import { t, tx, type Text } from './i18n';
import { isDone, prefs, savePrefs, setDone, setMany } from './store';
import { coverArt, esc, fold, heroArt, icon, official, tick, toast } from './ui';

/** `pic`: the frame of the video that shows the mission best. `len`: its length in seconds. */
interface Mission { id: string; n: string; w: 'j' | 'l' | 'b'; choice?: 1; at: Text; v: string; pic: number; len: number; pics?: number[]; d: Text }
/** `f`: the video that shows it: id, author, second, best frame. `img`: a frame of another video, when it shows the item better. Frame 0 is the cover of the video. `m`: same tick as that mission. `in`: the mission where it happens. `one`: a single guide says it. `open`: can still be done later. */
interface Side { id: string; k: 'quest' | 'item' | 'money' | 'couple'; n: Text; when: Text; how: Text; f: [string, string, number, number?]; img?: [string, number, string]; p?: string[]; m?: string; in?: string; go?: string; one?: 1; open?: 1 }
interface Chapter { n: number; name: string; area: string; photo: string; home: { t: Text; p?: string }; play: Text; missions: Mission[]; end: { m: string; t: Text; before: Text[] }; side: Side[]; more: { icon: string; t: Text; href: string }[]; tro: string[] }
let all: Chapter[] = [], pending: Promise<void> | undefined;
export const loadChapters = () => (pending ??= import('../data/chapters.json').then(({ default: c }) => { all = c as unknown as Chapter[]; }, () => { pending = undefined; }));

const w = (en: string, pt: string, es: string): Text => ({ en, 'pt-BR': pt, es });
const S = {
  title: w('Chapter by chapter', 'Capítulo por capítulo', 'Capítulo a capítulo'), sub: w('What to finish before you move on', 'O que completar antes de seguir', 'Qué completar antes de seguir'), ch: w('Chapter', 'Capítulo', 'Capítulo'),
  ms: w('Missions', 'Missões', 'Misiones'), side: w("Don't miss", 'Não perca', 'No te pierdas'), more: w('Make the most', 'Aproveite', 'Aprovecha'),
  here: w("I'm in this chapter", 'Estou neste capítulo', 'Estoy en este capítulo'), now: w('You are here', 'Você está aqui', 'Estás aquí'), home: w('Home', 'Casa', 'Casa'), play: w('You play as', 'Você joga com', 'Juegas con'),
  locked: w('You are not here yet', 'Você ainda não chegou aqui', 'Aún no has llegado aquí'), gate: w('This chapter has mission names and pictures that spoil the story.', 'Este capítulo tem nomes e imagens de missões que revelam a história.', 'Este capítulo tiene nombres e imágenes de misiones que revelan la historia.'), peek: w('Show it anyway', 'Mostrar mesmo assim', 'Mostrar de todos modos'),
  stop: w('Point of no return', 'Ponto sem volta', 'Punto sin retorno'), left: w('Still missing before it', 'Ainda falta antes dele', 'Aún falta antes de él'), ready: w('Nothing left behind. You can go.', 'Nada ficou para trás. Pode seguir.', 'No dejas nada atrás. Puedes seguir.'),
  save: w('Save by hand in a new slot first. No mission can be replayed.', 'Antes, salve à mão em um espaço novo. Nenhuma missão pode ser repetida.', 'Antes, guarda a mano en un espacio nuevo. Ninguna misión se puede repetir.'),
  note: w('Nothing here is needed for the 100% or the platinum, says PowerPyx. But it does not come back.', 'Nada daqui é exigido no 100% ou na platina, diz o PowerPyx. Mas não volta mais.', 'Nada de esto hace falta para el 100 % ni el platino, dice PowerPyx. Pero no vuelve.'),
  only: w('This chapter only', 'Só neste capítulo', 'Solo en este capítulo'), later: w('Also open later', 'Também dá depois', 'También después'), one: w('Only one guide says this', 'Só um guia diz isso', 'Solo lo dice una guía'),
  hide: w('Not done', 'Não feitos', 'Sin hacer'), every: w('Mark all missions as done', 'Marcar todas as missões', 'Marcar todas las misiones'), marked: w('missions marked', 'missões marcadas', 'misiones marcadas'), undo: w('Undo', 'Desfazer', 'Deshacer'), none: w('All done here.', 'Tudo feito aqui.', 'Todo hecho aquí.'),
  choice: w('Choice', 'Escolha', 'Elección'), both: w('Jason and Lucia', 'Jason e Lucia', 'Jason y Lucia'), pick: w("Don't miss here", 'Não perca aqui', 'No te pierdas aquí'), print: w('Print', 'Print', 'Captura'), guide: w('Full guide', 'Guia completo', 'Guía completa'), tro: w('Trophies within reach', 'Troféus ao alcance', 'Trofeos al alcance'), pin: w('See on the map', 'Ver no mapa', 'Ver en el mapa'),
  src: w('Written from the guides below. Not checked in the game by this project yet.', 'Escrito a partir dos guias abaixo. Ainda não conferido no jogo por este projeto.', 'Escrito a partir de las guías de abajo. Este proyecto aún no lo ha comprobado en el juego.'),
  frames: w('The prints are frames of the videos, shown by YouTube. They need internet.', 'Os prints são quadros dos vídeos, mostrados pelo YouTube. Precisam de internet.', 'Las capturas son fotogramas de los vídeos, mostrados por YouTube. Necesitan internet.'),
};
const KIND: Record<Side['k'], [string, Text]> = { quest: ['flag', w('Optional missions', 'Missões opcionais', 'Misiones opcionales')], item: ['gem', w('Items', 'Itens', 'Objetos')], money: ['coins', w('Money', 'Dinheiro', 'Dinero')], couple: ['users', w('Jason and Lucia together', 'Jason e Lucia juntos', 'Jason y Lucia juntos')] };
const SRC = ['overgear-missions', 'gtabase-missions', 'beebom-missables', 'stealthy-missables', 'gamertweak-noreturn', 'gameriv-noreturn', 'pcgamer-missions', 'powerpyx-trophies'];
const msKey = (id: string) => `ms:${id}`, sideKey = (s: Side) => (s.m ? msKey(s.m) : `ch:${s.id}`);
const must = (c: Chapter) => c.side.filter((s) => !s.open), sum = (keys: string[]) => keys.filter(isDone).length;
const keys = (c: Chapter) => [...new Set([...c.missions.map((m) => msKey(m.id)), ...must(c).map(sideKey)])];
const here = () => Math.min(5, Math.max(1, Math.floor(prefs.chapter ?? 1)));
const open = (n: number) => n <= here() || prefs.spoilers || seen.has(n);
const seen = new Set<number>();
let tab: 'ms' | 'side' | 'more' = 'ms', shown = '', last = 0;
export const setChapterTab = (k: string) => { tab = k as typeof tab; shown = ''; };
export const setHere = (n: number) => { prefs.chapter = n; savePrefs(); };
export const peekChapter = (n: number) => { seen.add(n); };
export const toggleMission = (id: string) => { shown = shown === id ? '' : id; };
/** Opens one mission or one item, from the search. */
export const openMission = (id: string | null) => { if (!id) return; if (all.some((c) => c.missions.some((m) => m.id === id))) { tab = 'ms'; shown = id; } else tab = 'side'; prefs.hideDone = false; };
export function tickChapter(k: string) { setDone(k, !isDone(k)); }
export function markMissions(n: number) {
  const ids = all[n - 1].missions.map((m) => msKey(m.id)).filter((k) => !isDone(k));
  setMany(ids, true); toast(`${ids.length} ${tx(S.marked)}`, { label: tx(S.undo), run: () => setMany(ids, false) });
}
export function chapterFilm(ref: string) {
  const [id, at] = ref.split('@'), c = all.find((x) => x.missions.some((m) => m.id === id) || x.side.some((s) => s.id === id)), m = c?.missions.find((x) => x.id === id), s = c?.side.find((x) => x.id === id);
  if (m) openFilm({ id: m.v, by: 'GTA Series Videos', start: at ? Math.max(0, Math.floor((m.len * Number(at)) / 4) - 2) : m.id === 'here-kitty-kitty' ? 240 : 0, title: m.n });
  else if (s) openFilm({ id: s.f[0], by: s.f[1], start: s.f[2], title: tx(s.n) });
}
export const chapterIndex = () => all.flatMap((c) => [
  { key: fold(`${S.ch.en} ${tx(S.ch)} ${c.n} ${c.name}`), kind: 'chapter' as const, ref: { n: c.n, href: `#/wiki/chapters/${c.n}`, t: `${tx(S.ch)} ${c.n}`, s: c.name } },
  ...c.missions.map((m) => ({ key: fold(`${m.n} ${tx(S.ms)} mission`), kind: 'chapter' as const, ref: { n: c.n, href: `#/wiki/chapters/${c.n}?m=${m.id}`, t: m.n, s: `${tx(S.ch)} ${c.n} · ${tx(m.at)}` } })),
  ...c.side.map((s) => ({ key: fold(`${tx(s.n)} ${s.n.en}`), kind: 'chapter' as const, ref: { n: c.n, href: `#/wiki/chapters/${c.n}?m=${s.id}`, t: tx(s.n), s: `${tx(S.ch)} ${c.n} · ${tx(s.when)}` } })),
]);
/** Search never shows names of chapters that are still closed. */
export const canSee = (n: number) => open(n);

const thumb = (v: string, n: number, photo: string, big = false) => `<img class="shot" loading="lazy" alt="" src="https://i.ytimg.com/vi/${v}/${big ? 'hq' : 'mq'}${n || 'default'}.jpg" style="background-image:url(${official(photo)})">`;
const who = (m: Mission) => (m.w === 'j' ? 'Jason' : m.w === 'l' ? 'Lucia' : tx(S.both));
const pinRow = (p: string[]) => p.map((x) => `<a class="text" href="#/map?p=${x}">${icon('map-pin')}${p.length > 1 ? esc(place.get(x)?.n.replace(/ \(.*/, '') ?? '') : tx(S.pin)}</a>`).join('');
const sideRow = (c: Chapter, s: Side) => {
  const on = isDone(sideKey(s)), [v, n] = s.img ?? [s.f[0], s.f[3] ?? 0];
  return `<li class="${on ? 'met' : ''}" id="at-${s.id}">${tick(`data-ch="${sideKey(s)}"`, on, tx(s.n))}<div class="grow"><b>${esc(tx(s.n))}</b><small class="when">${icon('clock')}${esc(tx(s.when))}</small><button class="scene" data-ch-film="${s.id}" aria-label="${tx(F.watch)}: ${esc(tx(s.n))}">${thumb(v, n, c.photo, true)}${icon('play')}</button><p>${esc(tx(s.how))}</p>${s.one ? `<small>${tx(S.one)}</small>` : ''}<span class="row">${s.p ? pinRow(s.p) : ''}${s.go ? `<a class="text" href="${s.go}">${icon('list-checks')}${tx(S.guide)}</a>` : ''}</span></div></li>`;
};
const missionRow = (c: Chapter, m: Mission, i: number) => {
  const on = isDone(msKey(m.id)), up = shown === m.id, mine = c.side.filter((s) => s.in === m.id), todo = mine.filter((s) => !isDone(sideKey(s))).length, end = c.end.m === m.id;
  return `<li class="mission ${on ? 'met' : ''} ${up ? 'up' : ''}" id="at-${m.id}">${tick(`data-ch="${msKey(m.id)}"`, on, m.n)}
    <button class="fold" data-ms="${m.id}" aria-expanded="${up}"><span class="grow"><b>${i + 1}. ${esc(m.n)}</b><small>${who(m)} · ${esc(tx(m.at))}</small>${todo ? `<i class="warn">${icon('gem')}${tx(S.pick)}</i>` : ''}${end ? `<i class="warn end">${icon('lock')}${tx(S.stop)}</i>` : ''}</span><span class="mini">${thumb(m.v, m.pic, c.photo)}</span></button>
    ${up ? `<div class="look-more"><div class="prints n${(m.pics ?? [1, 2, 3]).length}">${(m.pics ?? [1, 2, 3]).map((n, k) => `<button data-ch-film="${m.id}@${n}" aria-label="${tx(F.watch)}: ${esc(m.n)}, ${tx(S.print)} ${k + 1}">${thumb(m.v, n, c.photo, true)}</button>`).join('')}</div><p>${esc(tx(m.d))}</p>${m.choice ? `<small class="when">${icon('message-circle-question')}${tx(S.choice)}</small>` : ''}${mine.length ? `<ul class="list">${mine.map((s) => sideRow(c, s)).join('')}</ul>` : ''}<button class="primary" data-ch-film="${m.id}">${icon('play')}${tx(F.watch)}</button></div>` : ''}</li>`;
};
const bar = (n: number, max: number) => `<span class="bar"><i style="width:${(n / max) * 100}%"></i></span>`;
const endCard = (c: Chapter) => {
  const left = must(c).filter((s) => !isDone(sideKey(s)) && !(s.in && c.missions.findIndex((m) => m.id === s.in) >= c.missions.findIndex((m) => m.id === c.end.m))), stop = c.missions.find((m) => m.id === c.end.m)!;
  if (isDone(msKey(c.end.m))) return '';
  return `<details class="spoil stop" id="stop"><summary>${icon('lock')}<span class="grow"><b>${tx(S.stop)}: ${esc(stop.n)}</b><small>${left.length ? `${tx(S.left)}: ${left.length}` : tx(S.ready)}</small></span>${icon('chevron-right')}</summary><p>${esc(tx(c.end.t))}</p><ul class="dots"><li>${tx(S.save)}</li>${c.end.before.map((b) => `<li>${esc(tx(b))}</li>`).join('')}</ul>${left.length ? `<h3>${tx(S.left)}</h3><ul class="dots">${left.map((s) => `<li>${esc(tx(s.n))}</li>`).join('')}</ul>` : ''}</details>`;
};
export const chapterTile = () => `<li><a href="#/wiki/chapters">${coverArt('set-luxe', 'highway')}<b>${tx(S.title)}</b><small>${tx(S.sub)}</small></a></li>`;
export function chaptersView(sub: string) {
  if (!all.length) return `<h1>${tx(S.title)}</h1>`;
  const c = all[Number(sub) - 1] ?? all[here() - 1], ok = open(c.n); if (last !== c.n) { last = c.n; if (!c.missions.some((m) => m.id === shown)) shown = ''; }
  const head = `<a class="text back" href="#/wiki">${icon('arrow-left')}${t('back')}</a><h1>${tx(S.title)}</h1>`;
  const chips = `<div class="chips strip chapters" role="group">${all.map((x) => { const k = keys(x), n = sum(k); return `<a href="#/wiki/chapters/${x.n}" ${x === c ? 'aria-current="page"' : ''} aria-label="${tx(S.ch)} ${x.n}">${open(x.n) ? '' : icon('lock')}${x.n === here() ? icon('map-pin') : ''}${x.n}${n ? ` <small>${n === k.length ? '✓' : `${Math.floor((n / k.length) * 100)}%`}</small>` : ''}</a>`; }).join('')}</div>`;
  const mine = c.n === here() ? `<span class="herenow">${icon('map-pin')}${tx(S.now)}</span>` : `<button class="wide" data-here="${c.n}">${icon('map-pin')}${tx(S.here)}</button>`;
  if (!ok) return `${head}${chips}<div class="gate"><span class="pic">${icon('lock')}</span><h2>${tx(S.ch)} ${c.n}: ${tx(S.locked)}</h2><p>${tx(S.gate)}</p>${mine}<button class="wide" data-peek="${c.n}">${icon('eye')}${tx(S.peek)}</button></div>`;
  const k = keys(c), n = sum(k), ms = sum(c.missions.map((m) => msKey(m.id))), need = must(c), sd = sum(need.map(sideKey)), hide = prefs.hideDone;
  const chip = (x: typeof tab, name: Text, num = '') => `<button data-ch-tab="${x}" aria-pressed="${tab === x}">${tx(name)}${num ? ` <small>${num}</small>` : ''}</button>`;
  const show = <X>(list: X[], key: (x: X) => string, row: (x: X, i: number) => string) => list.map((x, i) => (hide && isDone(key(x)) ? '' : row(x, i))).join('');
  const filter = `<div class="chips"><button id="hide" aria-pressed="${hide}">${tx(S.hide)}</button></div>`;
  const body = tab === 'ms' ? `${filter}<ul class="list" id="missions">${show(c.missions, (m) => msKey(m.id), (m, i) => missionRow(c, m, i)) || `<li class="empty">${tx(S.none)}</li>`}</ul>${ms < c.missions.length ? `<button class="wide" data-ms-all="${c.n}">${icon('check')}${tx(S.every)}</button>` : ''}`
    : tab === 'side' ? `${filter}<p class="note">${tx(S.note)}</p>${[[S.only, need], [S.later, c.side.filter((s) => s.open)]].map(([title, list]) => (list as Side[]).length ? `<h3>${tx(title as Text)}</h3><ul class="list sides">${(['quest', 'item', 'money', 'couple'] as const).map((q) => { const rows = show((list as Side[]).filter((s) => s.k === q), sideKey, (s) => sideRow(c, s)); return rows && `<li class="kind">${icon(KIND[q][0])}${tx(KIND[q][1])}</li>${rows}`; }).join('') || `<li class="empty">${tx(S.none)}</li>`}</ul>` : '').join('')}`
      : `<ul class="list pages">${c.more.map((m) => `<li><a href="${m.href}"><span class="pic">${icon(m.icon)}</span><b class="grow">${esc(tx(m.t))}</b>${icon('chevron-right')}</a></li>`).join('')}</ul><h3>${tx(S.tro)}</h3><ul class="list">${c.tro.map((id) => trophies.find((x) => x.id === id)!).map((x) => `<li class="trophy ${x.tier} ${isDone(x.id) ? 'met' : ''}">${tick(`data-trophy="${x.id}"`, isDone(x.id), x.name)}<div class="grow"><b>${esc(x.name)}</b><small>${esc(tx(x.how))}</small></div><small class="tier">${t(x.tier)}</small></li>`).join('')}</ul>`;
  const by = [...new Set(['GTA Series Videos', ...c.side.flatMap((s) => [s.f[1], ...(s.img ? [s.img[2]] : [])])])];
  return `${head}${chips}<div class="hero story" ${heroArt(c.photo, 'highway')}><strong>${Math.floor((n / k.length) * 100)}%</strong><span>${tx(S.ch)} ${c.n}<br><b>${esc(c.name)}</b></span>${bar(n, k.length)}</div>
  <div class="chapter-facts"><span>${icon('map-pin')}${esc(c.area)}</span>${c.home.p ? `<a class="text" href="#/map?p=${c.home.p}">${icon('house')}${esc(tx(c.home.t))}</a>` : `<span>${icon('house')}${esc(tx(c.home.t))}</span>`}<span>${icon('user-round')}${esc(tx(c.play))}</span>${c.n === here() ? mine : ''}</div>
  ${c.n === here() ? '' : mine}${endCard(c)}
  <div class="chips three" role="group">${chip('ms', S.ms, `${ms}/${c.missions.length}`)}${chip('side', S.side, `${sd}/${need.length}`)}${chip('more', S.more)}</div>${body}
  <h3>${t('sources')}</h3><p class="note">${tx(S.src)} ${SRC.map((i) => esc(sources.find((s) => s.id === i)!.title)).join('; ')}. ${tx(F.by)} ${esc(by.join(', '))}. ${tx(S.frames)}</p>`;
}
