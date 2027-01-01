import { animalAt, animalIndex, animalShot, animalTab, animalTile, animalsView, openAnimal, setTab } from './animals';
import { canSee, chapterFilm, chapterIndex, chaptersView, chapterTile, loadChapters, markMissions, openMission, peekChapter, setChapterTab, setHere, tickChapter, toggleMission } from './chapters';
import { carry, carryView, forget, receive } from './carry';
import { peopleTile, peopleView } from './people';
import { setSells, shopsView, shopTile } from './shops';
import { loadReal, realTile, realView } from './real';
import { districtTile, districtsView, loadDistricts, pinsOf } from './districts';
import '@fontsource-variable/anybody/wdth.css';
import '@fontsource-variable/figtree';
import './style.css';
import { loadClothes, GROUPS, byCategory, categories, category, eggs, goals, hundred, load, place, places, sources, styles, trophies, wiki, wikiHtml, type Goal, type Place, type Style, type Trophy } from './data';
import { LANGS, lang, num, setLang, t, tx, type Key, type Lang } from './i18n';
import { frame, createMap, drawPins, repaintAll, resize, select, zoom } from './map';
import { countOf, exportJson, goalsMet, importJson, isDone, onChange, onSaveError, prefs, savePrefs, setCount, setDone, tally, tickedAnimals } from './store';
import { esc, fold, icon, toast, tick, coverArt, heroArt, official } from './ui';
import { closeFilm } from './film';
import { carFilm, carShot, carIndex, carsView, carTile, guideAt, loadCars, openCars, setCars, tickCar, tickCarStep } from './cars';
import { eggAt, eggFilm, eggsView, tickStep } from './eggs';
import { draw, kindName, lookbookView, openArea, openShop, openWho, wornIn, mountLookbook, openLook } from './lookbook';

type View = 'map' | 'goals' | 'trophies' | 'eggs' | 'style' | 'wiki' | 'more';
const app = document.getElementById('app')!;
const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector<T>(s)!;
const desktop = matchMedia('(min-width: 900px)');
let view: View = 'map', slug = '', sub = '', current: Place | null = null;
let cats = new Set((prefs.cats ?? hundred).filter((c) => category.has(c)));
let index: { key: string; kind: 'place' | 'trophy' | 'goal' | 'wiki' | 'cat' | 'look' | 'egg' | 'animal' | 'car' | 'chapter'; ref: any }[] = [];

const shell = () => `
<header>
  <a class="brand" href="#/map"><b>Leonida</b><span>Companion</span></a>
  <form class="search" role="search"><label>${icon('search')}<input type="search" id="q" autocomplete="off" enterkeyhint="search" placeholder="${t('search')}" aria-label="${t('search')}"></label>
  <button type="button" id="qx" aria-label="${t('clear')}" hidden>${icon('x')}</button></form>
  <nav>${([['map', 'map'], ['goals', 'list-checks'], ['style', 'scissors'], ['wiki', 'book-open-text'], ['more', 'ellipsis']] as const).map(([v, i]) => `<a href="#/${v}" data-v="${v}">${icon(i)}<span>${t(v)}</span></a>`).join('')}</nav>
</header>
<main id="panel" tabindex="-1"></main>
<section id="stage" aria-label="${t('map')}">
  <div id="map"></div>
  <div class="tools">
    <button id="filters" class="only-phone" aria-expanded="false">${icon('layers')}<span>${t('filters')}</span></button>
    <button id="hide" aria-pressed="false"></button>
  </div>
  <div class="zoom"><button id="zin" aria-label="${t('zoomIn')}">${icon('plus')}</button><button id="zout" aria-label="${t('zoomOut')}">${icon('minus')}</button></div>
  <p class="estimate"><a href="#/wiki/leonida">${t('estimate')}</a> · <a href="https://github.com/fbritoferreira/gta6" target="_blank" rel="noopener">Open GTA 6 Map, CC BY 4.0</a></p>
  <article id="card" aria-live="polite" hidden></article>
</section>
<div id="toast" role="status"></div>`;

/** The photo on the card of a pin: by kind of place, or by its group. */
const PIC: Record<string, string> = { fishing: 'fishing', hunting: 'hunting', underwater: 'underwater', shipwreck: 'underwater', doubloon: 'underwater', tattoo: 'tattoo', tattoomag: 'tattoo', salon: 'salon', stylelucia: 'salon', stunt: 'stunt', gunstore: 'weapon', uniqueweapon: 'weapon', weaponpickup: 'weapon', range: 'weapon', landmark: 'landmark', flamingo: 'flamingo', pool: 'pool', basejump: 'air', drone: 'air', safehouse: 'safehouse', easteregg: 'easteregg', bank: 'bank', race: 'vehicle' };
const bar = (n: number, max: number) => `<span class="bar"><i style="width:${max ? Math.min(100, (n / max) * 100) : 0}%"></i></span>`;

