// How to get the clothes that no store sells one by one: from the street, the story, the map or a full outfit.
import { category, place, shops, tips, type Style, type Way } from './data';
import { tx, type Text } from './i18n';
import { prefs } from './store';
import { esc, icon } from './ui';

const w = (en: string, pt: string, es: string): Text => ({ en, 'pt-BR': pt, es });
export const HOW: Record<string, Text> = {
  miss: w('You can miss it', 'Dá para perder', 'Te la puedes perder'), street: w('Worn by people in the street', 'De quem passa na rua', 'De gente de la calle'), map: w('Found on the map', 'Achada no mapa', 'Encontrada en el mapa'),
  activity: w('From an activity', 'De uma atividade', 'De una actividad'), mission: w('From a mission', 'De uma missão', 'De una misión'), outfit: w('Part of an outfit on sale', 'Parte de um conjunto à venda', 'Parte de un conjunto a la venta'),
  watch: w('Luxury watch collection', 'Coleção de relógios de luxo', 'Colección de relojes de lujo'), shop: w('Special item of a shop', 'Item especial de uma loja', 'Artículo especial de una tienda'), worn: w('Worn during a mission', 'Usada durante uma missão', 'Se lleva en una misión'), unknown: w('Not confirmed yet', 'Ainda sem confirmação', 'Aún sin confirmar'),
};
const S = {
  street: w('Knock it off, pick it up and keep it on. Then go to a wardrobe, at home or in a store with a changing room, and save it. Until you do, you can lose it.', 'Derrube, pegue e fique usando. Depois vá a um guarda-roupa, em casa ou em uma loja com provador, e salve. Até lá, você pode perder.', 'Tírala, cógela y llévala puesta. Después ve a un armario, en casa o en una tienda con probador, y guárdala. Hasta entonces puedes perderla.'),
  spot: w('Who wears each colour, and where', 'Quem usa cada cor, e onde', 'Quién lleva cada color, y dónde'), anyone: w('Anyone', 'Qualquer pessoa', 'Cualquier persona'), nowhere: w('no fixed area', 'sem bairro fixo', 'sin zona fija'),
  outfit: w('Buy the full outfit first. Then you can wear this piece on its own.', 'Compre o conjunto inteiro primeiro. Depois dá para usar só esta peça.', 'Compra primero el conjunto entero. Después puedes llevar solo esta pieza.'),
  worn: w('Your character wears it in a mission. It may not stay in the wardrobe.', 'Seu personagem usa em uma missão. Talvez não fique no guarda-roupa.', 'Tu personaje la lleva en una misión. Puede que no se quede en el armario.'),
  mission: w('It goes straight to the wardrobe during or after a mission.', 'Vai direto para o guarda-roupa durante ou depois de uma missão.', 'Va directa al armario durante o después de una misión.'), said: w('Reported by players.', 'Relato de jogadores.', 'Según jugadores.'), around: w('It appears in the wardrobe around that moment of the story.', 'Aparece no guarda-roupa perto desse momento da história.', 'Aparece en el armario cerca de ese momento de la historia.'),
  which: w('Show the mission (spoiler)', 'Mostrar a missão (spoiler)', 'Mostrar la misión (spoiler)'), spoil: w('Show how (spoiler)', 'Mostrar como (spoiler)', 'Mostrar cómo (spoiler)'), or: w('or', 'ou', 'o'),
  map: w('It lies somewhere in Leonida, but the place is not confirmed.', 'Fica em algum lugar de Leonida, mas o ponto não está confirmado.', 'Está en algún lugar de Leonida, pero el punto no está confirmado.'), safe: w('Inside a safe.', 'Dentro de um cofre.', 'Dentro de una caja fuerte.'), lockbox: w('Inside a lockbox.', 'Dentro de uma caixa trancada.', 'Dentro de una caja con candado.'),
  watch: w('One of the 34 luxury watches to collect.', 'Um dos 34 relógios de luxo para colecionar.', 'Uno de los 34 relojes de lujo para coleccionar.'), shop: w('The price is not confirmed.', 'O preço não está confirmado.', 'El precio no está confirmado.'), at: w('Sold at', 'À venda em', 'A la venta en'),
  unknown: w('The game gives it as a reward or a pickup. Nobody has confirmed where it comes from.', 'O jogo dá como recompensa ou item achado. Ninguém confirmou de onde vem.', 'El juego la da como recompensa u objeto encontrado. Nadie ha confirmado de dónde sale.'),
  ultimate: w('Needs the Ultimate Edition.', 'Precisa da Ultimate Edition.', 'Necesita la Ultimate Edition.'), egg: w('Open the tutorial', 'Abrir o tutorial', 'Abrir el tutorial'),
};
const WHO: Record<string, Text> = {
  tourists: w('tourists', 'turistas', 'turistas'), beachgoers: w('beachgoers', 'banhistas', 'bañistas'), retirees: w('retirees', 'aposentados', 'jubilados'), partygoers: w('partygoers', 'gente de festa', 'gente de fiesta'), shopkeepers: w('shopkeepers', 'lojistas', 'tenderos'), locals: w('locals', 'moradores', 'vecinos'),
  'country folk': w('country folk', 'gente do interior', 'gente del campo'), 'racing fans': w('racing fans', 'fãs de corrida', 'aficionados a las carreras'), 'police officers': w('police officers', 'policiais', 'policías'), hipsters: w('hipsters', 'hipsters', 'hípsters'), nudists: w('nudists', 'nudistas', 'nudistas'), golfers: w('golfers', 'golfistas', 'golfistas'),
  boaters: w('boaters', 'gente de barco', 'gente en barco'), joggers: w('joggers', 'corredores', 'corredores'), 'office workers': w('office workers', 'gente de escritório', 'oficinistas'), workers: w('workers', 'trabalhadores', 'trabajadores'), truckers: w('truckers', 'caminhoneiros', 'camioneros'), 'security guards': w('security guards', 'seguranças', 'guardias de seguridad'),
  'hotel staff': w('hotel staff', 'funcionários de hotel', 'personal de hotel'), dockworkers: w('dockworkers', 'portuários', 'estibadores'), anglers: w('anglers', 'pescadores', 'pescadores'), hikers: w('hikers', 'gente em trilhas', 'senderistas'), campers: w('campers', 'campistas', 'campistas'), bartenders: w('bartenders', 'bartenders', 'camareros'),
  barbers: w('barbers', 'barbeiros', 'barberos'), tattooists: w('tattooists', 'tatuadores', 'tatuadores'), musicians: w('musicians', 'músicos', 'músicos'), cyclists: w('cyclists', 'ciclistas', 'ciclistas'), bikers: w('bikers', 'motoqueiros', 'moteros'), riders: w('riders', 'cavaleiros', 'jinetes'), sailors: w('sailors', 'marinheiros', 'marineros'), dancers: w('dancers', 'dançarinos', 'bailarines'),
  promoters: w('promoters', 'promotores de festas', 'promotores'), skaters: w('skaters', 'skatistas', 'patinadores'), bodybuilders: w('bodybuilders', 'fisiculturistas', 'culturistas'), hippies: w('hippies', 'hippies', 'hippies'), landscapers: w('landscapers', 'jardineiros', 'jardineros'), firefighters: w('firefighters', 'bombeiros', 'bomberos'),
  'taxi drivers': w('taxi drivers', 'taxistas', 'taxistas'), 'city workers': w('city workers', 'funcionários da prefeitura', 'empleados municipales'), 'delivery workers': w('delivery workers', 'entregadores', 'repartidores'), 'gang members': w('gang members', 'membros de gangue', 'pandilleros'), 'people living on the street': w('people living on the street', 'pessoas em situação de rua', 'personas sin hogar'),
};
export const STEAL = w('How to take it', 'Como pegar', 'Cómo conseguirla'), PIECE = w('See it in the game', 'Ver no jogo', 'Verla en el juego');
export const waysOf = (l: Style) => [...new Set([...(l.miss ? ['miss'] : []), ...l.ways!.map((x) => x.k)])];
/** Also on the open map or in the film, besides the guide. */
export const confirmed = (l: Style) => l.sec !== undefined || l.ways!.some((x) => x.tip !== undefined && tips[x.tip]?.p);
export const areasOf = (l: Style) => l.ways!.flatMap((x) => x.in ?? []);
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const colours = (x: Way) => (x.c ? `<small>${esc(x.c.join(', '))}</small>` : '');
const hidden = (label: Text, body: string) => `<details class="hide" ${prefs.spoilers ? 'open' : ''}><summary>${icon('eye')}${tx(label)}</summary><p>${body}</p></details>`;
const link = (href: string, text: string, i = 'map-pin') => `<a href="${href}">${icon(i)}${esc(text)}</a>`;

