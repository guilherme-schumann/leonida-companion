// Source of truth for trophies and the 100% checklist. Run: node tools/make-progress.mjs
import { writeFile } from 'node:fs/promises';
const L = (en, pt, es) => ({ en, 'pt-BR': pt, es });
const dump = (f, a) => writeFile(new URL(`../data/${f}`, import.meta.url), '[\n' + a.map((x) => ' ' + JSON.stringify(x)).join(',\n') + '\n]\n');

// name | tier | gamerscore | spoiler | en | pt | es | category links
const trophies = `
Vice Got a Price!|platinum|0||Unlock every other trophy.|Desbloqueie todos os outros troféus.|Desbloquea todos los demás trofeos.|
Just Like Paradise|bronze|5|s|Finish the mission Gone Fishing.|Termine a missão Gone Fishing.|Termina la misión Gone Fishing.|
Paradise Lost|bronze|20|s|Finish Chapter 1.|Termine o Capítulo 1.|Termina el Capítulo 1.|
Trust|bronze|10|s|Finish the mission Breakfast Run.|Termine a missão Breakfast Run.|Termina la misión Breakfast Run.|
T**s Ass Drug Money|bronze|20|s|Finish Chapter 2.|Termine o Capítulo 2.|Termina el Capítulo 2.|
Break the Bank|bronze|25|s|Finish the mission The Cartel Heist.|Termine a missão The Cartel Heist.|Termina la misión The Cartel Heist.|
Vice City, Baby!|bronze|20|s|Finish Chapter 3.|Termine o Capítulo 3.|Termina el Capítulo 3.|
Family Matters|bronze|15|s|Finish the mission Child's Play.|Termine a missão Child's Play.|Termina la misión Child's Play.|
DWNFALL|bronze|15|s|Finish the mission Headliners.|Termine a missão Headliners.|Termina la misión Headliners.|
Hi-Jacked|bronze|25|s|Finish the mission VCIA Takedown.|Termine a missão VCIA Takedown.|Termina la misión VCIA Takedown.|
Top of the World, Ma|bronze|20|s|Finish Chapter 4.|Termine o Capítulo 4.|Termina el Capítulo 4.|
Snow Storm|bronze|25|s|Finish the mission Operation Savage Glory.|Termine a missão Operation Savage Glory.|Termina la misión Operation Savage Glory.|
You Gotta Know When to Get Off|gold|50|s|Finish the final story mission.|Termine a última missão da história.|Termina la última misión de la historia.|
Strangers & Freaks|silver|30||Complete 8 mission chains given by strangers.|Complete 8 séries de missões de estranhos.|Completa 8 cadenas de misiones de extraños.|sidequest
Baited My Tackle|bronze|10||Win Cal's fishing challenge.|Vença o desafio de pesca do Cal.|Gana el desafío de pesca de Cal.|fishing
Road to Rehabilitation|bronze|15||Finish Andy's mission chain (Lucia only).|Termine a série de missões da Andy (só com a Lucia).|Termina la cadena de misiones de Andy (solo con Lucia).|sidequest
This Was No Boat Accident|bronze|15||Finish Kenton's mission chain.|Termine a série de missões do Kenton.|Termina la cadena de misiones de Kenton.|treasure
The Lone Rider|bronze|15||Finish Billy's mission chain.|Termine a série de missões do Billy.|Termina la cadena de misiones de Billy.|sidequest
Supply & Demand|bronze|20||Finish Randy's mission chain.|Termine a série de missões do Randy.|Termina la cadena de misiones de Randy.|sidequest
Spin On This!|bronze|15||Finish Tyrone's mission chain (Jason only).|Termine a série de missões do Tyrone (só com o Jason).|Termina la cadena de misiones de Tyrone (solo con Jason).|kittylab
Fair Game|bronze|15||Hunt one unique animal for Bret (Jason only).|Cace um animal único para o Bret (só com o Jason).|Caza un animal único para Bret (solo con Jason).|bret
Cunning Stunts|silver|40||Complete 250 of the 397 stunts.|Complete 250 das 397 acrobacias.|Completa 250 de las 397 acrobacias.|stunt,bridge,knife,basejump
Master of None|bronze|20||Try each kind of activity once.|Experimente cada tipo de atividade uma vez.|Prueba cada tipo de actividad una vez.|
The Shootist|silver|40||Earn gold in all 42 shooting range challenges.|Ganhe ouro nos 42 desafios de tiro.|Consigue el oro en los 42 desafíos de tiro.|range
Top Fun|bronze|15||Win one drone race at each of the 14 locations.|Vença uma corrida de drone em cada um dos 14 locais.|Gana una carrera de drones en cada una de las 14 zonas.|drone
Earn Cash, Not Kudos|bronze|20||Win 20 different races.|Vença 20 corridas diferentes.|Gana 20 carreras distintas.|race
Stick Fiddler|bronze|10||Finish one arcade game.|Termine um jogo de fliperama.|Termina un juego recreativo.|arcade
One Last Thing|bronze|5||Complete 50 of the 80 challenges.|Complete 50 dos 80 desafios.|Completa 50 de los 80 desafíos.|
Personal Best|bronze|5||Max out strength for both Jason and Lucia.|Leve a força do Jason e da Lucia ao máximo.|Lleva al máximo la fuerza de Jason y de Lucia.|
Hot Together|bronze|20||Escape a 4-star Wanted Level with your partner.|Escape de 4 estrelas de procurado junto com seu par.|Escapa de 4 estrellas de búsqueda con tu pareja.|
Retail Therapy|bronze|20||With your partner, rob 3 shops in a row while still wanted.|Com seu par, roube 3 lojas seguidas sem perder o nível de procurado.|Con tu pareja, roba 3 tiendas seguidas sin perder el nivel de búsqueda.|stickup
Sneakthief|bronze|10||Rob a jewelry store without being detected.|Roube uma joalheria sem ser detectado.|Roba una joyería sin que te detecten.|smash
A Classic Blitz Play|bronze|10||Rob an armored truck and get away.|Roube um carro-forte e escape.|Roba un furgón blindado y escapa.|
Maximum Withdrawal|silver|40||Rob 5 bank vaults and get away.|Roube 5 cofres de banco e escape.|Roba 5 cámaras de banco y escapa.|bank
Pest Control|bronze|20||Rob one illegal operation of each gang.|Roube uma operação ilegal de cada gangue.|Roba una operación ilegal de cada banda.|gang
Dime on the Dollar|bronze|20||Launder $250,000 in marked bills through contacts.|Lave US$ 250.000 em notas marcadas com seus contatos.|Blanquea 250.000 $ en billetes marcados con tus contactos.|bank,payday
Gunslinger|bronze|10||Take down 5 enemies in one use of Combat Focus.|Derrube 5 inimigos em um único uso do Combat Focus.|Abate a 5 enemigos en un solo uso de Combat Focus.|
Catch Me If You Can|bronze|10||Steal a passenger plane docked at a VCIA terminal and take off.|Roube um avião de passageiros parado em um terminal do VCIA e decole.|Roba un avión de pasajeros atracado en una terminal del VCIA y despega.|
Challenging Tank|bronze|10||Steal a Rhino tank and take out enemies with it.|Roube um tanque Rhino e derrube inimigos com ele.|Roba un tanque Rhino y abate enemigos con él.|
Let's Go Bowling|bronze|5||Take all 3 valuables from the Kolt & Associates bowling alley.|Leve os 3 itens de valor do boliche da Kolt & Associates.|Llévate los 3 objetos de valor de la bolera de Kolt & Associates.|gang
A Long Road|gold|100||Reach 100% completion.|Chegue a 100% de conclusão.|Alcanza el 100 %.|
Positive Mental Attitude|bronze|10||Meditate at every spot in Leonida.|Medite em todos os pontos de Leonida.|Medita en todos los puntos de Leonida.|meditation
Don't Touch My Deck|silver|30||Complete 3 collectible card sets.|Complete 3 coleções de cartas.|Completa 3 colecciones de cartas.|card
You WAiNKer!|silver|30||Scan 100 WAiNK locations.|Escaneie 100 locais WAiNK.|Escanea 100 lugares WAiNK.|waink
Whip It Good|bronze|20||Scan 100 vehicles.|Escaneie 100 veículos.|Escanea 100 vehículos.|
The Goodtime State|bronze|20||Uncover the whole map.|Revele o mapa inteiro.|Descubre todo el mapa.|landmark
Actions Speak Louder|bronze|5||Do 500 actions that shape your criminal profile.|Faça 500 ações que mudam seu perfil criminal.|Haz 500 acciones que cambien tu perfil criminal.|
Treat Yo Self|bronze|15||Spend $100,000 in shops.|Gaste US$ 100.000 em lojas.|Gasta 100.000 $ en tiendas.|clothes
Little Boxes|bronze|15||Buy the 8 garages that are for sale.|Compre as 8 garagens que estão à venda.|Compra los 8 garajes que están en venta.|garage
On the Spot|bronze|15||Register 10 vehicles in the Scooter Bros app.|Registre 10 veículos no app Scooter Bros.|Registra 10 vehículos en la app Scooter Bros.|
In The Beginning...|bronze|5||Drink an Apple Martini at the Ocean View rooftop bar.|Beba um Apple Martini no bar do terraço do Ocean View.|Bebe un Apple Martini en el bar de la azotea del Ocean View.|
Capital Offense|bronze|5||Drive the blue Banshee out through the showroom window in the south of Vice City.|Saia com o Banshee azul pela vitrine da concessionária no sul de Vice City.|Sal con el Banshee azul por el escaparate del concesionario del sur de Vice City.|carmeet
Bad Luck, I Guess|bronze|5||As Lucia, rob the payday loan store from the prologue again and get away on foot.|Com a Lucia, roube de novo a loja de empréstimo do prólogo e fuja a pé.|Con Lucia, vuelve a robar la casa de préstamos del prólogo y huye a pie.|payday
The Truth Is Out There|bronze|5||Complete the UFO easter egg near the Starlet Motel, alone and after 2 AM.|Complete o easter egg do OVNI perto do Starlet Motel, sem companhia e depois das 2h.|Completa el easter egg del ovni cerca del Starlet Motel, a solas y después de las 2:00.|easteregg
Ten Pin|bronze|5||Kick 10 pedestrians from a bike within 60 seconds.|Chute 10 pedestres de cima de uma moto em até 60 segundos.|Patea a 10 peatones desde una moto en 60 segundos.|
`.trim().split('\n').map((r, i) => { const [name, tier, gs, sp, en, pt, es, cats] = r.split('|');
  return { id: 't' + String(i + 1).padStart(2, '0'), name, tier, gamerscore: Number(gs), ...(sp ? { story: true } : {}), how: L(en, pt, es), categories: cats.split(',').filter(Boolean), sources: ['gamechecklists-trophies', 'powerpyx-trophies'] }; });
