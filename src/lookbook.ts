import { t, lang, num, tx, type Text } from './i18n';
import { loadClothes, photos, place, shops, styles, type Style, type Tour } from './data';
import { isDone, prefs, savePrefs, setDone } from './store';
import { coverArt, esc, fold, icon, tick, toast } from './ui';
import { F, openFilm } from './film';
import { areasOf, confirmed, HOW, howTo, PIECE, STEAL, waysOf } from './found';

// The menu of every salon, look by look, plus the player's own captures. Captures stay in IndexedDB on this device.
type Who = 'jason' | 'lucia';
interface Shot { id: string; who: Who; kind: string; name: string; at: number; image: Blob; look?: string }
const w = (en: string, pt: string, es: string): Text => ({ en, 'pt-BR': pt, es });
const HAIR = w('Hair', 'Cabelo', 'Pelo'), COLOR = w('Hair colour', 'Cor do cabelo', 'Color de pelo');
/** Kinds without a list only keep captures. */
const KINDS: Record<Who, [string, string, Text][]> = {
  lucia: [['hair', 'scissors', HAIR], ['haircolor', 'palette', COLOR], ['makeup', 'sparkles', w('Make-up', 'Maquiagem', 'Maquillaje')], ['nails', 'hand', w('Nails', 'Unhas', 'Uñas')], ['clothes', 'shirt', w('Clothes', 'Roupas', 'Ropa')], ['tattoo', 'pen-tool', w('Tattoos', 'Tatuagens', 'Tatuajes')], ['found', 'gift', w('Found and earned', 'Achadas e ganhas', 'Encontradas y ganadas')], ['outfit', 'camera', w('My looks', 'Meus visuais', 'Mis looks')]],
  jason: [['hair', 'scissors', HAIR], ['haircolor', 'palette', COLOR], ['beard', 'user-round', w('Beard', 'Barba', 'Barba')], ['beardcolor', 'palette', w('Beard colour', 'Cor da barba', 'Color de barba')], ['clothes', 'shirt', w('Clothes', 'Roupas', 'Ropa')], ['tattoo', 'pen-tool', w('Tattoos', 'Tatuagens', 'Tatuajes')], ['found', 'gift', w('Found and earned', 'Achadas e ganhas', 'Encontradas y ganadas')], ['outfit', 'camera', w('My looks', 'Meus visuais', 'Mis looks')]],
};
const PARTS: Record<string, Text> = {
  'head-neck': w('Head and neck', 'Cabeça e pescoço', 'Cabeza y cuello'), torso: w('Torso', 'Tronco', 'Torso'), back: w('Back', 'Costas', 'Espalda'),
  'left-arm': w('Left arm', 'Braço esquerdo', 'Brazo izquierdo'), 'right-arm': w('Right arm', 'Braço direito', 'Brazo derecho'), 'front-legs': w('Front of both legs', 'Frente das duas pernas', 'Frente de ambas piernas'),
  'left-leg': w('Left leg', 'Perna esquerda', 'Pierna izquierda'), 'right-leg': w('Right leg', 'Perna direita', 'Pierna derecha'), 'back-legs': w('Back of both legs', 'Trás das duas pernas', 'Parte trasera de ambas piernas'),
  'back-left-leg': w('Back of left leg', 'Trás da perna esquerda', 'Parte trasera de la pierna izquierda'), 'back-right-leg': w('Back of right leg', 'Trás da perna direita', 'Parte trasera de la pierna derecha'),
};
const TYPES: Record<string, Text> = {
  top: w('Tops', 'Camisetas e blusas', 'Partes de arriba'), jacket: w('Jackets', 'Jaquetas', 'Chaquetas'), bottom: w('Trousers, shorts and skirts', 'Calças, shorts e saias', 'Pantalones, shorts y faldas'), onepiece: w('Dresses and bodysuits', 'Vestidos e bodies', 'Vestidos y bodies'),
  shoes: w('Shoes', 'Calçados', 'Calzado'), headwear: w('Hats and headphones', 'Chapéus e fones', 'Gorros y auriculares'), eyewear: w('Glasses', 'Óculos', 'Gafas'), mask: w('Masks', 'Máscaras', 'Máscaras'), jewelry: w('Jewelry and watches', 'Joias e relógios', 'Joyas y relojes'),
  swim: w('Swimwear', 'Moda praia', 'Ropa de baño'), underwear: w('Underwear and corsets', 'Lingerie e corsets', 'Lencería y corsés'), piercing: w('Piercings and grillz', 'Piercings e grillz', 'Piercings y grillz'), other: w('Other', 'Outros', 'Otros'),
};
const PAGE = 120;
/** For the found clothes: how to take them from somebody, and most of the special ones shown in the wardrobe. */
const STREET = { id: 'unUL_XltIVg', jason: 68, lucia: 251 }, RARE = '3DXTY_09cZc';
const S = {
  two: w('In a guide and in a second source. Not checked in the game yet.', 'Consta em um guia e em uma segunda fonte. Ainda não conferido no jogo.', 'Aparece en una guía y en una segunda fuente. Aún sin comprobar en el juego.'), piece: w('The video plays here, at the part with this piece.', 'O vídeo toca aqui, já na parte desta peça.', 'El vídeo se ve aquí, en la parte de esta pieza.'), steal: w('The video plays here and shows how to take it and save it.', 'O vídeo toca aqui e mostra como pegar e salvar.', 'El vídeo se ve aquí y enseña cómo cogerla y guardarla.'),
  area: w('Any area', 'Qualquer bairro', 'Cualquier zona'), how: w('Any way to get it', 'Qualquer jeito de conseguir', 'Cualquier forma de conseguirla'), miss: w('Missable', 'Dá para perder', 'Se puede perder'),
  types: w('Any type', 'Qualquer tipo', 'Cualquier tipo'), store: w('Any store', 'Qualquer loja', 'Cualquier tienda'), stores: w('stores', 'lojas', 'tiendas'), colours: w('Colours', 'Cores', 'Colores'), more: w('Show more', 'Mostrar mais', 'Mostrar más'),
  noFilm: w('No video of this store yet.', 'Ainda não temos vídeo desta loja.', 'Aún no hay vídeo de esta tienda.'), near: (m: number) => w(`about ${m} m from`, `a cerca de ${m} m de`, `a unos ${m} m de`), noPin: w('This store is not on our map yet:', 'Esta loja ainda não está no nosso mapa:', 'Esta tienda aún no está en nuestro mapa:'),
  parts: w('Any body part', 'Qualquer parte do corpo', 'Cualquier parte del cuerpo'), parlor: w('Any parlor', 'Qualquer estúdio', 'Cualquier estudio'), parlors: w('parlors', 'estúdios', 'estudios'),
  every10: w('Every parlor except Electric Fang', 'Todos os estúdios, menos o Electric Fang', 'Todos los estudios menos Electric Fang'), shared: w('designs sold everywhere', 'desenhos vendidos em todos', 'diseños que venden todos'),
  t_reward: w('Reward', 'Recompensa', 'Recompensa'), magT: w('Scan its tattoo magazine first. Then ask for it at a parlor.', 'Escaneie primeiro a revista de tatuagem. Depois, peça em um estúdio.', 'Escanea primero su revista de tatuajes. Luego pídelo en un estudio.'),
  magsT: w('Show tattoo magazines', 'Mostrar revistas de tatuagem', 'Mostrar revistas de tatuajes'), lockT: w('On the menu, but no parlor sells it. How to get it is not known.', 'Está no menu, mas nenhum estúdio vende. Ainda não se sabe como conseguir.', 'Está en el menú, pero ningún estudio lo vende. Aún no se sabe cómo conseguirlo.'),
  find: w('Find a look by name', 'Buscar visual pelo nome', 'Buscar look por nombre'), anywhere: w('Any salon', 'Qualquer salão', 'Cualquier salón'), every: w('Every salon', 'Todos os salões', 'Todos los salones'),
  az: w('Name A–Z', 'Nome A–Z', 'Nombre A–Z'), cheap: w('Lowest price', 'Menor preço', 'Menor precio'), left: w('Not done', 'Falta fazer', 'Por hacer'),
  
  menu: w('The video plays here, at the right shop. Names and prices show on screen. When you find it, tap “This is it” to save the scene.', 'O vídeo toca aqui, já no lugar certo. Nomes e preços aparecem na tela. Quando achar o visual, toque em “É este” para salvar a cena.', 'El vídeo se ve aquí, ya en el sitio correcto. Los nombres y precios salen en pantalla. Cuando lo encuentres, toca “Es este” para guardar la escena.'), hands: w('See nail photos', 'Ver fotos das unhas', 'Ver fotos de uñas'), sample: w('See the colours', 'Ver as cores', 'Ver los colores'), print: w('See this pattern', 'Ver esta estampa', 'Ver este diseño'),
  kept: w('Scene saved. This look now opens right here.', 'Cena salva. Este visual agora abre direto aqui.', 'Escena guardada. Este look ahora se abre justo aquí.'), saved: w('Opens at the scene you saved.', 'Abre na cena que você salvou.', 'Se abre en la escena que guardaste.'),
  
  mine: w('Add my capture', 'Adicionar minha captura', 'Añadir mi captura'), others: w('Other captures', 'Outras capturas', 'Otras capturas'),
  tried: w('Mark as done', 'Marcar como feito', 'Marcar como hecho'), marked: w('Marked as done', 'Marcado como feito', 'Marcado como hecho'),
  salons: w('salons', 'salões', 'salones'), long: w('Long', 'Longa', 'Larga'), short: w('Short', 'Curta', 'Corta'),
  free: w('No listed price', 'Sem preço informado', 'Sin precio indicado'), none: w('No look matches these filters.', 'Nenhum visual com estes filtros.', 'Ningún look con estos filtros.'), clear: w('Clear filters', 'Limpar filtros', 'Quitar filtros'),
  one: w('Listed in one guide. Not checked in the game yet.', 'Consta em um guia. Ainda não conferido no jogo.', 'Consta en una guía. Aún sin comprobar en el juego.'),
  many: w('guides agree. Not checked in the game yet.', 'guias coincidem. Ainda não conferido no jogo.', 'guías coinciden. Aún sin comprobar en el juego.'),
  t_magazine: w('Magazine', 'Revista', 'Revista'), t_ultimate: w('Ultimate Edition', 'Ultimate Edition', 'Ultimate Edition'), t_pack: w('Vintage Vice City Pack', 'Vintage Vice City Pack', 'Vintage Vice City Pack'), t_locked: w('Not on sale yet', 'Ainda não vendido', 'Aún no a la venta'),
  u_magazine: w('Scan its style magazine first. Then any salon that does this service sells it.', 'Escaneie primeiro a revista de estilo. Depois, qualquer salão com esse serviço vende.', 'Escanea primero su revista de estilo. Luego lo vende cualquier salón con ese servicio.'),
  u_ultimate: w('Needs the Ultimate Edition.', 'Precisa da Ultimate Edition.', 'Necesita la Ultimate Edition.'), u_pack: w('Free with the Vintage Vice City Pack, the pre-order bonus.', 'Grátis com o Vintage Vice City Pack, o bônus de pré-venda.', 'Gratis con el Vintage Vice City Pack, el bono de reserva.'),
  u_locked: w('On the menu, but no salon sells it. How to get it is not known.', 'Está no menu, mas nenhum salão vende. Ainda não se sabe como conseguir.', 'Está en el menú, pero ningún salón lo vende. Aún no se sabe cómo conseguirlo.'),
  mag: w('Show the magazine', 'Mostrar a revista', 'Mostrar la revista'), mags: w('Show style magazines', 'Mostrar revistas de estilo', 'Mostrar revistas de estilo'),
  photo: w('Photo by', 'Foto de', 'Foto de'),
  title: w('Lookbook', 'Estilo', 'Estilo'),
  add: w('Add captures', 'Adicionar capturas', 'Añadir capturas'),
  empty: w('No captures yet. Take one on the console, send it to this device and add it here.', 'Nenhuma captura ainda. Tire uma no console, envie para este aparelho e adicione aqui.', 'Aún no hay capturas. Haz una en la consola, envíala a este dispositivo y añádela aquí.'),
  name: w('Name of the look', 'Nome do visual', 'Nombre del look'), unnamed: w('Unnamed look', 'Visual sem nome', 'Look sin nombre'),
  remove: w('Delete capture', 'Apagar captura', 'Borrar captura'), removed: w('Capture deleted', 'Captura apagada', 'Captura borrada'), undo: w('Undo', 'Desfazer', 'Deshacer'),
  bad: w('This file could not be opened as an image.', 'Não foi possível abrir este arquivo como imagem.', 'No se pudo abrir este archivo como imagen.'),
  full: w('The browser could not save the capture.', 'O navegador não conseguiu salvar a captura.', 'El navegador no pudo guardar la captura.'),
  shops: w('Barbers and salons on the map', 'Barbearias e salões no mapa', 'Barberías y salones en el mapa'),
};
let who: Who = 'lucia', kind = 'hair', find = '', salon = '', part = '', how = '', sort = 'az', left = false, shown = PAGE, opened = '', reveal = false;
let shots: Shot[] = [], urls: string[] = [];