/* ---------- Offline ---------- */
let offline: 'offlineWait' | 'offlineYes' | 'offlineNo' = 'offlineWait';
function setOffline(s: typeof offline) { offline = s; const el = document.getElementById('offline'); if (el) el.textContent = t(s); }
async function enableOffline() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return setOffline('offlineNo');
  // The first try can fail while the server is being updated, so there is a second one.
  for (const wait of [0, 5000]) {
    if (wait) await new Promise((r) => setTimeout(r, wait));
    try {
      const reg = await navigator.serviceWorker.register('./sw.js');
      const w = reg.active ?? reg.waiting ?? reg.installing!;
      if (w.state === 'activated') return setOffline('offlineYes');
      return w.addEventListener('statechange', () => { if (w.state === 'activated') setOffline('offlineYes'); else if (w.state === 'redundant') setOffline('offlineNo'); });
    } catch (err) { console.warn('Offline use is not ready:', err); }
  }
  setOffline('offlineNo');
}

/* ---------- Map filters ---------- */
const presets: [Key, string[]][] = [['p_hundred', hundred], ...GROUPS.map((g) => [`g_${g}` as Key, categories.filter((c) => c.group === g).map((c) => c.id)] as [Key, string[]])];
const same = (a: string[]) => a.length === cats.size && a.every((c) => cats.has(c));
const tallyText = (id: string) => { const n = tally(category.get(id)!); return `${num(n.done)}/${num(n.total)}`; };
function tallyNote(id: string) {
  const n = tally(category.get(id)!);
  return n.extra ? `<br><small>${num(n.extra)} ${t('extraPins')}</small>` : n.missing ? `<br><small>${num(n.missing)} ${t('missingPins')}</small>` : '';
}
function filtersView() {
  return `<div class="sheet-head only-phone"><h2>${t('filters')}</h2><button data-close aria-label="${t('close')}">${icon('x')}</button></div>
  <div class="chips">${presets.map(([k, c], i) => `<button data-preset="${i}" aria-pressed="${same(c)}">${t(k)}</button>`).join('')}
  <button data-preset="all" aria-pressed="${cats.size === categories.length}">${t('showAll')}</button><button data-preset="none" aria-pressed="${cats.size === 0}">${t('showNone')}</button></div>
  ${GROUPS.map((g) => `<section><h3>${t(`g_${g}` as Key)}</h3>${g === 'style' ? `<p class="note">${t('styleNote')}</p>` : ''}<ul class="cats">${categories.filter((c) => c.group === g).map((c) => {
    return `<li><button data-cat="${c.id}" aria-pressed="${cats.has(c.id)}" style="--c:${c.color}"><span class="dot">${icon(c.icon)}</span><span class="grow">${esc(tx(c.name))}${tallyNote(c.id)}</span><small data-n="${c.id}">${tallyText(c.id)}</small></button></li>`; }).join('')}</ul></section>`).join('')}`;
}
function setCats(next: Iterable<string>) {
  cats = new Set(next);
  prefs.cats = [...cats]; savePrefs();
  drawPins(cats);
  for (const b of document.querySelectorAll<HTMLElement>('[data-cat]')) b.setAttribute('aria-pressed', String(cats.has(b.dataset.cat!)));
  for (const b of document.querySelectorAll<HTMLElement>('[data-preset]')) {
    const k = b.dataset.preset!;
    b.setAttribute('aria-pressed', String(k === 'all' ? cats.size === categories.length : k === 'none' ? cats.size === 0 : same(presets[Number(k)][1])));
  }
}
function openFilters(on: boolean) {
  document.body.classList.toggle('filters', on);
  $('#filters').setAttribute('aria-expanded', String(on));
  if (on) { closeCard(); $('#panel').focus({ preventScroll: true }); }
}

