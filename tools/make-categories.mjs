// Source of truth for categories. Run: node tools/make-categories.mjs
// Row: id | group | colour | lucide icon | en | pt-BR | es | upstream "kind", "kind:type" or "id:…" list | comparison categories | total in game | total source
import { writeFile } from 'node:fs/promises';
const P = 'powerpyx-100';
// Food stalls, a bar, a deli, a boutique and two yard sales: only the ones that sell something to wear, by upstream id.
const STALLS = ['food-and-drink-002', 'cafe-takeout-015', 'street-food-041', 'street-food-042', 'street-food-048', 'street-food-053', 'street-food-054', 'street-food-117', 'street-food-119', 'street-food-176', 'street-food-179', 'street-food-187', 'clothing-souvenir-001', 'random-event-028', 'random-event-088'].map((i) => `id:${i}`);
const rows = `
flamingo|collect|#ff6fae|bird|Cocaine flamingos|Flamingos de cocaína|Flamencos de cocaína|flamingo|cocaine-flamingos|125|${P}
card|collect|#ffd166|spade|Collectible cards|Cartas colecionáveis|Cartas coleccionables|card|cards-*|480|${P}
waink|collect|#8be28b|scan-line|WAiNK scans|Escaneamentos WAiNK|Escaneos WAiNK|waink,other:Waink Noflusher|waink-scans|108|${P}
magazine|collect|#c99bff|book-open|Magazines, books and comics|Revistas, livros e gibis|Revistas, libros y cómics|magazine:Magazine,magazine:Comics|reading|27|${P}
bookswap|collect|#c99bff|library|Book swaps|Trocas de livros|Intercambios de libros|bookswap|book-swaps|7|${P}
underwater|collect|#5cc8ff|anchor|Underwater discoveries|Descobertas submarinas|Hallazgos submarinos|underwater|underwater|33|${P}
treasure|collect|#f2b84b|ship-wheel|Dive treasures (Kenton)|Tesouros de mergulho (Kenton)|Tesoros de buceo (Kenton)|treasure|kenton-treasures,kenton-relics||
playlist|collect|#ff9d6e|disc-3|Unique playlist posters|Pôsteres das playlists únicas|Carteles de playlists únicas|playlist|playlists||
meteorite|collect|#b7a6c9|orbit|Meteorites|Meteoritos|Meteoritos|meteorite|meteorites||
doubloon|collect|#f2b84b|coins|Doubloons|Dobrões|Doblones|doubloon|doubloons||
bottle|collect|#7fd6c2|mail|Messages in bottles|Mensagens em garrafas|Mensajes en botellas|bottle|messages-in-bottles||
streetart|collect|#ff8a5c|palette|Ahol street art|Arte de rua Ahol|Arte callejero Ahol|streetart|ahol-street-art||
mural|collect|#ff8a5c|image|1010 murals|Murais 1010|Murales 1010|mural|murals||
stunt|activity|#ff7a45|move-up-right|Stunt jumps|Saltos acrobáticos|Saltos acrobáticos|stunt|stunt-jumps|130|${P}
bridge|activity|#ff7a45|plane|Under the bridge|Voos sob pontes|Vuelos bajo puentes|bridge|under-the-bridge|202|${P}
knife|activity|#ff7a45|plane-takeoff|Knife flights|Voos entre prédios|Vuelos entre edificios|knife|knife-flights|40|${P}
basejump|activity|#ff7a45|wind|Base jumps|Saltos base|Saltos base|basejump:BASE jump|base-jumps|25|${P}
hoop|activity|#ffa94d|volleyball|Basketball hoops|Cestas de basquete|Canastas de baloncesto|hoop|basketball|100|${P}
drone|activity|#6fd3ff|drone|Drone races|Corridas de drone|Carreras de drones|drone|drone-races|42|${P}
race|activity|#6fd3ff|flag|Races and race challenges|Corridas e desafios de corrida|Carreras y desafíos|race|races,race-challenges|53|${P}
range|activity|#ff6b6b|target|Shooting ranges|Estandes de tiro|Campos de tiro|range|shooting-ranges||
meditation|activity|#9be7d8|flower-2|Meditation spots|Pontos de meditação|Puntos de meditación|meditation|meditations|10|${P}
bret|activity|#d9a066|crosshair|Bret's target decks|Alvos de caça do Bret|Objetivos de caza de Bret|bret||15|${P}
arcade|activity|#c99bff|gamepad-2|Arcade cabinets|Fliperamas|Máquinas recreativas|arcade:Arcade|arcade||
pool|activity|#8be28b|circle-dot|Pool tables|Mesas de sinuca|Mesas de billar|arcade:Pool|pool||
minigolf|activity|#8be28b|land-plot|Mini golf|Minigolfe|Minigolf|arcade:Mini golf|mini-golf|3|${P}
fishing|activity|#5cc8ff|fish|Fishing spots|Pontos de pesca|Zonas de pesca|fishing|fishing||
hunting|activity|#d9a066|paw-print|Hunting and animals|Caça e animais|Caza y animales|hunting,other:Animal Spawn|rare-animals||
bank|crime|#7ee08a|landmark|Banks|Bancos|Bancos|bank|banks|22|${P}
gang|crime|#ff5b6e|skull|Gang operations|Operações de gangues|Operaciones de bandas|gang|illegal-operations,criminal-compounds|39|${P}
payday|crime|#7ee08a|hand-coins|Payday loans|Lojas de empréstimo|Casas de préstamos|payday|payday-loans|7|${P}
smash|crime|#8fd8ff|gem|Smash 'n' grabs|Joalherias e penhores|Joyerías y empeños|smash|jewelry-stores,pawn-shops|35|${P}
stickup|crime|#ffc38a|store|Convenience and liquor stores|Conveniências e lojas de bebidas|Tiendas y licorerías|store|convenience-stores,liquor-stores||
safe|crime|#b7a6c9|vault|Safes|Cofres|Cajas fuertes|safe|safes||
fence|crime|#ffc38a|tag|Fences|Receptadores|Peristas|fence:Fence|||
kittylab|crime|#ff5b6e|flask-conical|Kitty Litter labs|Laboratórios Kitty Litter|Laboratorios Kitty Litter|kittylab|kitty-litter-labs||
clothes|style|#ff9ecb|shirt|Clothing stores|Lojas de roupas|Tiendas de ropa|shop:Clothes shop|casual-street,formal,sportswear,souvenir-swimwear,thrift||
shoes|style|#ff9ecb|footprints|Shoe stores|Lojas de calçados|Zapaterías|shop:Shoe shop|footwear||
salon|style|#ff9ecb|scissors|Barbers and salons|Barbearias e salões|Barberías y salones|shop:Hair salon|barbers|18|theclick-salons
stylejason|style|#ffd166|sparkles|Jason's style magazines|Revistas de estilo do Jason|Revistas de estilo de Jason|magazine:Jason's Magazine Style|style-magazines|13|${P}
stylelucia|style|#ffd166|sparkles|Lucia's style magazines|Revistas de estilo da Lucia|Revistas de estilo de Lucia|magazine:Lucia's Magazine Style|style-magazines|15|${P}
tattoo|style|#c77dff|pen-tool|Tattoo parlors|Estúdios de tatuagem|Estudios de tatuajes|shop:Tattoo parlour|tattoos|11|allthings-tattoos
tattoomag|style|#ffd166|pen-tool|Tattoo magazines|Revistas de tatuagem|Revistas de tatuajes|magazine:Magazine Tattoo|tattoo-magazines|17|${P}
watch|style|#f2b84b|watch|Luxury watches|Relógios de luxo|Relojes de lujo|watch|luxury-watches|34|${P}
pickup|style|#ff9ecb|glasses|Clothing pickups|Roupas encontradas|Ropa encontrada|clothing|clothing-pickups||
standout|vehicle|#6fd3ff|car|Standout vehicles|Veículos de destaque|Vehículos destacados|vehicle:Standout vehicle,vehicle:Vehicle spawn|standout-vehicles||
request|vehicle|#6fd3ff|key-round|Vehicle requests|Encomendas de veículos|Encargos de vehículos|vehicle:Vehicle request|||
wyman|vehicle|#6fd3ff|wrench|Wyman's car parts|Peças dos carros do Wyman|Piezas de los coches de Wyman|other:Wyman Car|||
modshop|vehicle|#ffa94d|cog|Mod shops|Oficinas de personalização|Talleres de modificación|shop:Mod shop|mod-shops||
spray|vehicle|#ffa94d|spray-can|Pay 'n' Spray|Pay 'n' Spray|Pay 'n' Spray|fence:Pay 'n' Spray|pay-n-spray||
garage|vehicle|#ffa94d|warehouse|Garages|Garagens|Garajes|safehouse:Garage|garages||
carmeet|vehicle|#6fd3ff|users|Car meets and dealerships|Encontros de carros e concessionárias|Quedadas y concesionarios|other:Car Meet,other:Car Dealership|car-meets||
easteregg|world|#b6f09c|egg|Easter eggs|Easter eggs|Easter eggs|easteregg,other:Vice City Portal|easter-eggs||
sidequest|world|#d79bff|message-circle-question|Side quests|Missões secundárias|Misiones secundarias|other:Side Mission|contacts||
landmark|world|#fff0dc|map-pinned|Landmarks and towns|Marcos e cidades|Lugares y ciudades|building|||
shipwreck|world|#5cc8ff|ship|Shipwrecks|Naufrágios|Naufragios|other:Shipwreck|||
safehouse|world|#fff0dc|house|Safehouses|Esconderijos|Pisos francos|safehouse:Safehouse|safehouses||
uniqueweapon|world|#ff6b6b|swords|Unique weapons|Armas únicas|Armas únicas|weapon:Unique Weapon|unique-weapons||
weaponpickup|world|#ff6b6b|bomb|Weapon pickups|Armas encontradas|Armas encontradas|weapon:Weapon pickup|||
gunstore|world|#ff6b6b|shield|Gun stores|Lojas de armas|Armerías|shop:Ammu-Nation|gun-stores||
electronics|world|#6fd3ff|smartphone|Electronics stores|Lojas de eletrônicos|Tiendas de electrónica|shop:Electronics,shop:Phone Store|electronics||
gym|world|#8be28b|dumbbell|Gyms and weight benches|Academias e bancos de musculação|Gimnasios y bancos de pesas|leisure:Gym|gyms||
stall|style|#ff9ecb|store|Stalls and small shops with clothes|Barracas e lojinhas com roupas|Puestos y tiendas pequeñas con ropa|${STALLS}|street-food,cafes,bars-clubs,easter-eggs||
`.trim().split('\n').map((r) => r.split('|'));
// Extra words the search understands for a category.
const ALSO = {
  salon: { en: 'hair haircut beard makeup nails', 'pt-BR': 'cabelo corte barba maquiagem unhas', es: 'pelo corte barba maquillaje uñas' },
  clothes: { en: 'outfits', 'pt-BR': 'visual', es: 'conjuntos' },
  sidequest: { en: 'side missions strangers', 'pt-BR': 'missões estranhos', es: 'misiones extraños' },
};
const out = rows.map(([id, group, color, icon, en, pt, es, from, compare, total, totalSource]) => ({
  id, group, color, icon, name: { en, 'pt-BR': pt, es },
  ...(ALSO[id] ? { also: ALSO[id] } : {}),
  from: from.split(',').filter(Boolean), compare: compare.split(',').filter(Boolean),
  ...(total ? { total: Number(total), totalSource } : {}),
}));
await writeFile(new URL('../data/categories.json', import.meta.url), '[\n' + out.map((c) => ' ' + JSON.stringify(c)).join(',\n') + '\n]\n');
console.log(out.length, 'categories');