const db = () => new Promise<IDBDatabase>((ok, no) => {
  const r = indexedDB.open('leonida.lookbook', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('looks', { keyPath: 'id' });
  r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
});
async function run<T>(mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const d = await db();
  try { return await new Promise<T>((ok, no) => { const tx = d.transaction('looks', mode), r = f(tx.objectStore('looks')); tx.oncomplete = () => ok(r.result); tx.onerror = tx.onabort = () => no(tx.error); }); }
  finally { d.close(); }
}
/** Console captures are 4K: keep enough for a full phone screen. */
async function shrink(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file), k = Math.min(1, 1400 / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas');
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height); bmp.close();
  return new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('encode'))), 'image/webp', 0.84));
}

/* ---- The salon menus, filmed in the game. The official player loads only after a tap. ---- */
type Film = { id: string; by: string; at: Record<string, number> };
const FILM: Film = { id: 'Afojpp3WoTU', by: 'SpookyFairy', at: { 'haircut-014': 36, 'haircut-015': 247, 'haircut-013': 448, 'haircut-019': 728, 'haircut-012': 922, 'haircut-011': 1067, 'haircut-010': 1253, 'haircut-008': 1436, 'haircut-009': 1591, 'haircut-016': 1733, 'haircut-018': 1934, 'haircut-006': 2093, 'haircut-017': 2291, 'haircut-005': 2518, 'haircut-002': 2690, 'haircut-001': 2918, 'haircut-007': 3262, 'haircut-004': 3418 } };
/** The first film skips the nails, this one shows them. */
const NAILS: Film = { id: 'd237Ogs3ovw', by: 'vanijelli', at: { 'haircut-004': 0, 'haircut-005': 123, 'haircut-017': 202, 'haircut-018': 335, 'haircut-009': 414, 'haircut-007': 488, 'haircut-001': 571, 'haircut-006': 739, 'haircut-016': 869, 'haircut-019': 1009, 'haircut-011': 1154, 'haircut-010': 1329, 'haircut-015': 1471, 'haircut-014': 1617, 'haircut-002': 1791, 'haircut-013': 1878, 'haircut-012': 1992, 'haircut-008': 2061 } };
/** Tattoos: one film for each character. `all` is where the designs sold everywhere start. */
const INK: Record<Who, Film & { all: number }> = {
  jason: { id: '-7LEnUihniM', by: 'TJRH', all: 50, at: { 'tattoo-002': 42, 'tattoo-003': 268, 'tattoo-004': 392, 'tattoo-005': 478, 'tattoo-006': 558, 'tattoo-007': 630, 'tattoo-008': 699, 'tattoo-001': 780, 'tattoo-009': 876, 'tattoo-010': 938, 'tattoo-011': 1010 } },
  lucia: { id: '3NHv3ohDn6w', by: 'ItsLauraBear', all: 3, at: { 'tattoo-006': 267, 'tattoo-005': 342, 'tattoo-010': 411, 'tattoo-009': 477, 'tattoo-004': 546, 'tattoo-002': 597, 'tattoo-003': 662, 'tattoo-007': 730, 'tattoo-011': 812, 'tattoo-001': 898, 'tattoo-008': 977 } },
};
const ink = () => kind === 'tattoo', wear = () => kind === 'clothes', loot = () => kind === 'found';
const film = (): Film => (loot() ? { id: '', by: 'EPICTREASURE', at: {} } : wear() ? { id: '', by: 'Dragonsubmann', at: {} } : ink() ? INK[who] : kind === 'nails' ? NAILS : FILM);
/** Repeated looks are shown at the first salons of the film. */
const filmed = (l: Style) => (loot() ? (l.sec !== undefined ? 'piece' : l.ways!.some((x) => x.k === 'street') ? 'street' : '') : wear() ? [salon, ...l.s].find((s) => l.s.includes(s) && shops.get(s)?.film?.[who]) ?? '' : ink() && l.s.length > 1 ? 'all' : salon && l.s.includes(salon) ? salon : [...l.s].sort((a, b) => film().at[a] - film().at[b])[0] ?? '');
function playFilm(at: string, look?: string) {
  const v = film(), l = styles.find((x) => x.id === look), tour: Tour | undefined = at === 'piece' ? [RARE, l!.sec] : at === 'street' ? [STREET.id, STREET[who]] : shops.get(at)?.film?.[who], n = spot(at), start = (look ? prefs.scenes?.[look] : undefined) ?? (wear() || loot() ? tour?.[1] ?? 0 : at === 'all' ? INK[who].all : v.at[at]);
  const on = openFilm({ id: tour?.[0] ?? v.id, by: tour?.[2] ?? v.by, start, title: l ? l.n : n, note: l ? n : '', keep: l && ((second) => { prefs.scenes = { ...prefs.scenes, [l.id]: second }; savePrefs(); draw(); toast(tx(S.kept)); }) });
  if (on) here()?.querySelector('.menu .on')?.scrollIntoView({ block: 'start' });
}
const named = (id: string) => shops.get(id)?.n ?? place.get(id)?.n ?? id;
const spot = (at: string) => (at === 'street' ? tx(STEAL) : at === 'piece' ? tx(PIECE) : at === 'all' ? tx(S.shared) : named(at));
const watch = (at: string, main: boolean) => at ? `<button class="button ${main ? 'primary' : ''}" data-watch="${at}">${icon('play')}<span>${tx(F.watch)}${at === 'piece' ? '' : ` · ${esc(spot(at))}`}</span></button>` : '';
const here = () => document.getElementById('lookbook');
const listed = (k = kind) => styles.filter((l) => l.k === k && (l.w === who || l.w === 'both'));
/** A colour both can use is still done once by each. */
const doneKey = (l: Style, x = who) => `look:${l.id}${l.w === 'both' ? `:${x}` : ''}`;
const cost = (l: Style) => l.price ?? l.short ?? l.long;
const usd = (n: number) => `$${num(n)}`;
const priceText = (l: Style) => l.long || l.short ? [l.long && `${tx(S.long)} ${usd(l.long)}`, l.short && `${tx(S.short)} ${usd(l.short)}`].filter(Boolean).join(' · ') : l.price ? usd(l.price) + (l.top ? `–${num(l.top)}` : '') : tx(S.free);
const salonText = (l: Style) => !l.s.length ? '' : l.s.length === 1 ? named(l.s[0]) : `${l.s.length} ${tx(wear() ? S.stores : ink() ? S.parlors : S.salons)}`;