/* ---------- Place card ---------- */
function cardView(p: Place) {
  const c = category.get(p.c)!, done = isDone(p.id), egg = eggAt(p.id), ride = egg ? undefined : guideAt(p.id), beast = animalAt(p.id);
  return `<div class="card-pic" style="background-image:url(${official(`card-${PIC[p.c] ?? c.group}`)})"></div><div class="card-head" style="--c:${c.color}"><span class="dot">${icon(c.icon)}</span><div class="grow"><small>${esc(tx(c.name))}${p.a ? ` · ${esc(p.a)}` : ''}</small><h2>${esc(p.n)}</h2></div><button data-close aria-label="${t('close')}">${icon('x')}</button></div>
  <p class="facts">${p.v ? `<b>${t('vault')}</b> · ` : ''}${p.e ? `<b>${t('ultimate')}</b> · ` : ''}${t(`k${p.k}`)}</p>
  <div class="actions"><button class="primary" data-done aria-pressed="${done}">${icon('check')}${t(done ? 'done' : 'markDone')}</button>
  ${egg ? `<a class="button how" href="#/eggs/${egg.id}">${icon('list-checks')}${t('howTo')}</a>` : ride ? `<a class="button how" href="#/wiki/vehicles/${ride.id}">${icon('list-checks')}${t('howTo')}</a>` : beast ? `<button class="how" data-wild-shot="${beast.id}">${icon('camera')}${t('picture')}</button>` : ''}<button data-next>${icon('navigation')}${t('next')}</button><button data-link aria-label="${t('copyLink')}">${icon('link')}</button></div>`;
}
const cardOffset = (): [number, number] => (desktop.matches ? [0, 0] : [0, 90]);
function openPlace(p: Place, move = true) {
  current = p;
  if (view !== 'map' && !desktop.matches) location.hash = '#/map';
  openFilters(false);
  if (!cats.has(p.c)) setCats([...cats, p.c]);
  const el = $('#card'); el.innerHTML = cardView(p); el.hidden = false;
  document.body.classList.add('has-card');
  select(p, cardOffset(), move);
}
function closeCard() { current = null; $('#card').hidden = true; document.body.classList.remove('has-card'); select(null); }
function toggleDone(p: Place) {
  const on = !isDone(p.id);
  setDone(p.id, on);
  if (on) toast(`${t('done')}: ${p.n}`, { label: t('undo'), run: () => setDone(p.id, false) });
}
function nextFrom(p: Place) {
  let best: Place | null = null, bd = Infinity;
  for (const o of byCategory.get(p.c) ?? []) {
    if (o.id === p.id || isDone(o.id)) continue;
    const d = Math.hypot(o.x - p.x, o.y - p.y);
    if (d < bd) { bd = d; best = o; }
  }
  if (best) openPlace(best); else toast(t('allDone'));
}

/* ---------- Goals and trophies ---------- */
const tabs = () => `<div class="tabs"><a href="#/goals" ${view === 'goals' ? 'aria-current="page"' : ''}>${t('hundred')}</a><a href="#/trophies" ${view === 'trophies' ? 'aria-current="page"' : ''}>${t('trophies')}</a><a href="#/eggs" ${view === 'eggs' ? 'aria-current="page"' : ''}>${t('eggs')}</a></div>`;
const mapLink = (c: string[]) => c.length ? `<a class="text" href="#/map?c=${c.join()}">${icon('map-pin')}${t('seeMap')}</a>` : '';
const money = (g: Goal, n: number) => (g.unit ?? '') + num(n);
function goalRow(g: Goal) {
  const n = countOf(g), met = n >= g.required;
  return `<li class="goal ${met ? 'met' : ''}" data-goal="${g.id}"><div class="grow"><b>${esc(tx(g.name))}</b><small>${t('need')} ${money(g, g.required)}${g.total && g.total !== g.required ? ` · ${num(g.total)} ${t('exist')}` : ''}</small>${bar(n, g.required)}
  <span class="row">${g.auto ? `<small>${t('auto')}</small>` : ''}${g.id === 'vehicles' ? `<a class="text" href="#/wiki/vehicles">${icon('list-checks')}${t('openList')}</a>` : ''}${g.id === 'animals' ? `<a class="text" href="#/wiki/animals">${icon('list-checks')}${t('openList')}</a>` : ''}${mapLink(g.categories)}</span></div>
  ${g.auto ? `<output>${num(n)}</output>` : g.required === 1 ? tick(`data-tick="${g.id}"`, met, tx(g.name))
    : `<div class="step"><button data-step="-1" ${g.id === 'animals' && n <= tickedAnimals() ? 'disabled' : ''} aria-label="${t('less')}: ${esc(tx(g.name))}">${icon('minus')}</button><input inputmode="numeric" value="${n}" aria-label="${t('amount')}: ${esc(tx(g.name))}"><button data-step="1" aria-label="${t('plus')}: ${esc(tx(g.name))}">${icon('plus')}</button></div>`}</li>`;
}
function goalsView() {
  const n = goalsMet();
  return `${tabs()}<div class="hero" ${heroArt('goals', 'coast')}><strong>${n}</strong><span>${t('goalsMet')}</span>${bar(n, goals.length)}</div><p class="note">${t('goalsNote')}</p><p class="note">${t('styleNote')}</p>
  ${['story', 'explore', 'discover'].map((s) => `<section><h3>${t(`s_${s}` as Key)}</h3><ul class="list">${goals.filter((g) => g.section === s).map(goalRow).join('')}</ul></section>`).join('')}`;
}
function trophyRow(x: Trophy) {
  const hidden = x.story && !prefs.spoilers && !isDone(x.id);
  return `<li class="trophy ${x.tier}">${tick(`data-trophy="${x.id}"`, isDone(x.id), hidden ? t('storyHidden') : x.name)}<div class="grow"><b>${hidden ? `${icon('lock')}${t('storyHidden')}` : esc(x.name)}</b>${hidden ? '' : `<small>${esc(tx(x.how))}</small><span class="row">${mapLink(x.categories)}</span>`}</div><small class="tier">${t(x.tier)}</small></li>`;
}
function trophiesView() {
  const n = trophies.filter((x) => isDone(x.id)).length;
  return `${tabs()}<div class="hero" ${heroArt('trophies', 'highway')}><strong>${n}</strong><span>${t('trophiesDone')}</span>${bar(n, trophies.length)}</div>
  <button class="wide" id="spoil">${icon(prefs.spoilers ? 'eye-off' : 'eye')}${t(prefs.spoilers ? 'conceal' : 'reveal')}</button>
  <ul class="list">${trophies.map(trophyRow).join('')}</ul>`;
}

