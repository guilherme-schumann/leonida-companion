// Districts and towns: what stands in each one, and how much of it is done.
import { category, place, type Place } from './data';
import { num, t, tx, type Text } from './i18n';
import { isDone } from './store';
import { coverArt, esc, icon } from './ui';
import { realIn } from './real';

export interface District { id: string; n: string; g: string; x: number; y: number; p: string[] }
const w = (en: string, pt: string, es: string): Text => ({ en, 'pt-BR': pt, es });
const GROUPS: Record<string, { n: Text; art: [string, string] }> = {
  'vice-city': { n: w('Vice City', 'Vice City', 'Vice City'), art: ['card-landmark', 'coast'] }, 'vice-beach': { n: w('Vice Beach', 'Vice Beach', 'Vice Beach'), art: ['coast', 'coast'] },
  towns: { n: w('Towns', 'Cidades', 'Pueblos y ciudades'), art: ['highway', 'highway'] }, islands: { n: w('Keys and islands', 'Keys e ilhas', 'Cayos e islas'), art: ['card-fishing', 'coast'] },
};
const S = {
  title: w('Districts and towns', 'Bairros e cidades', 'Barrios y ciudades'), sub: w('Clear Leonida one place at a time', 'Limpe Leonida um lugar por vez', 'Completa Leonida lugar por lugar'), map: w('Open on the map', 'Abrir no mapa', 'Abrir en el mapa'),
  collect: w('To collect and do', 'Para coletar e fazer', 'Para recoger y hacer'), shops: w('Shops and services', 'Lojas e serviços', 'Tiendas y servicios'), marks: w('Landmarks', 'Marcos', 'Lugares destacados'), street: w('Clothes people wear here', 'Roupas de quem passa aqui', 'Ropa de la gente de aquí'),
  models: w('models you can take', 'modelos para pegar', 'modelos para conseguir'), done: w('done', 'feitos', 'hechos'), note: w('The borders are approximate: each pin goes to the district of its closest neighbours.', 'Os limites são aproximados: cada ponto vai para o bairro dos vizinhos mais próximos.', 'Los límites son aproximados: cada punto va al barrio de sus vecinos más cercanos.'),
  none: w('This list did not load. Check your connection.', 'A lista não carregou. Confira a conexão.', 'La lista no se cargó. Revisa la conexión.'),
};
const SHOPS = new Set(['clothes', 'shoes', 'salon', 'tattoo', 'gunstore', 'electronics', 'modshop', 'stall', 'spray', 'fence']);
export let districts: District[] = [];
let load: Promise<void> | undefined;
export const loadDistricts = () => (load ??= import('../data/districts.json').then(({ default: d }) => { districts = d as District[]; }, () => { load = undefined; }));
export const pinsOf = (id: string) => districts.find((d) => d.id === id)?.p.map((i) => place.get(i)!) ?? [];
/** Shops and landmarks are places to visit, not things to finish. */
const todo = (p: Place) => !SHOPS.has(p.c) && !['landmark', 'safehouse', 'gym', 'garage', 'carmeet'].includes(p.c);
const tally = (l: Place[]) => ({ done: l.filter((p) => isDone(p.id)).length, total: l.length });
const bar = (d: number, n: number) => `<progress value="${d}" max="${n || 1}"></progress>`;

export const districtTile = () => `<li><a href="#/wiki/districts">${coverArt('card-landmark', 'coast')}<b>${tx(S.title)}</b><small>${tx(S.sub)}</small></a></li>`;
export function districtsView(id: string, worn: (area: string) => number) {
  const back = `<a class="text back" href="#/wiki${id ? '/districts' : ''}">${icon('arrow-left')}${t('back')}</a>`, d = districts.find((x) => x.id === id);
  if (!districts.length) return `${back}<h1>${tx(S.title)}</h1><p class="note">${tx(S.none)}</p>`;
  if (!d) return `${back}<h1>${tx(S.title)}</h1>${Object.entries(GROUPS).map(([g, { n }]) => `<section><h3>${tx(n)}</h3><ul class="towns">${districts.filter((x) => x.g === g).sort((a, b) => a.n.localeCompare(b.n)).map((x) => { const c = tally(pinsOf(x.id).filter(todo)); return `<li><a href="#/wiki/districts/${x.id}"><b>${esc(x.n)}</b><small>${num(c.done)}/${num(c.total)}</small>${bar(c.done, c.total)}</a></li>`; }).join('')}</ul></section>`).join('')}<p class="note">${tx(S.note)}</p>`;
  const all = pinsOf(d.id), c = tally(all.filter(todo)), by = new Map<string, Place[]>();
  for (const p of all.filter(todo)) by.set(p.c, [...(by.get(p.c) ?? []), p]);
  const chips = (l: Place[]) => `<div class="chips">${l.sort((a, b) => a.n.localeCompare(b.n)).map((p) => `<a href="#/map?p=${encodeURIComponent(p.id)}">${icon(category.get(p.c)!.icon)}${esc(p.n.replace(` - ${d.n}`, ''))}</a>`).join('')}</div>`;
  const shops = all.filter((p) => SHOPS.has(p.c)), marks = all.filter((p) => p.c === 'landmark'), n = worn(d.n);
  return `${back}<div class="cover">${coverArt(...GROUPS[d.g].art)}<h1>${esc(d.n)}</h1></div>
  <p><b>${num(c.done)}/${num(c.total)}</b> ${tx(S.done)}</p>${bar(c.done, c.total)}
  <a class="button primary wide" href="#/map?d=${d.id}">${icon('map-pin')}${tx(S.map)}</a>
  <section><h3>${tx(S.collect)}</h3><ul class="towns">${[...by].sort((a, b) => b[1].length - a[1].length).map(([k, l]) => { const q = tally(l), cat = category.get(k)!; return `<li><a href="#/map?d=${d.id}&c=${k}" style="--c:${cat.color}"><span class="dot">${icon(cat.icon)}</span><b>${esc(tx(cat.name))}</b><small>${q.done}/${q.total}</small></a></li>`; }).join('')}</ul></section>
  ${shops.length ? `<section><h3>${tx(S.shops)}</h3>${chips(shops)}</section>` : ''}${marks.length ? `<section><h3>${tx(S.marks)}</h3>${chips(marks)}</section>` : ''}
  ${n ? `<section><h3>${tx(S.street)}</h3><div class="chips"><a href="#/style?area=${encodeURIComponent(d.n)}">${icon('gift')}${num(n)} ${tx(S.models)}</a></div></section>` : ''}${realIn(d.id)}<p class="note">${tx(S.note)}</p>`;
}