export const kindName = (k: string) => tx([...KINDS.lucia, ...KINDS.jason].find(([x]) => x === k)![2]);
/** Called by the router: a link can open one look. */
export async function openLook(id: string | null) {
  const late = /^(clothes|found)-/.test(id ?? '');
  if (late) await loadClothes();
  const l = styles.find((x) => x.id === id);
  if (!l) return;
  if (l.w !== 'both') who = l.w;
  kind = l.k; opened = l.id; find = salon = part = how = ''; left = false; shown = 1e9; reveal = true;
  if (late) draw();
}
/** From a district page: the clothes people wear there. */
export function openArea(area: string) { kind = 'found'; salon = area; opened = find = part = how = ''; left = false; shown = PAGE; }
/** From the shops page: what one shop sells. */
export function openShop(id: string) { kind = 'clothes'; salon = id; opened = find = part = how = ''; left = false; shown = PAGE; }
export const openWho = (x: string) => { if (x === 'jason' || x === 'lucia') { who = x; kind = 'hair'; opened = salon = part = how = find = ''; left = false; shown = PAGE; } };
export const wornIn = (area: string) => styles.filter((l) => l.k === 'found' && areasOf(l).includes(area)).length;
export const lookbookView = () => `<div id="lookbook"></div>`;
export async function mountLookbook() {
  shots = await run('readonly', (s) => s.getAll() as IDBRequest<Shot[]>).catch(() => [] as Shot[]);
  draw(); await loadClothes(); draw();
}
const shotItem = (s: Shot, named: boolean) => { const u = URL.createObjectURL(s.image), n = esc(s.name || tx(S.unnamed)); urls.push(u); return `<li data-shot="${s.id}"><a href="${u}" target="_blank" rel="noopener"><img src="${u}" alt="${n}"></a>${named ? `<input value="${esc(s.name)}" maxlength="60" placeholder="${tx(S.name)}" aria-label="${tx(S.name)}">` : ''}<button data-drop aria-label="${tx(S.remove)}">${icon('trash-2')}</button></li>`; };
const adder = (label: Text, look = '') => `<label class="button add">${icon('image-plus')}${tx(label)}<input type="file" accept="image/*" multiple data-for="${look}"></label>`;

