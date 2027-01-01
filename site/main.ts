import '@fontsource-variable/anybody/wdth.css';
import '@fontsource-variable/figtree';
import './style.css';

// English lives in the HTML, so the page reads well without JavaScript.
const PT: Record<string, string> = {
  title: 'Leonida Companion: mapa, 100% e platina de GTA VI', skip: 'Ir para o conteúdo', n1: 'Platina', n2: 'Estilo', n3: 'Wiki', n4: 'A história',
  h1: 'Leonida inteira, no celular ao lado do controle', lead: 'Mapa, lista de 100%, troféus, estilo e wiki de GTA VI, com uma busca e um progresso só. Grátis, open source e offline.',
  open: 'Abrir o mapa', code: 'Ver o código', fan: 'Projeto de fã, não oficial. Sem vínculo com a Rockstar Games ou a Take-Two Interactive.', try: 'Experimente aqui mesmo',
  p1: 'Saiba o que falta para a platina', p2: 'Os 35 requisitos dos 100% e os 55 troféus ficam em um só lugar. Marque um banco no mapa e o objetivo dos bancos avança sozinho.', p3: 'Os círculos no mapa contam o que ainda falta fazer ali. Um toque leva ao próximo item mais perto. Troféus da história ficam ocultos até você pedir.',
  s1: 'O estilo tem página própria', s2: 'Roupas, cabelo, barba, unhas e maquiagem não contam para os 100%. Acompanhamos mesmo assim, porque metade da graça é o visual do Jason e da Lucia.', s3: 'São 3.580 visuais com preço e loja: cabelo, barba, maquiagem, unhas, tatuagens e roupas. Veja os menus dos salões no jogo sem sair do app. Junte as suas capturas: elas ficam no seu aparelho.',
  w1: 'Uma wiki que aponta para o mapa', w2: 'Leia quando os bancos são liberados e veja os 22 com um toque. Cada página lista as fontes e o dia em que foi conferida.', w3: 'Diga em que capítulo você está. Ela lista as 91 missões com prints do jogo, o que você perde se seguir e o que ainda falta. Os próximos capítulos ficam fechados até você pedir.',
  r1: 'Seis regiões, um mapa', r2: 'Do neon de Vice City à rocha vermelha de Mount Kalaga. Capturas oficiais de GTA VI, © Rockstar Games.',
  d1: '5.415 lugares, com honestidade sobre cada um', k1: 'coincidem com uma segunda base pública', k2: 'categorias para filtrar', k3: 'conferidos por nós no jogo, até agora', d2: 'Cada ponto diz até onde foi conferido. Quando os pontos não batem com o total do jogo, o app mostra os dois números.',
  t1: 'A primeira versão era ruim. Arraste para ver.', t2: 'Eu vivia dividido entre criar com IA e jogar GTA VI, sem um lugar único para pesquisar. Este projeto é as duas coisas ao mesmo tempo.', t3: 'O primeiro mapa era um palpite feito de hexágonos. Horas depois, tinha o litoral e as ruas reais, em preto e neon. Os erros também estão no diário.', t4: 'Ler o diário de desenvolvimento (em inglês)', cmp: 'Comparar a primeira versão com a atual',
  j1: 'Você joga. Isso já ajuda.', j2: 'Confirme um ponto, anote o menu de um salão ou corrija uma tradução. Não precisa programar.', j3: 'Enviar algo que você achou', j4: 'Dar uma estrela no GitHub',
  f1: 'Lugares, litoral e ruas adaptados do', f2: 'Ícones Lucide, mapa com Leaflet, fontes Anybody e Figtree.', f3: 'Todos os créditos', f4: 'Grand Theft Auto e os nomes do jogo pertencem à Rockstar Games e à Take-Two Interactive. Fotos: capturas oficiais de GTA VI, © Rockstar Games, usadas sem fins lucrativos segundo a política deles para fãs.', f5: 'Feito por', f6: 'com a ajuda de um assistente de programação com IA.',
};
const ES: Record<string, string> = {
  title: 'Leonida Companion: mapa, 100 % y platino de GTA VI', skip: 'Ir al contenido', n1: 'Platino', n2: 'Estilo', n3: 'Wiki', n4: 'La historia',
  h1: 'Toda Leonida, en el móvil junto al mando', lead: 'Mapa, lista del 100 %, trofeos, estilo y wiki de GTA VI, con una sola búsqueda y un solo progreso. Gratis, de código abierto y sin conexión.',
  open: 'Abrir el mapa', code: 'Ver el código', fan: 'Proyecto de fans, no oficial. Sin vínculo con Rockstar Games ni Take-Two Interactive.', try: 'Pruébalo aquí mismo',
  p1: 'Sabe qué te falta para el platino', p2: 'Los 35 requisitos del 100 % y los 55 trofeos están en un solo lugar. Marca un banco en el mapa y el objetivo de los bancos avanza solo.', p3: 'Los círculos del mapa cuentan lo que te queda por hacer allí. Un toque te lleva al siguiente más cercano. Los trofeos de la historia siguen ocultos hasta que los pidas.',
  s1: 'El estilo tiene su propia página', s2: 'La ropa, el pelo, la barba, las uñas y el maquillaje no cuentan para el 100 %. Los seguimos igual, porque la mitad de la gracia es cómo se ven Jason y Lucia.', s3: 'Son 3580 looks con precio y tienda: pelo, barba, maquillaje, uñas, tatuajes y ropa. Mira los menús de los salones en el juego sin salir de la app. Añade tus capturas: se quedan en tu dispositivo.',
  w1: 'Una wiki que señala el mapa', w2: 'Lee cuándo se abren los bancos y mira los 22 con un toque. Cada página indica sus fuentes y el día en que se comprobó.', w3: 'Dile en qué capítulo estás. Lista las 91 misiones con capturas del juego, lo que pierdes si sigues y lo que aún falta. Los capítulos siguientes quedan cerrados hasta que lo pidas.',
  r1: 'Seis regiones, un mapa', r2: 'Del neón de Vice City a la roca roja de Mount Kalaga. Capturas oficiales de GTA VI, © Rockstar Games.',
  d1: '5415 lugares, con honestidad sobre cada uno', k1: 'coinciden con una segunda base pública', k2: 'categorías para filtrar', k3: 'comprobados por nosotros en el juego, por ahora', d2: 'Cada punto dice hasta dónde se comprobó. Cuando los puntos no cuadran con el total del juego, la app muestra los dos números.',
  t1: 'La primera versión era mala. Arrastra para verla.', t2: 'Vivía dividido entre crear con IA y jugar a GTA VI, sin un único lugar donde buscar. Este proyecto es ambas cosas a la vez.', t3: 'El primer mapa era una suposición hecha de hexágonos. Horas después tenía la costa y las calles reales, en negro y neón. Los errores también están en el diario.', t4: 'Leer el diario de desarrollo (en inglés)', cmp: 'Comparar la primera versión con la actual',
  j1: 'Tú juegas. Eso ya ayuda.', j2: 'Confirma un punto, anota el menú de un salón o corrige una traducción. No hace falta programar.', j3: 'Enviar algo que encontraste', j4: 'Dale una estrella en GitHub',
  f1: 'Lugares, costa y calles adaptados de', f2: 'Iconos Lucide, mapa con Leaflet, fuentes Anybody y Figtree.', f3: 'Todos los créditos', f4: 'Grand Theft Auto y los nombres del juego pertenecen a Rockstar Games y Take-Two Interactive. Fotos: capturas oficiales de GTA VI, © Rockstar Games, usadas sin ánimo de lucro según su política para fans.', f5: 'Hecho por', f6: 'con la ayuda de un asistente de programación con IA.',
};
const EN: Record<string, string> = { title: document.title, cmp: 'Compare first and current version' };
const texts = document.querySelectorAll<HTMLElement>('[data-t]');
for (const e of texts) EN[e.dataset.t!] = e.textContent!;