const tally = trophies.reduce((a, t) => ((a[t.tier] = (a[t.tier] ?? 0) + 1), a), {});
const score = trophies.reduce((a, t) => a + t.gamerscore, 0);
if (JSON.stringify(tally) !== '{"platinum":1,"bronze":46,"gold":2,"silver":6}' || score !== 1000) throw new Error('Trophy list does not add up: ' + JSON.stringify(tally) + score);
await dump('trophies.json', trophies);

// id | section | required | total | unit | en | pt | es | map categories | auto (pins are 1:1 with the in-game count)
const S = `
story|story|1|1||Finish the story|Terminar a história|Terminar la historia||
optional|story|100|||Optional tasks|Tarefas opcionais|Tareas opcionales|sidequest|
gang|story|39|39||Gang operations|Operações de gangues|Operaciones de bandas|gang|
bank|story|22|22||Bank jobs|Assaltos a bancos|Atracos a bancos|bank|1
payday|story|7|7||Payday loan jobs|Assaltos a lojas de empréstimo|Atracos a casas de préstamos|payday|1
smash|story|34|35||Smash 'n' grabs|Joalherias e penhores|Joyerías y empeños|smash|1
stickup|story|50|91||Stick ups|Assaltos a lojas|Atracos a tiendas|stickup|
vaults|story|8|8||Bank vaults|Cofres dos bancos|Cámaras de los bancos|bank|
narcotics|story|100000||$|Narcotics fenced|Drogas vendidas a receptadores|Drogas vendidas a peristas|fence|
jewelry|story|100000||$|Jewelry fenced|Joias vendidas a receptadores|Joyas vendidas a peristas|fence|
bills|story|250000||$|Marked bills fenced|Notas marcadas lavadas|Billetes marcados blanqueados|fence|
cars|story|200000||$|Vehicles fenced|Veículos vendidos|Vehículos vendidos|spray|
kenton|explore|5|7||Kenton sets|Coleções do Kenton|Colecciones de Kenton|treasure|
cards|explore|15|18||Collectible card sets|Coleções de cartas|Colecciones de cartas|card|
waink|explore|100|108||WAiNK locations|Locais WAiNK|Lugares WAiNK|waink|
underwater|explore|33|33||Underwater discoveries|Descobertas submarinas|Hallazgos submarinos|underwater|1
magazines|explore|30|34||Magazines, books and comics (with book swaps)|Revistas, livros e gibis (com trocas de livros)|Revistas, libros y cómics (con intercambios)|magazine,bookswap|
meditation|explore|15|18||Meditation sessions|Sessões de meditação|Sesiones de meditación|meditation|
flamingo|explore|100|125||Cocaine flamingos|Flamingos de cocaína|Flamencos de cocaína|flamingo|
playlists|explore|2|2||Unique playlists|Playlists únicas|Playlists únicas|playlist|
styles|explore|70|79||Discovered styles|Estilos descobertos|Estilos descubiertos|stylejason,stylelucia,tattoomag,watch|
races|explore|30|40||Unique races won|Corridas únicas vencidas|Carreras únicas ganadas|race|
racegold|explore|10|13||Race challenge gold medals|Ouros em desafios de corrida|Oros en desafíos de carrera|race|
range|explore|42|42||Shooting range gold medals|Ouros nos estandes de tiro|Oros en los campos de tiro|range|
games|explore|4|4||Video games played|Videogames jogados|Videojuegos jugados|arcade|
pool|explore|5|7||Pool opponents beaten|Adversários vencidos na sinuca|Rivales de billar vencidos|pool|
minigolf|explore|2|3||Mini golf courses played|Campos de minigolfe jogados|Campos de minigolf jugados|minigolf|1
hoops|explore|90|100||Basketball hoops|Cestas de basquete|Canastas de baloncesto|hoop|1
drones|explore|42|42||Drone time trials|Provas de drone|Contrarrelojes de dron|drone|1
stunts|explore|300|397||Stunts|Acrobacias|Acrobacias|stunt,bridge,knife,basejump|1
challenges|explore|70|80||Challenges|Desafios|Desafíos||
bret|explore|15|15||Bret's target decks|Alvos de caça do Bret|Objetivos de caza de Bret|bret|1
vehicles|discover|200|277||Base vehicles scanned|Veículos comuns escaneados|Vehículos base escaneados||
weapons|discover|50|66||Standard issue weapons|Armas comuns|Armas estándar|gunstore|
animals|discover|100|255||Animals studied|Animais estudados|Animales estudiados|hunting|
`.trim().split('\n').map((r) => { const [id, section, req, total, unit, en, pt, es, cats, auto] = r.split('|');
  return { id, section, required: Number(req), ...(total ? { total: Number(total) } : {}), ...(unit ? { unit } : {}), name: L(en, pt, es), categories: cats.split(',').filter(Boolean), ...(auto ? { auto: true } : {}), sources: ['powerpyx-100'] }; });
await dump('completion.json', S);
console.log(trophies.length, 'trophies', S.length, 'requirements');
