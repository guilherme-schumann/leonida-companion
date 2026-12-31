// Every shop we have on the map, by chain, with what it sells to each character.
import { byCategory, category, place, shops, styles } from './data';
import { num, t, tx, type Text } from './i18n';
import { coverArt, esc, fold, icon } from './ui';

const w = (en: string, pt: string, es: string): Text => ({ en, 'pt-BR': pt, es });
const S = {
  title: w('Shops', 'Lojas', 'Tiendas'), sub: w('Every chain, where it is and what it sells', 'Cada rede, onde fica e o que vende', 'Cada cadena, dónde está y qué vende'), find: w('Find a shop or a district', 'Busque uma loja ou um bairro', 'Busca una tienda o un barrio'),
  all: w('All', 'Todas', 'Todas'), models: w('models of clothes', 'modelos de roupa', 'modelos de ropa'), none: w('No shop matches.', 'Nenhuma loja encontrada.', 'Ninguna tienda coincide.'),
  note: w('Names and places from Open GTA 6 Map (CC BY 4.0), clothes from guides. Not checked in the game by this project yet.', 'Nomes e lugares do Open GTA 6 Map (CC BY 4.0), roupas de guias. Ainda não conferido no jogo por este projeto.', 'Nombres y lugares de Open GTA 6 Map (CC BY 4.0), ropa de guías. Este proyecto aún no lo ha comprobado en el juego.'),
};
const KINDS = ['clothes', 'shoes', 'stall', 'salon', 'tattoo', 'gunstore', 'electronics', 'gym', 'modshop', 'spray', 'stickup', 'fence'];
interface Chain { n: string; c: string; pins: string[]; shop?: string; models: number }
let kind = '', find = '', made: Chain[] = [];
const chains = () => {
  if (made.length) return made;
  const sold = new Map<string, number>(), owner = new Map<string, string>();
  for (const l of styles) if (l.k === 'clothes') for (const s of l.s) sold.set(s, (sold.get(s) ?? 0) + 1);
  for (const [id, s] of shops) for (const p of s.pins) owner.set(p, id);
  const all = KINDS.flatMap((c) => { const m = new Map<string, Chain>(); for (const p of byCategory.get(c) ?? []) { const n = p.n.split(' - ')[0].replace(/’/g, "'"), x = m.get(n) ?? { n, c, pins: [], models: 0 }, o = owner.get(p.id); x.pins.push(p.id); if (o && !x.shop) { x.shop = o; x.models = sold.get(o) ?? 0; } m.set(n, x); } return [...m.values()]; });
  // Without the clothes list there is nothing to keep yet.
  if (shops.size) made = all;
  return all;
};
export const shopTile = () => `<li><a href="#/wiki/shops">${coverArt('card-style', 'coast')}<b>${tx(S.title)}</b><small>${tx(S.sub)}</small></a></li>`;
const where = (id: string, n: string) => { const p = place.get(id)!; return p.n.includes(' - ') ? p.n.split(' - ').at(-1)! : p.a ?? n; };
const row = (x: Chain) => `<li><div class="grow"><b>${esc(x.n)}</b><small>${esc(tx(category.get(x.c)!.name))}</small><span class="row">${x.models ? `<a class="text" href="#/style?shop=${x.shop}">${icon('shirt')}${num(x.models)} ${tx(S.models)}</a>` : ''}${x.pins.map((p, i) => `<a class="text" href="#/map?p=${encodeURIComponent(p)}">${icon('map-pin')}${esc(where(p, x.pins.length > 1 ? String(i + 1) : t('seeMap')))}</a>`).join('')}</span></div></li>`;
const rows = () => chains().filter((x) => (!kind || x.c === kind) && (!find || fold(`${x.n} ${x.pins.map((p) => where(p, '')).join(' ')}`).includes(fold(find)))).sort((a, b) => a.n.localeCompare(b.n)).map(row).join('') || `<li class="empty">${tx(S.none)}</li>`;
export const shopsView = () => `<a class="text back" href="#/wiki">${icon('arrow-left')}${t('back')}</a><div class="cover">${coverArt('card-style', 'coast')}<h1>${tx(S.title)}</h1></div>
  <div class="sift ink"><input id="shop-find" type="search" value="${esc(find)}" placeholder="${tx(S.find)}" aria-label="${tx(S.find)}" autocomplete="off"></div>
  <div class="chips strip" role="group"><button data-sells="" aria-pressed="${!kind}">${tx(S.all)}</button>${KINDS.map((c) => `<button data-sells="${c}" aria-pressed="${kind === c}">${esc(tx(category.get(c)!.name))}</button>`).join('')}</div><ul class="list" id="shops">${rows()}</ul><p class="note">${tx(S.note)}</p>`;
export const setSells = (c: string) => { kind = c; };
document.addEventListener('input', (e) => { const i = e.target as HTMLInputElement; if (i.id === 'shop-find') { find = i.value.trim(); document.getElementById('shops')!.innerHTML = rows(); } });