/* ---------- Wiki and More ---------- */
const COVER: Record<string, string> = { leonida: 'coast', 'hundred-percent': 'highway', style: 'style', banks: 'bank' };
const cover = (s: string) => { const c = COVER[s] ?? 'coast'; return coverArt(c === 'style' ? 'style-lucia' : c, c); };
const sourceList = (ids: string[]) => `<ul class="sources">${ids.map((i) => sources.find((s) => s.id === i)!).map((s) => `<li><a href="${s.url}" target="_blank" rel="noopener">${esc(s.title)}</a></li>`).join('')}</ul>`;
function wikiView() {
  if (slug === 'districts') return districtsView(sub, wornIn);
  if (slug === 'chapters') return chaptersView(sub);
  if (slug === 'animals') return animalsView();
  if (slug === 'vehicles') return carsView(sub);
  if (slug === 'real') return realView();
  if (slug === 'people') return peopleView();
  if (slug === 'shops') return shopsView();
  const p = wiki.find((w) => w.slug === slug);
  if (!p) return `<h1>${t('wiki')}</h1><ul class="covers">${chapterTile()}${carTile()}${animalTile()}${districtTile()}${shopTile()}${peopleTile()}${realTile()}${wiki.map((w) => `<li><a href="#/wiki/${w.slug}">${cover(w.slug)}<b>${esc(tx(w.title))}</b><small>${esc(tx(w.summary))}</small></a></li>`).join('')}</ul>`;
  return `<a class="text back" href="#/wiki">${icon('arrow-left')}${t('back')}</a><article class="prose"><div class="cover">${cover(p.slug)}<h1>${esc(tx(p.title))}</h1></div>${wikiHtml(p.slug, lang())}</article>
  <section><h3>${t('onMap')}</h3><div class="chips">${p.categories.map((c) => `<a href="#/map?c=${c}">${esc(tx(category.get(c)!.name))}</a>`).join('')}</div></section>
  <section><h3>${t('sources')}</h3>${sourceList(p.sources)}<p class="note">${t('checked')} ${new Date(p.checked + 'T12:00').toLocaleDateString(lang())}</p></section>`;
}
function moreView() {
  return `<h1>${t('more')}</h1>
  <section><h3>${t('language')}</h3><div class="chips">${LANGS.map(([l, n]) => `<button data-lang="${l}" lang="${l}" aria-pressed="${l === lang()}">${n}</button>`).join('')}</div></section>
  <section><label class="switch"><span class="grow"><b>${t('screen')}</b><small>${t('screenNote')}</small></span><input type="checkbox" role="switch" id="awake" ${prefs.awake ? 'checked' : ''}></label></section>
  <section><h3>${t('progress')}</h3><p class="note">${t('progressNote')}</p><div class="actions"><button id="export">${icon('download')}${t('export')}</button><label class="button">${icon('upload')}${t('import')}<input type="file" id="import" accept="application/json,.json"></label></div></section>
  ${carryView()}
  <section><h3>${t('offline')}</h3><p class="note" id="offline">${t(offline)}</p></section>
  <section><h3>${t('about')}</h3><p>${t('aboutText')}</p></section>
  <section><h3>${t('sources')}</h3><ul class="sources">${sources.map((s) => `<li><a href="${s.url}" target="_blank" rel="noopener">${esc(s.title)}</a><small>${t(`imp_${s.use}`)} · ${esc(s.license)}</small></li>`).join('')}</ul></section>`;
}

