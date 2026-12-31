// Places of the game next to the real ones the community says they are based on.
import { districts } from './districts';
import { num, t, tx, type Text } from './i18n';
import { coverArt, esc, fold, icon } from './ui';

interface Real { n: string; r: string; c?: string; d?: string; a?: string }
const w = (en: string, pt: string, es: string): Text => ({ en, 'pt-BR': pt, es });
const S = {
  title: w('Leonida in real life', 'Leonida na vida real', 'Leonida en la vida real'), sub: w('The Florida places behind the game', 'Os lugares da Flórida por trás do jogo', 'Los lugares de Florida detrás del juego'),
  intro: w('places of the game and the real ones that players think they come from.', 'lugares do jogo e os reais em que, para os jogadores, eles se inspiram.', 'lugares del juego y los reales en los que, según los jugadores, se inspiran.'), find: w('Find a place, here or in Florida', 'Busque um lugar, do jogo ou da Flórida', 'Busca un lugar, del juego o de Florida'),
  none: w('No place matches.', 'Nenhum lugar encontrado.', 'Ningún lugar coincide.'), note: w('Community matches from Open GTA 6 Map (CC BY 4.0). Rockstar has not confirmed them.', 'Comparações da comunidade, do Open GTA 6 Map (CC BY 4.0). A Rockstar não confirmou.', 'Comparaciones de la comunidad, de Open GTA 6 Map (CC BY 4.0). Rockstar no las ha confirmado.'), rest: w('Elsewhere in Leonida', 'Resto de Leonida', 'Resto de Leonida'),
};
let list: Real[] = [], find = '', load: Promise<void> | undefined;
export const loadReal = () => (load ??= import('../data/real.json').then(({ default: d }) => { list = d as Real[]; }, () => { load = undefined; }));
export const realTile = () => `<li><a href="#/wiki/real">${coverArt('coast', 'coast')}<b>${tx(S.title)}</b><small>${tx(S.sub)}</small></a></li>`;
const table = (l: Real[]) => `<ul class="list real">${l.map((x) => `<li><div class="grow"><b>${esc(x.n)}</b><small>${icon('map-pin')}${esc(x.r)}${x.c ? `, ${esc(x.c)}` : ''}${x.a ? ` · ${esc(x.a)}` : ''}</small></div></li>`).join('')}</ul>`;
/** For a district page. */
export const realIn = (id: string) => { const l = list.filter((x) => x.d === id); return l.length ? `<section><h3>${tx(S.title)}</h3>${table(l)}<p class="note">${tx(S.note)}</p></section>` : ''; };
const body = () => {
  const l = list.filter((x) => !find || fold(`${x.n} ${x.r} ${x.c ?? ''} ${x.a ?? ''}`).includes(fold(find)));
  const group = (n: string, g: Real[], href = '') => (g.length ? `<section><h3>${href ? `<a href="${href}">${esc(n)}</a>` : esc(n)}</h3>${table(g)}</section>` : '');
  return [...districts].sort((a, b) => a.n.localeCompare(b.n)).map((d) => group(d.n, l.filter((x) => x.d === d.id), `#/wiki/districts/${d.id}`)).join('') + group(tx(S.rest), l.filter((x) => !x.d)) || `<p class="empty">${tx(S.none)}</p>`;
};
export const realView = () => `<a class="text back" href="#/wiki">${icon('arrow-left')}${t('back')}</a><div class="cover">${coverArt('coast', 'coast')}<h1>${tx(S.title)}</h1></div><p>${num(list.length)} ${tx(S.intro)}</p><div class="sift ink"><input id="real-find" type="search" value="${esc(find)}" placeholder="${tx(S.find)}" aria-label="${tx(S.find)}" autocomplete="off"></div><div id="real">${body()}</div><p class="note">${tx(S.note)}</p>`;
document.addEventListener('input', (e) => { const i = e.target as HTMLInputElement; if (i.id === 'real-find') { find = i.value.trim(); document.getElementById('real')!.innerHTML = body(); } });