function sellers(l: Style) {
  const all = l.s.map((id) => shops.get(id)!), pins = all.flatMap((s) => s.pins), off = all.filter((s) => !s.pins.length);
  return `${filmed(l) ? '' : `<small>${tx(S.noFilm)}</small>`}${pins.length ? `<div class="chips">${pins.slice(0, 12).map((id) => `<a href="#/map?p=${id}">${icon('map-pin')}${esc(place.get(id)!.n)}</a>`).join('')}</div>` : ''}${off.length ? `<small>${tx(S.noPin)} ${off.map((s) => esc(s.n) + (s.near ? ` (${tx(S.near(s.near[1]))} <a href="#/map?p=${s.near[0]}">${esc(place.get(s.near[0])!.n)}</a>)` : '')).join(', ')}</small>` : ''}`;
}
function details(l: Style, mine: Shot[]) {
  const pic = photos[l.id];
  return `<div class="look-more">
    ${pic ? `<figure><img src="./looks/${l.id}.webp" alt="${esc(l.n)}"><figcaption>${tx(S.photo)} ${esc(pic.by)} · ${esc(pic.license)}</figcaption></figure>` : ''}
    ${watch(filmed(l), true)}${filmed(l) ? `<small>${tx(prefs.scenes?.[l.id] !== undefined ? S.saved : loot() ? (filmed(l) === 'piece' ? S.piece : S.steal) : S.menu)}</small>` : ''}
    ${l.u ? `<p>${tx(l.u === 'reward' ? l.h! : ink() && l.u === 'magazine' ? S.magT : ink() && l.u === 'locked' ? S.lockT : S[`u_${l.u}`])}${l.h && l.u !== 'reward' ? ` ${esc(tx(l.h))}` : ''}</p>` : ''}
    ${l.u === 'magazine' ? `<a class="text" href="#/map?${l.m ? `p=${l.m}` : ink() ? 'c=tattoomag' : `c=style${l.w}`}">${icon('map-pin')}${tx(l.m ? S.mag : ink() ? S.magsT : S.mags)}</a>` : ''}
    ${l.c ? `<p><b>${tx(S.colours)}:</b> ${esc(l.c.join(', '))}</p>` : ''}
    ${loot() ? howTo(l, salon) : wear() ? sellers(l) : l.s.length ? `<div class="chips">${ink() && l.s.length > 1 ? `<a href="#/map?c=tattoo">${icon('map-pin')}${tx(S.every10)}</a>` : l.s.length === 18 ? `<a href="#/map?c=salon">${icon('map-pin')}${tx(S.every)}</a>` : l.s.map((id) => `<a href="#/map?p=${id}">${esc(place.get(id)?.n ?? id)}</a>`).join('')}</div>` : ''}
    ${mine.length ? `<ul class="looks">${mine.map((s) => shotItem(s, false)).join('')}</ul>` : ''}
    ${adder(S.mine, l.id)}
    <small>${loot() && confirmed(l) ? tx(S.two) : l.by.length ? `${l.by.length + 1} ${tx(S.many)}` : tx(S.one)}</small></div>`;
}
function rows() {
  const words = fold(find).split(/\s+/).filter(Boolean);
  const list = listed().filter((l) => (!salon || (loot() ? areasOf(l) : l.s).includes(salon)) && (!how || !loot() || waysOf(l).includes(how)) && (!part || l.z === part) && (!left || !isDone(doneKey(l))) && words.every((x) => fold(l.n).includes(x)));
  if (sort === 'price') list.sort((a, b) => (cost(a) ?? 1e9) - (cost(b) ?? 1e9));
  if (!list.length) return `<div class="blank"><p>${tx(S.none)}</p><button data-clear>${tx(S.clear)}</button></div>`;
  const pic = KINDS[who].find(([k]) => k === kind)![1];
  return `<ul class="menu">${list.slice(0, shown).map((l) => {
    const mine = shots.filter((s) => s.look === l.id && s.who === who).sort((a, b) => b.at - a.at), on = opened === l.id, done = isDone(doneKey(l));
    let thumb = photos[l.id] ? `<img src="./looks/${l.id}.webp" alt="" loading="lazy">` : icon(pic);
    if (mine[0]) { const u = URL.createObjectURL(mine[0].image); urls.push(u); thumb = `<img src="${u}" alt="">`; }
    return `<li data-look="${l.id}" ${on ? 'class="on"' : ''}><button class="look" data-open aria-expanded="${on}"><span class="pic">${thumb}</span><span class="grow"><b>${esc(l.n)}</b><small>${[loot() ? waysOf(l).filter((k) => k !== 'miss').map((k) => tx(HOW[k])).join(', ') : priceText(l), l.z ? tx((wear() || loot() ? TYPES : PARTS)[l.z]) : '', salonText(l)].filter(Boolean).map(esc).join(' · ')}</small>${l.u ? `<em>${tx(S[`t_${l.u}`])}</em>` : ''}${l.miss ? `<em>${tx(S.miss)}</em>` : ''}</span></button>${tick('data-try', done, `${tx(S.tried)}: ${l.n}`)}${on ? details(l, mine) : ''}</li>`;
  }).join('')}</ul>${list.length > shown ? `<button class="wide" data-more>${tx(S.more)} (${num(list.length - shown)})</button>` : ''}`;
}
const free = () => shots.filter((s) => s.who === who && s.kind === kind && !s.look).sort((a, b) => b.at - a.at);
function captures(menu: boolean) {
  const mine = free();
  if (menu) return mine.length ? `<section><h3>${tx(S.others)}</h3><ul class="looks">${mine.map((s) => shotItem(s, true)).join('')}</ul></section>` : '';
  return `${adder(S.add)}${mine.length ? `<ul class="looks">${mine.map((s) => shotItem(s, true)).join('')}</ul>` : `<div class="blank">${icon('camera')}<p>${tx(S.empty)}</p></div>`}`;
}
const count = (k: string) => { const l = listed(k); return l.length ? `${l.filter((x) => isDone(doneKey(x))).length}/${l.length}` : shots.filter((s) => s.who === who && s.kind === k).length || ''; };