/* ---------- Search: one box for everything ---------- */
function buildIndex() {
  index = [
    ...wiki.map((w) => ({ key: fold(`${tx(w.title)} ${tx(w.summary)}`), kind: 'wiki' as const, ref: w })),
    ...categories.map((c) => ({ key: fold(`${tx(c.name)} ${c.name.en} ${c.also ? tx(c.also) : ''}`), kind: 'cat' as const, ref: c })),
    ...goals.map((g) => ({ key: fold(`${tx(g.name)} ${g.name.en}`), kind: 'goal' as const, ref: g })),
    ...trophies.map((x) => ({ key: fold(`${x.name} ${tx(x.how)}`), kind: 'trophy' as const, ref: x })),
    ...chapterIndex(), ...carIndex(), ...animalIndex(),
    ...eggs.map((x) => ({ key: fold(`${tx(x.n)} ${x.n.en} ${tx(x.gift)} easter egg`), kind: 'egg' as const, ref: x })),
    ...styles.map((l) => ({ key: fold(`${l.n} ${l.w === 'both' ? 'Jason Lucia' : l.w} ${kindName(l.k)}`), kind: 'look' as const, ref: l })),
    ...places.map((p) => ({ key: fold(`${p.n} ${p.a ?? ''} ${tx(category.get(p.c)!.name)} ${category.get(p.c)!.name.en}`), kind: 'place' as const, ref: p })),
  ];
}
function searchView(q: string) {
  const words = fold(q).split(/\s+/).filter(Boolean);
  const hits = index.filter((i) => words.every((w) => i.key.includes(w)) && !(i.kind === 'trophy' && i.ref.story && !prefs.spoilers) && !(i.kind === 'chapter' && !canSee(i.ref.n)));
  const of = (k: string, n: number) => hits.filter((h) => h.kind === k).slice(0, n).map((h) => h.ref);
  const group = (title: Key, rows: string[]) => rows.length ? `<section><h3>${t(title)}</h3><ul class="list pages">${rows.join('')}</ul></section>` : '';
  const row = (href: string, a: string, b: string) => `<li><a href="${href}"><b>${esc(a)}</b><small>${esc(b)}</small>${icon('chevron-right')}</a></li>`;
  // Names that match come before places that only match by category or area.
  const pl = (hits.filter((h) => h.kind === 'place').map((h) => h.ref) as Place[]).sort((a, b) => Number(words.every((w) => fold(b.n).includes(w))) - Number(words.every((w) => fold(a.n).includes(w)))).slice(0, 40);
  return group('wiki', of('wiki', 5).map((w) => row(`#/wiki/${w.slug}`, tx(w.title), tx(w.summary))))
    + group('chapters', of('chapter', 10).map((c) => row(c.href, c.t, c.s)))
    + group('categories', of('cat', 8).map((c) => row(`#/map?c=${c.id}`, tx(c.name), tallyText(c.id))))
    + group('hundred', of('goal', 6).map((g) => row(`#/goals?at=${g.id}`, tx(g.name), `${t('need')} ${money(g, g.required)}`)))
    + group('vehicles', of('car', 10).map((c) => row(c.href, c.n, c.s)))
    + group('animals', of('animal', 12).map((a) => row(`#/wiki/animals?find=${encodeURIComponent(a.n)}`, a.n, animalTab(a))))
    + group('eggs', of('egg', 13).map((x) => row(`#/eggs/${x.id}`, tx(x.n), tx(x.when))))
    + group('style', (of('look', 999) as Style[]).sort((a, b) => a.n.length - b.n.length).slice(0, 12).map((l) => row(`#/style?look=${l.id}`, l.n, `${kindName(l.k)} · ${l.w === 'both' ? 'Jason, Lucia' : l.w === 'jason' ? 'Jason' : 'Lucia'}`)))
    + group('trophies', of('trophy', 6).map((x) => row('#/trophies', x.name, tx(x.how))))
    + group('places', pl.map((p) => row(`#/map?p=${encodeURIComponent(p.id)}`, p.n, `${tx(category.get(p.c)!.name)}${p.a ? ` · ${p.a}` : ''}`)))
    || `<p class="empty">${t('noResults')}</p>`;
}
const query = () => $<HTMLInputElement>('#q').value.trim();
function clearSearch() { $<HTMLInputElement>('#q').value = ''; document.body.classList.remove('searching'); $('#qx').hidden = true; }