function show(l: string) {
  const d = l === 'pt-BR' ? PT : l === 'es' ? ES : EN;
  document.documentElement.lang = l; document.title = d.title;
  for (const e of texts) e.textContent = d[e.dataset.t!] ?? EN[e.dataset.t!];
  for (const e of document.querySelectorAll<HTMLElement>('[data-ta]')) e.setAttribute('aria-label', d[e.dataset.ta!]);
  for (const e of document.querySelectorAll<HTMLElement>('[data-n]')) e.textContent = Number(e.dataset.n).toLocaleString(l);
  for (const b of document.querySelectorAll<HTMLElement>('[data-lang]')) b.setAttribute('aria-pressed', String(b.dataset.lang === l));
}
const saved = (() => { try { return localStorage.getItem('leonida.site'); } catch { return null; } })();
const first = navigator.language.toLowerCase();
show(saved ?? (first.startsWith('pt') ? 'pt-BR' : first.startsWith('es') ? 'es' : 'en'));
for (const b of document.querySelectorAll<HTMLElement>('[data-lang]')) b.onclick = () => { show(b.dataset.lang!); try { localStorage.setItem('leonida.site', b.dataset.lang!); } catch { /* private mode */ } };

// The real app, loaded only when asked for.
document.getElementById('try')!.onclick = () => {
  const f = document.createElement('iframe'); f.src = './app/'; f.title = 'Leonida Companion';
  document.getElementById('demo')!.replaceChildren(f);
};
const range = document.querySelector<HTMLInputElement>('.compare input')!;
range.oninput = () => range.parentElement!.style.setProperty('--x', `${range.value}%`);