export function draw() {
  const root = here(), panel = document.getElementById('panel');
  if (!root || !panel) return;
  const y = panel.scrollTop, old = urls, menu = listed().length > 0; urls = [];
  const sold = [...new Set(listed().flatMap((l) => (loot() ? areasOf(l) : l.s)))].sort((a, b) => named(a).localeCompare(named(b)));
  if (salon && !sold.includes(salon)) salon = '';
  const any = loot() ? S.area : wear() ? S.store : ink() ? S.parlor : S.anywhere, parts = wear() || loot() ? TYPES : PARTS, anyPart = wear() || loot() ? S.types : S.parts;
  const opt = (v: string, n: string, now: string) => `<option value="${v}" ${v === now ? 'selected' : ''}>${esc(n)}</option>`;
  root.innerHTML = `<div class="cover">${coverArt(`style-${who}`, 'style')}<h1>${tx(S.title)}</h1></div>
  <div class="tabs">${(['lucia', 'jason'] as Who[]).map((x) => `<button data-who="${x}" ${x === who ? 'aria-current="true"' : ''}>${x === 'lucia' ? 'Lucia' : 'Jason'}</button>`).join('')}</div>
  <div class="chips kinds">${KINDS[who].map(([k, i, n]) => `<button data-kind="${k}" aria-pressed="${k === kind}">${icon(i)}${tx(n)} <small>${count(k)}</small></button>`).join('')}</div>
  ${menu ? `<div class="sift${ink() || wear() || loot() ? ' ink' : ''}"><input type="search" id="find" value="${esc(find)}" placeholder="${tx(S.find)}" aria-label="${tx(S.find)}" enterkeyhint="search" autocomplete="off">
    <select id="salon" aria-label="${tx(any)}">${opt('', tx(any), salon)}${sold.map((id) => opt(id, named(id), salon)).join('')}</select>
    ${loot() ? `<select id="how" aria-label="${tx(S.how)}">${opt('', tx(S.how), how)}${Object.keys(HOW).filter((k) => listed().some((l) => waysOf(l).includes(k))).map((k) => opt(k, tx(HOW[k]), how)).join('')}</select>` : ''}
    ${ink() || wear() || loot() ? `<select id="part" aria-label="${tx(anyPart)}">${opt('', tx(anyPart), part)}${Object.keys(parts).filter((z) => listed().some((l) => l.z === z)).map((z) => opt(z, tx(parts[z]), part)).join('')}</select>` : ''}
    ${loot() ? '' : `<select id="sort" aria-label="${tx(S.az)}">${opt('az', tx(S.az), sort)}${opt('price', tx(S.cheap), sort)}</select>`}
    <button data-left aria-pressed="${left}">${tx(S.left)}</button></div>${loot() ? `<div class="salon-film">${watch('street', false)}</div>` : salon && (!wear() || shops.get(salon)?.film?.[who]) ? `<div class="salon-film">${watch(salon, false)}</div>` : ''}<div id="menu">${rows()}</div>` : ''}
  <div id="captures">${captures(menu)}</div><p class="note">${t('styleNote')}</p>`;
  root.lang = lang();
  panel.scrollTop = y;
  old.forEach(URL.revokeObjectURL);
  if (reveal) { reveal = false; root.querySelector('.menu .on')?.scrollIntoView({ block: 'center' }); }
}
/** Redraws and gives the keyboard focus back to the control that was used. */
function redraw(focus = '') { draw(); if (focus) here()?.querySelector<HTMLElement>(focus)?.focus({ preventScroll: true }); }