function street(list: Way[], area: string) {
  const near = area ? list.filter((x) => x.in?.includes(area)) : list;
  return `<p>${tx(S.street)}</p><h4>${tx(S.spot)}</h4><ul class="who">${near.map((x) => `<li><b>${esc(cap(x.who ? x.who.map((k) => tx(WHO[k])).join(` ${tx(S.or)} `) : tx(S.anyone)))}</b> · ${esc(x.in?.join(', ') ?? tx(S.nowhere))}${colours(x)}</li>`).join('')}</ul>`;
}
function one(x: Way) {
  const tip = x.tip !== undefined ? tips[x.tip] : null, links: string[] = []; let body = '';
  if (tip) {
    body = tip.spoil ? hidden(S.spoil, esc(tx(tip.t))) : `<p>${esc(tx(tip.t))}</p>`;
    if (tip.egg) links.push(link(`#/eggs/${tip.egg}`, tx(S.egg), 'egg'));
    for (const p of tip.p ?? []) links.push(link(`#/map?p=${p}`, place.get(p)!.n));
    if (tip.cat) links.push(link(`#/map?c=${tip.cat}`, tx(category.get(tip.cat)!.name)));
  } else {
    body = `<p>${tx(x.k === 'mission' && x.a ? S.around : S[x.k as 'map'])}${x.r ? ` ${tx(S.said)}` : ''}${x.box ? ` ${tx(x.box === 'safe' ? S.safe : S.lockbox)}` : ''}</p>`;
    if (x.m) body += hidden(S.which, esc(x.m.join(` ${tx(S.or)} `)));
    if (x.k === 'watch') links.push(link('#/map?c=watch', tx(category.get('watch')!.name)));
  }
  if (x.sold) { body += `<p>${tx(S.at)} ${esc(x.sold.join(', '))}.</p>`; for (const i of x.s ?? []) for (const p of shops.get(`shop-${i}`)?.pins.slice(0, 6) ?? []) links.push(link(`#/map?p=${p}`, place.get(p)!.n)); }
  return `${x.u ? `<p>${tx(S.ultimate)}</p>` : ''}${body}${colours(x)}${links.length ? `<div class="chips">${links.join('')}</div>` : ''}`;
}
/** Every way to get the piece, the one with steps first. */
export function howTo(l: Style, area: string) {
  const s = l.ways!.filter((x) => x.k === 'street'), rest = l.ways!.filter((x) => x.k !== 'street').sort((a, b) => +(b.tip !== undefined) - +(a.tip !== undefined));
  const part = (k: string, body: string) => `<section class="way"><h4>${tx(HOW[k])}</h4>${body}</section>`;
  return rest.map((x) => part(x.k, one(x))).join('') + (s.length ? part('street', street(s, area)) : '');
}