/* ---------- Render and routes ---------- */
function render(keepScroll = false) {
  const panel = $('#panel'), y = panel.scrollTop, q = query();
  document.body.dataset.view = view;
  document.body.classList.toggle('searching', !!q);
  $('#qx').hidden = !q;
  panel.innerHTML = q ? searchView(q) : view === 'map' ? filtersView() : view === 'goals' ? goalsView() : view === 'trophies' ? trophiesView() : view === 'eggs' ? (slug ? '' : tabs()) + eggsView(slug) : view === 'style' ? lookbookView() : view === 'wiki' ? wikiView() : moreView();
  if (view === 'style' && !q) mountLookbook();
  panel.scrollTop = keepScroll ? y : 0;
  for (const a of document.querySelectorAll<HTMLElement>('nav a')) a.toggleAttribute('aria-current', a.dataset.v === view || (a.dataset.v === 'goals' && (view === 'trophies' || view === 'eggs')));
  $('#hide').innerHTML = `${icon(prefs.hideDone ? 'eye' : 'eye-off')}<span>${t(prefs.hideDone ? 'showDone' : 'hideDone')}</span>`;
  $('#hide').setAttribute('aria-pressed', String(prefs.hideDone));
}
function route() {
  const [path, qs] = location.hash.replace(/^#\/?/, '').split('?');
  $('#toast').classList.remove('on');
  const [v, s, rest] = path.split('/'), params = new URLSearchParams(qs);
  const was = view;
  view = (['map', 'goals', 'trophies', 'eggs', 'style', 'wiki', 'more'].includes(v) ? v : 'map') as View;
  slug = s ?? ''; sub = rest ?? '';
  clearSearch(); openFilters(false);
  const c = params.get('c')?.split(',').filter((x) => category.has(x));
  if (c?.length) { closeCard(); setCats(c); }
  if (view === 'style') { const area = params.get('area'); if (area) openArea(area); if (params.get('shop')) openShop(params.get('shop')!); openWho(params.get('who') ?? ''); openLook(params.get('look')); }
  if (view !== was || view === 'eggs') closeFilm();
  if (slug === 'vehicles') { if (!sub) openCars(params.get('find')); closeFilm(); }
  if (slug === 'chapters') { openMission(params.get('m')); closeFilm(); }
  if (slug === 'animals') { openAnimal(params.get('find')); closeFilm(); }
  render();
  resize();
  const add = view === 'more' ? params.get('add') : null;
  if (add) receive(add).then(() => { if (view === 'more') { render(); $('#carry').scrollIntoView({ block: 'center' }); } });
  else if (view !== 'more') forget();
  const town = params.get('d');
  if (town) loadDistricts().then(() => { closeCard(); frame(pinsOf(town).filter((x) => !c?.length || c.includes(x.c))); });
  if (view === 'wiki') Promise.all([loadDistricts(), loadClothes(), loadReal(), loadCars(), loadChapters()]).then(() => { if (view !== 'wiki' || !['districts', 'real', 'shops', 'vehicles', 'chapters'].includes(slug)) return; const m = params.get('m'); if (slug === 'chapters') openMission(m); render(true); if (m) document.getElementById(`at-${m}`)?.scrollIntoView({ block: 'start' }); });
  const p = place.get(params.get('p') ?? '');
  if (p) openPlace(p);
  const goal = params.get('at');
  if (goal) $(`[data-goal="${CSS.escape(goal)}"]`)?.scrollIntoView({ block: 'center' });
}

let lock: { release(): Promise<void> } | null = null;
async function keepAwake(on: boolean): Promise<boolean> {
  if (!on) { await lock?.release().catch(() => {}); lock = null; return true; }
  try { lock = await (navigator as any).wakeLock.request('screen'); return true; } catch { return false; }
}

function start() {
  app.innerHTML = shell();
  createMap($('#map'), (p) => { if (p) openPlace(p, false); else { closeCard(); openFilters(false); } });
  drawPins(cats); buildIndex(); route();
  loadChapters().then(buildIndex);
  loadCars().then(() => { buildIndex(); if (current) openPlace(current, false); });
  // Only now is there something on screen for these to act on.
  addEventListener('hashchange', route);
  desktop.addEventListener('change', () => { openFilters(false); resize(); });
  if (prefs.awake) keepAwake(true);
}
function changeLang(l: Lang) {
  setLang(l); prefs.lang = l; savePrefs();
  const old = app.querySelector('#stage'), fresh = document.createElement('div');
  fresh.innerHTML = shell();
  // The map keeps its state: only the texts around it are replaced.
  const map = old!.querySelector('#map')!;
  fresh.querySelector('#map')!.replaceWith(map);
  app.replaceChildren(...fresh.childNodes);
  buildIndex(); render(); resize();
  if (current) openPlace(current, false);
}

/** After a redraw: focus on the chip in use, and slide its strip until it shows. */
function showChip(q: string) { const b = document.querySelector<HTMLElement>(q), s = b?.parentElement; if (b && s) { s.scrollLeft = b.offsetLeft - s.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; b.focus({ preventScroll: true }); } }
app.addEventListener('submit', (e) => { e.preventDefault(); (document.activeElement as HTMLElement)?.blur(); });
app.addEventListener('click', async (e) => {
  const el = (e.target as HTMLElement).closest<HTMLElement>('button, a');
  if (!el) return;
  const d = el.dataset;
  if (el.tagName === 'A') { if ((el as HTMLAnchorElement).hash === location.hash && el.closest('#app')) route(); return; }
  if (d.cat) { const n = new Set(cats); n.has(d.cat) ? n.delete(d.cat) : n.add(d.cat); setCats(n); }
  else if (d.preset) setCats(d.preset === 'all' ? categories.map((c) => c.id) : d.preset === 'none' ? [] : presets[Number(d.preset)][1]);
  else if ('close' in d) el.closest('#card') ? closeCard() : openFilters(false);
  else if ('done' in d && current) toggleDone(current);
  else if ('next' in d && current) nextFrom(current);
  else if ('link' in d && current) {
    const url = `${location.href.split('#')[0]}#/map?p=${encodeURIComponent(current.id)}`;
    try { await navigator.clipboard.writeText(url); toast(t('copied')); } catch { location.hash = url.split('#')[1]; toast(t('copyFail')); }
  }
  else if (d.eggFilm) eggFilm(d.eggFilm);
  else if (d.carFilm) carFilm(d.carFilm);
  else if (d.chFilm) chapterFilm(d.chFilm);
  else if (d.ch) tickChapter(d.ch);
  else if (d.ms) { toggleMission(d.ms); render(true); document.querySelector<HTMLElement>(`[data-ms="${d.ms}"]`)?.focus({ preventScroll: true }); document.getElementById(`at-${d.ms}`)?.scrollIntoView({ block: 'nearest' }); }
  else if (d.msAll) markMissions(Number(d.msAll));
  else if (d.here || d.peek) { d.here ? setHere(Number(d.here)) : peekChapter(Number(d.peek)); render(); }
  else if (d.chTab) { setChapterTab(d.chTab); render(true); showChip(`[data-ch-tab="${d.chTab}"]`); }
  else if (d.carShot) carShot(d.carShot);
  else if (d.wildShot) animalShot(d.wildShot);
  else if (d.car) { tickCar(d.car); render(true); }
  else if (d.carStep) { const [id, i] = d.carStep.split(':'); tickCarStep(id, Number(i)); render(true); }
  else if (d.cars) { setCars(d.cars); render(true); showChip(`[data-cars="${d.cars}"]`); }
  else if (d.eggStep) { const [id, i] = d.eggStep.split(':'); tickStep(id, Number(i)); }
  else if (d.wild) setDone(d.wild, !isDone(d.wild));
  else if (d.carry) { await carry(d.carry); if (view === 'more') { render(true); document.querySelector<HTMLElement>('#carry button')?.focus({ preventScroll: true }); document.querySelector('.qr')?.scrollIntoView({ block: 'end' }); } }
  else if (d.sells !== undefined) { setSells(d.sells); render(true); showChip(`[data-sells="${d.sells}"]`); }
  else if (d.tab !== undefined) { setTab(d.tab); render(true); showChip(`[data-tab="${d.tab}"]`); }
  else if (d.trophy) setDone(d.trophy, !isDone(d.trophy));
  else if (d.tick) setCount(d.tick, el.getAttribute('aria-pressed') === 'true' ? 0 : 1);
  else if (d.step) { const g = goals.find((x) => x.id === el.closest<HTMLElement>('[data-goal]')!.dataset.goal)!; setCount(g.id, Math.max(0, countOf(g) + Number(d.step) * (g.unit ? 5000 : 1))); }
  else if (d.lang) changeLang(d.lang as Lang);
  else switch (el.id) {
    case 'filters': openFilters(!document.body.classList.contains('filters')); break;
    case 'hide': prefs.hideDone = !prefs.hideDone; savePrefs(); drawPins(cats); render(true); break;
    case 'zin': zoom(1); break;
    case 'zout': zoom(-1); break;
    case 'qx': clearSearch(); render(); $('#q').focus(); break;
    case 'spoil': prefs.spoilers = !prefs.spoilers; savePrefs(); render(true); break;
    case 'export': {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([exportJson()], { type: 'application/json' }));
      a.download = `leonida-progress-${new Date().toISOString().slice(0, 10)}.json`; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    }
  }
});
app.addEventListener('input', (e) => { if ((e.target as HTMLElement).id === 'q') { if (query()) openFilters(false); render(); } });
app.addEventListener('change', async (e) => {
  const el = e.target as HTMLInputElement;
  const goal = el.closest<HTMLElement>('[data-goal]');
  if (goal) setCount(goal.dataset.goal!, Number(el.value.replace(/\D/g, '')) || 0);
  else if (el.id === 'awake') {
    const ok = await keepAwake(el.checked);
    if (!ok) { el.checked = false; toast(t('screenNo')); }
    prefs.awake = el.checked; savePrefs();
  } else if (el.id === 'import' && el.files?.[0]) { toast(t(importJson(await el.files[0].text()) ? 'imported' : 'importBad')); el.value = ''; }
});
addEventListener('keydown', (e) => {
  if (!document.getElementById('panel')) return;
  const typing = (e.target as HTMLElement).tagName === 'INPUT';
  if (e.key === '/' && !typing) { e.preventDefault(); $('#q')?.focus(); }
  if (e.key === 'Escape') { if (query()) { clearSearch(); render(); } else if (document.body.classList.contains('filters')) openFilters(false); else if (current) closeCard(); }
});
document.addEventListener('visibilitychange', () => { if (!document.hidden && prefs.awake) keepAwake(true); });