document.addEventListener('click', async (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('#lookbook button');
  if (!b) return;
  if ('more' in b.dataset) { shown += PAGE * 2; return redraw(); }
  if (['who', 'kind', 'left', 'clear'].some((k) => k in b.dataset)) shown = PAGE;
  const d = b.dataset, id = b.closest<HTMLElement>('[data-look]')?.dataset.look;
  if (d.who) { who = d.who as Who; opened = part = ''; if (!KINDS[who].some(([k]) => k === kind)) kind = 'hair'; redraw(`[data-who=${who}]`); }
  else if (d.kind) { kind = d.kind; opened = find = part = salon = how = ''; redraw(`[data-kind=${kind}]`); }
  else if ('left' in d) { left = !left; redraw('[data-left]'); }
  else if (d.watch) playFilm(d.watch, id);
  else if ('clear' in d) { find = salon = part = how = ''; left = false; redraw('#find'); }
  else if ('open' in d) { opened = opened === id ? '' : id!; redraw(`[data-look="${id}"] [data-open]`); }
  else if ('try' in d) {
    const k = doneKey(styles.find((l) => l.id === id)!), on = !isDone(k);
    setDone(k, on); // the store tells the app, which redraws
    here()?.querySelector<HTMLElement>(`[data-look="${id}"] [data-try]`)?.focus({ preventScroll: true });
    if (on) toast(tx(S.marked), { label: tx(S.undo), run: () => setDone(k, false) });
  }
  else if ('drop' in d) {
    const shot = b.closest<HTMLElement>('[data-shot]')!.dataset.shot!, old = await run('readonly', (s) => s.get(shot) as IDBRequest<Shot>);
    await run('readwrite', (s) => s.delete(shot)); await mountLookbook();
    toast(tx(S.removed), { label: tx(S.undo), run: () => run('readwrite', (s) => s.put(old)).then(mountLookbook) });
  }
});
document.addEventListener('input', (e) => {
  const i = e.target as HTMLInputElement;
  if (i.id !== 'find') return;
  find = i.value; shown = PAGE; const m = document.getElementById('menu'); if (m) m.innerHTML = rows();
});
document.addEventListener('change', async (e) => {
  const i = e.target as HTMLInputElement;
  if (!i.closest('#lookbook') || i.id === 'find') return;
  if (['salon', 'part', 'how', 'sort'].includes(i.id)) shown = PAGE;
  if (i.id === 'salon') { salon = i.value; return redraw('#salon'); }
  if (i.id === 'how') { how = i.value; return redraw('#how'); }
  if (i.id === 'part') { part = i.value; return redraw('#part'); }
  if (i.id === 'sort') { sort = i.value; return redraw('#sort'); }
  if (i.type !== 'file') {
    const id = i.closest<HTMLElement>('[data-shot]')!.dataset.shot!, s = await run('readonly', (x) => x.get(id) as IDBRequest<Shot>);
    if (s) { s.name = i.value.trim(); await run('readwrite', (x) => x.put(s)).catch(() => toast(tx(S.full))); }
    return;
  }
  const look = i.dataset.for || undefined, to = { who, kind, look, name: styles.find((l) => l.id === look)?.n ?? '' };
  for (const file of [...(i.files ?? [])]) {
    let image: Blob;
    try { image = await shrink(file); } catch { toast(tx(S.bad)); continue; }
    try { await run('readwrite', (s) => s.put({ id: crypto.randomUUID?.() ?? `${Date.now()}-${Math.random()}`, ...to, at: Date.now(), image })); } catch { toast(tx(S.full)); }
  }
  mountLookbook();
});
