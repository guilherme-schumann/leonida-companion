// The 255 entries of the animal log. 100 studied animals count towards 100%.
import animals from '../data/animals.json';
import { place } from './data';
import { num, t, tx, type Text } from './i18n';
import { isDone, prefs } from './store';
import { coverArt, esc, fold, heroArt, icon, tick } from './ui';

interface Animal { id: string; n: string; g: string; p?: string[] }
const list = animals as Animal[];
const w = (en: string, pt: string, es: string): Text => ({ en, 'pt-BR': pt, es });
const TABS: Record<string, { n: Text; tip: Text }> = {
  hunting: { n: w('Hunting', 'Caça', 'Caza'), tip: w('Marshes for alligators and turtles, woods for deer, boar and foxes, back streets at night for raccoons. The unique ones come with clues from Bret, in Jason\'s phone.', 'Pântano para jacarés e tartarugas, mata para veados, javalis e raposas, ruas à noite para guaxinins. Os únicos vêm com pistas do Bret, no celular do Jason.', 'Pantano para caimanes y tortugas, bosque para ciervos, jabalíes y zorros, calles de noche para mapaches. Los únicos llegan con pistas de Bret, en el móvil de Jason.') },
  fish: { n: w('Fish', 'Peixes', 'Peces'), tip: w('Swim close to them: you do not need to catch any. Lakes and rivers have some, the coast has the others.', 'Nade perto deles: não precisa pescar. Uns ficam em lagos e rios, outros no mar.', 'Nada cerca de ellos: no hace falta pescarlos. Unos están en lagos y ríos, otros en el mar.') },
  mammal: { n: w('Mammals', 'Mamíferos', 'Mamíferos'), tip: w('Farms for cattle, sheep, goats and horses. Dolphins, manatees and whales are in the sea. The tiger is in the zoo on Waxman Island.', 'Fazendas para gado, ovelhas, cabras e cavalos. Golfinhos, peixes-boi e baleias ficam no mar. O tigre está no zoológico da Waxman Island.', 'Granjas para vacas, ovejas, cabras y caballos. Delfines, manatíes y ballenas están en el mar. El tigre está en el zoo de Waxman Island.') },
  pet: { n: w('Cats and dogs', 'Gatos e cachorros', 'Gatos y perros'), tip: w('Every breed counts on its own. Look at residential streets, gardens and people walking dogs.', 'Cada raça conta separado. Olhe ruas residenciais, jardins e quem passeia com cachorro.', 'Cada raza cuenta aparte. Mira en calles residenciales, jardines y gente que pasea perros.') },
  reptile: { n: w('Reptiles and amphibians', 'Répteis e anfíbios', 'Reptiles y anfibios'), tip: w('Edges of marshes and lakes. Walk slowly: frogs are small. The sea turtle is in the water.', 'Beira de pântanos e lagos. Ande devagar: os sapos são pequenos. A tartaruga marinha fica na água.', 'Orillas de pantanos y lagos. Camina despacio: las ranas son pequeñas. La tortuga marina está en el agua.') },
  bird: { n: w('Birds', 'Aves', 'Aves'), tip: w('Use the binoculars from far away, before they fly. Each region has its own birds.', 'Use o binóculo de longe, antes que voem. Cada região tem as suas aves.', 'Usa los prismáticos de lejos, antes de que vuelen. Cada región tiene sus aves.') },
  aquatic: { n: w('Aquatic', 'Aquáticos', 'Acuáticos'), tip: w('Dive around the Keys. Rays, crabs and jellyfish are near the shore, big sharks are far from it.', 'Mergulhe em volta das Keys. Arraias, caranguejos e águas-vivas ficam perto da costa, os tubarões grandes ficam longe.', 'Bucea alrededor de los Cayos. Rayas, cangrejos y medusas están cerca de la costa, los tiburones grandes están lejos.') },
  other: { n: w('Special', 'Especiais', 'Especiales'), tip: w('Pets in costume, mutated animals and rare meetings. Not all of them have a known place.', 'Bichos fantasiados, animais mutantes e encontros raros. Nem todos têm lugar conhecido.', 'Mascotas disfrazadas, animales mutantes y encuentros raros. No todos tienen un lugar conocido.') },
};
const S = {
  title: w('Animals', 'Animais', 'Animales'), sub: w('All 255, to tick as you study them', 'Todos os 255, para marcar conforme estuda', 'Los 255, para marcar según los estudias'),
  need: w('of 255 studied. 100 are enough for the 100%.', 'de 255 estudados. Para o 100%, bastam 100.', 'de 255 estudiados. Para el 100% bastan 100.'),
  how: w('Point the binoculars at the animal, zoom in and hold R1 or RB until the study ends. In the water, just swim near it. You never need to kill one for this.', 'Aponte o binóculo para o animal, aproxime e segure R1 ou RB até o estudo acabar. Na água, basta nadar perto. Nunca é preciso matar nenhum para isso.', 'Apunta al animal con los prismáticos, acerca la vista y mantén R1 o RB hasta terminar. En el agua, basta con nadar cerca. Nunca hace falta matar a ninguno para esto.'),
  find: w('Find an animal (names in English)', 'Busque um animal (nomes em inglês)', 'Busca un animal (nombres en inglés)'), all: w('All', 'Todos', 'Todos'), hide: w('Not done', 'Não feitos', 'Sin hacer'), none: w('No animal matches.', 'Nenhum animal com estes filtros.', 'Ningún animal con estos filtros.'),
  spots: w('spots', 'pontos', 'puntos'), spot: w('spot', 'ponto', 'punto'), note: w('The list and its size match in two guides. Not checked in the game by this project yet. Spots are places where players saw the animal: it may not be there every time.', 'A lista e o total coincidem em dois guias. Ainda não conferido no jogo por este projeto. Os pontos são lugares onde jogadores viram o animal: ele pode não estar lá sempre.', 'La lista y el total coinciden en dos guías. Este proyecto aún no lo ha comprobado en el juego. Los puntos son lugares donde los jugadores vieron al animal: puede no estar siempre.'),
};
let tab = '', find = '';
export const studied = () => list.filter((a) => isDone(a.id)).length;
export const animalTile = () => `<li><a href="#/wiki/animals">${coverArt('card-hunting', 'coast')}<b>${tx(S.title)}</b><small>${tx(S.sub)}</small></a></li>`;
export const animalIndex = () => list.map((a) => ({ key: fold(`${a.n} ${tx(TABS[a.g].n)} animal`), kind: 'animal' as const, ref: a }));
export const animalTab = (a: Animal) => tx(TABS[a.g].n);
/** Opens the list on one animal, or on everything. */
export const openAnimal = (n: string | null) => { tab = ''; find = n ?? ''; };
const row = (a: Animal) => {
  const on = isDone(a.id), n = a.p?.length ?? 0;
  return `<li class="${on ? 'met' : ''}">${tick(`data-wild="${a.id}"`, on, a.n)}<div class="grow"><b>${esc(a.n)}</b><small>${tx(TABS[a.g].n)}</small>${n ? `<span class="row">${a.p!.slice(0, 6).map((p, i) => `<a class="text" href="#/map?p=${encodeURIComponent(p)}" aria-label="${esc(a.n)}: ${tx(S.spot)} ${i + 1}">${icon('map-pin')}${n === 1 ? esc(place.get(p)?.a ?? tx(S.spot)) : i + 1}</a>`).join('')}</span>` : ''}</div></li>`;
};
const rows = () => list.filter((a) => (!tab || a.g === tab) && (!prefs.hideDone || !isDone(a.id)) && (!find || fold(a.n).includes(fold(find)))).map(row).join('') || `<li class="empty">${tx(S.none)}</li>`;
export function animalsView() {
  const n = studied(), of = (g: string) => list.filter((a) => a.g === g);
  return `<a class="text back" href="#/wiki">${icon('arrow-left')}${t('back')}</a><h1>${tx(S.title)}</h1><div class="hero" ${heroArt('card-hunting', 'coast')}><strong>${num(n)}</strong><span>${tx(S.need)}</span><progress value="${Math.min(n, 100)}" max="100"></progress></div>
  <p>${tx(S.how)}</p><div class="sift ink"><input id="wild-find" type="search" value="${esc(find)}" placeholder="${tx(S.find)}" aria-label="${tx(S.find)}" autocomplete="off"></div>
  <div class="chips strip" role="group"><button data-tab="" aria-pressed="${!tab}">${tx(S.all)}</button>${Object.entries(TABS).map(([g, x]) => `<button data-tab="${g}" aria-pressed="${tab === g}">${tx(x.n)} <small>${of(g).filter((a) => isDone(a.id)).length}/${of(g).length}</small></button>`).join('')}<button id="hide" aria-pressed="${prefs.hideDone}">${tx(S.hide)}</button></div>
  ${tab ? `<p class="note">${tx(TABS[tab].tip)}</p>` : ''}<ul class="list" id="wild">${rows()}</ul><p class="note">${tx(S.note)}</p>`;
}
document.addEventListener('input', (e) => { const i = e.target as HTMLInputElement; if (i.id === 'wild-find') { find = i.value.trim(); document.getElementById('wild')!.innerHTML = rows(); } });
export const setTab = (g: string) => { tab = g; };