onSaveError(() => toast(t('saveFail')));
onChange(() => {
  if (!document.getElementById('panel')) return;
  drawPins(cats);
  repaintAll();
  if (current) $('#card').innerHTML = cardView(current);
  if (view === 'map' && !query()) for (const s of document.querySelectorAll<HTMLElement>('[data-n]')) s.textContent = tallyText(s.dataset.n!);
  else if (view === 'style' && !query()) draw();
  else {
    // Keep keyboard focus on the control that was just used.
    const a = document.activeElement as HTMLElement | null, g = a?.closest<HTMLElement>('[data-goal]')?.dataset.goal;
    const again = a?.dataset.ch ? `[data-ch="${a.dataset.ch}"]` : a?.dataset.eggStep ? `[data-egg-step="${a.dataset.eggStep}"]` : a?.dataset.car ? `[data-car="${a.dataset.car}"]` : a?.dataset.carStep ? `[data-car-step="${a.dataset.carStep}"]` : a?.dataset.wild ? `[data-wild="${a.dataset.wild}"]` : a?.dataset.trophy ? `[data-trophy="${a.dataset.trophy}"]` : a?.dataset.tick ? `[data-tick="${a.dataset.tick}"]` : g && a?.dataset.step ? `[data-goal="${g}"] [data-step="${a.dataset.step}"]` : '';
    render(true);
    if (again) document.querySelector<HTMLElement>(again)?.focus({ preventScroll: true });
  }
});

async function boot() {
  setLang(prefs.lang);
  try { await load(); start(); }
  catch (err) { console.error(err); app.innerHTML = `<div class="fail"><p>${t('loadFail')}</p><button>${t('retry')}</button></div>`; app.querySelector('button')!.onclick = () => location.reload(); }
}
boot();
enableOffline();
