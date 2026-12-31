import { t, tx, type Text } from './i18n';
import { eggs, place, sources, type Egg } from './data';
import { isDone, setDone } from './store';
import { esc, icon } from './ui';
import { F, openFilm } from './film';

// Easter eggs: one tutorial each, with steps to tick, their pins and a video of the game.
const w = (en: string, pt: string, es: string): Text => ({ en, 'pt-BR': pt, es });
const S = {
  intro: w('Secrets of Leonida, step by step. The steps give the secrets away.', 'Segredos de Leonida, passo a passo. Os passos entregam os segredos.', 'Secretos de Leonida, paso a paso. Los pasos desvelan los secretos.'),
  found: w('easter eggs done', 'easter eggs concluídos', 'easter eggs completados'), back: w('All easter eggs', 'Todos os easter eggs', 'Todos los easter eggs'),
  when: w('When', 'Quando', 'Cuándo'), gift: w('You get', 'Você ganha', 'Consigues'), steps: w('Steps', 'Passos', 'Pasos'), doubt: w('Good to know', 'Bom saber', 'Conviene saber'),
  spoil: w('How it ends (spoiler)', 'Como termina (spoiler)', 'Cómo termina (spoiler)'), show: w('Show', 'Mostrar', 'Mostrar'),
  note: w('Written from the guides below. Not checked in the game by this project yet.', 'Escrito a partir dos guias abaixo. Ainda não conferido no jogo por este projeto.', 'Escrito a partir de las guías de abajo. Este proyecto aún no lo ha comprobado en el juego.'),
  all: w('All the other easter eggs on the map', 'Todos os outros easter eggs no mapa', 'Todos los demás easter eggs en el mapa'),
};
const key = (e: Egg, i: number) => `egg:${e.id}:${i}`;
const count = (e: Egg) => e.steps.filter((_, i) => isDone(key(e, i))).length;
const bar = (n: number, max: number) => `<span class="bar"><i style="width:${(n / max) * 100}%"></i></span>`;
/** The tutorial that uses a pin of the map. */
export const eggAt = (pin: string) => eggs.find((e) => e.steps.some((s) => s.p?.includes(pin)));
export const eggFilm = (id: string) => { const e = eggs.find((x) => x.id === id); if (e) openFilm({ ...e.film, start: 0, title: tx(e.n) }); };
export const tickStep = (id: string, i: number) => { const k = `egg:${id}:${i}`; setDone(k, !isDone(k)); };

export function eggsView(slug: string) {
  const e = eggs.find((x) => x.id === slug);
  if (!e) {
    const n = eggs.filter((x) => count(x) === x.steps.length).length;
    return `<div class="hero" style="--art:url(${new URL('./art/coast.svg', location.href.split('#')[0]).href})"><strong>${n}/${eggs.length}</strong><span>${tx(S.found)}</span>${bar(n, eggs.length)}</div><p class="note">${tx(S.intro)}</p>
    <ul class="list pages eggs">${eggs.map((x) => { const c = count(x), all = c === x.steps.length; return `<li class="${all ? 'met' : ''}"><a href="#/eggs/${x.id}"><span class="pic">${icon(all ? 'check' : x.icon)}</span><span class="grow"><b>${esc(tx(x.n))}</b><small>${esc(tx(x.when))}</small>${c ? bar(c, x.steps.length) : ''}</span>${icon('chevron-right')}</a></li>`; }).join('')}</ul>
    <a class="button wide" href="#/map?c=easteregg">${icon('map-pin')}${tx(S.all)}</a>`;
  }
  return `<a class="text back" href="#/eggs">${icon('arrow-left')}${tx(S.back)}</a><h1>${esc(tx(e.n))}</h1>
  <dl class="egg-facts"><div>${icon('clock')}<dt>${tx(S.when)}</dt><dd>${esc(tx(e.when))}</dd></div><div>${icon('gift')}<dt>${tx(S.gift)}</dt><dd>${esc(tx(e.gift))}</dd></div></dl>
  <button class="primary film-button" data-egg-film="${e.id}">${icon('play')}${tx(F.watch)}</button>
  <h3>${tx(S.steps)} <small>${count(e)}/${e.steps.length}</small></h3>
  <ol class="list steps">${e.steps.map((s, i) => { const on = isDone(key(e, i)); return `<li class="${on ? 'met' : ''}"><button class="tick" data-egg-step="${e.id}:${i}" aria-pressed="${on}" aria-label="${i + 1}. ${esc(tx(s.t))}"><i>${i + 1}</i>${icon('check')}</button><div class="grow"><p>${esc(tx(s.t))}</p>${s.p ? `<span class="row">${s.p.map((p) => `<a class="text" href="#/map?p=${p}">${icon('map-pin')}${s.p!.length > 1 ? esc(place.get(p)?.n ?? '') : t('seeMap')}</a>`).join('')}</span>` : ''}</div></li>`; }).join('')}</ol>
  ${e.doubt ? `<h3>${tx(S.doubt)}</h3><p>${esc(tx(e.doubt))}</p>` : ''}
  ${e.spoil ? `<details class="spoil"><summary>${tx(S.spoil)}</summary><p>${esc(tx(e.spoil))}</p></details>` : ''}
  <h3>${t('sources')}</h3><p class="note">${tx(S.note)}</p><p class="note">${e.src.map((i) => esc(sources.find((s) => s.id === i)!.title)).join('; ')}. ${tx(F.by)} ${esc(e.film.by)}.</p>`;
}
