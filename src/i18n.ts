export type Lang = 'en' | 'pt-BR' | 'es';
export type Text = Record<Lang, string>;
export const LANGS: [Lang, string][] = [['en', 'English'], ['pt-BR', 'Português'], ['es', 'Español']];

const T = {
  map: ['Map', 'Mapa', 'Mapa'], goals: ['Goals', 'Objetivos', 'Objetivos'], style: ['Style', 'Estilo', 'Estilo'], wiki: ['Wiki', 'Wiki', 'Wiki'], more: ['More', 'Mais', 'Más'],
  trophies: ['Trophies', 'Troféus', 'Trofeos'], hundred: ['100% list', 'Lista de 100%', 'Lista del 100 %'],
  eggs: ['Easter eggs', 'Easter eggs', 'Easter eggs'], picture: ['See it in the game', 'Ver no jogo', 'Ver en el juego'], howTo: ['How to do it', 'Como fazer', 'Cómo hacerlo'],
  search: ['Search map, trophies and wiki', 'Buscar no mapa, troféus e wiki', 'Buscar en mapa, trofeos y wiki'],
  clear: ['Clear search', 'Limpar busca', 'Borrar búsqueda'], noResults: ['Nothing found. Try a shorter word.', 'Nada encontrado. Tente uma palavra mais curta.', 'Sin resultados. Prueba con una palabra más corta.'],
  filters: ['Filters', 'Filtros', 'Filtros'], close: ['Close', 'Fechar', 'Cerrar'], showAll: ['All', 'Tudo', 'Todo'], showNone: ['None', 'Nada', 'Nada'],
  extraPins: ['more pins than the game counts: may be repeats or other spots for the same item', 'pontos a mais que a conta do jogo: podem ser repetidos ou outros locais do mesmo item', 'puntos más que el recuento del juego: pueden ser repetidos u otros lugares del mismo objeto'],
  missingPins: ['not located yet', 'ainda sem localização', 'aún sin localizar'],
  styleNote: ['Clothes, hair, beard, nails and makeup are a goal of this project. They do not count towards the 100%. Style magazines, tattoo magazines and watches do.', 'Roupas, cabelo, barba, unhas e maquiagem são uma meta deste projeto. Não contam para os 100%. Revistas de estilo, revistas de tatuagem e relógios contam.', 'La ropa, el pelo, la barba, las uñas y el maquillaje son una meta de este proyecto. No cuentan para el 100 %. Las revistas de estilo, las de tatuajes y los relojes sí.'],
  offline: ['Offline use', 'Uso offline', 'Uso sin conexión'], offlineYes: ['Ready. The app opens without internet.', 'Pronto. O app abre sem internet.', 'Listo. La app se abre sin internet.'], offlineWait: ['Saving the app on this device…', 'Salvando o app neste aparelho…', 'Guardando la app en este dispositivo…'], offlineNo: ['Not available in this browser or address. The app needs HTTPS and internet here.', 'Indisponível neste navegador ou endereço. Aqui o app precisa de HTTPS e internet.', 'No disponible en este navegador o dirección. Aquí la app necesita HTTPS e internet.'],
  openList: ['Open the list', 'Abrir a lista', 'Abrir la lista'], vehicles: ['Vehicles', 'Veículos', 'Vehículos'], chapters: ['Chapters', 'Capítulos', 'Capítulos'], animals: ['Animals', 'Animais', 'Animales'],
  hideDone: ['Hide done', 'Ocultar concluídos', 'Ocultar completados'], showDone: ['Show done', 'Mostrar concluídos', 'Mostrar completados'],
  zoomIn: ['Zoom in', 'Aproximar', 'Acercar'], zoomOut: ['Zoom out', 'Afastar', 'Alejar'],
  markDone: ['Mark as done', 'Marcar como concluído', 'Marcar como completado'], done: ['Done', 'Concluído', 'Completado'], undo: ['Undo', 'Desfazer', 'Deshacer'],
  next: ['Next nearest', 'Próximo mais perto', 'Siguiente más cercano'], allDone: ['Everything here is done.', 'Tudo aqui está concluído.', 'Aquí está todo completado.'],
  copyLink: ['Copy link', 'Copiar link', 'Copiar enlace'], copied: ['Link copied', 'Link copiado', 'Enlace copiado'], copyFail: ['Could not copy. Copy the address bar instead.', 'Não foi possível copiar. Copie da barra de endereço.', 'No se pudo copiar. Copia la barra de direcciones.'],
  k1: ['Listed in one public dataset', 'Consta em uma base pública', 'Consta en una base pública'], k2: ['Two public datasets agree', 'Duas bases públicas coincidem', 'Dos bases públicas coinciden'], k3: ['Verified in the game', 'Conferido no jogo', 'Comprobado en el juego'],
  ultimate: ['Ultimate Edition only', 'Só na Ultimate Edition', 'Solo en la Ultimate Edition'], vault: ['Has a vault', 'Tem cofre', 'Tiene cámara'],
  estimate: ['Unofficial fan map', 'Mapa de fã, não oficial', 'Mapa de fans, no oficial'],
  g_collect: ['Collectibles', 'Colecionáveis', 'Coleccionables'], g_activity: ['Activities and stunts', 'Atividades e acrobacias', 'Actividades y acrobacias'], g_crime: ['Money and crime', 'Dinheiro e crime', 'Dinero y crimen'],
  g_style: ['Style', 'Estilo', 'Estilo'], g_vehicle: ['Vehicles', 'Veículos', 'Vehículos'], g_world: ['World', 'Mundo', 'Mundo'],
  p_hundred: ['100%', '100%', '100 %'],
  s_story: ['Story and tasks', 'História e tarefas', 'Historia y tareas'], s_explore: ['Exploration and activities', 'Exploração e atividades', 'Exploración y actividades'], s_discover: ['Discovery', 'Descoberta', 'Descubrimiento'],
  goalsMet: ['of 35 goals met', 'de 35 objetivos cumpridos', 'de 35 objetivos cumplidos'], trophiesDone: ['of 55 trophies', 'de 55 troféus', 'de 55 trofeos'],
  need: ['need', 'precisa de', 'necesitas'], of: ['of', 'de', 'de'], exist: ['exist', 'existem', 'existen'],
  auto: ['Counted from the map', 'Contado pelo mapa', 'Contado desde el mapa'], less: ['One less', 'Um a menos', 'Uno menos'], plus: ['One more', 'Mais um', 'Uno más'], amount: ['Amount', 'Quantidade', 'Cantidad'], seeMap: ['See on map', 'Ver no mapa', 'Ver en el mapa'],
  goalsNote: ['The game keeps the official count under Progress > Stats. Goals counted from the map use your marks; fill in the others by hand.', 'A contagem oficial fica no jogo, em Progress > Stats. Os objetivos contados pelo mapa usam as suas marcações; preencha os outros à mão.', 'El recuento oficial está en el juego, en Progress > Stats. Los objetivos contados desde el mapa usan tus marcas; rellena los demás a mano.'],
  storyHidden: ['Story trophy', 'Troféu da história', 'Trofeo de la historia'], reveal: ['Show story trophies', 'Mostrar troféus da história', 'Mostrar trofeos de la historia'], conceal: ['Hide story trophies', 'Ocultar troféus da história', 'Ocultar trofeos de la historia'],
  platinum: ['Platinum', 'Platina', 'Platino'], gold: ['Gold', 'Ouro', 'Oro'], silver: ['Silver', 'Prata', 'Plata'], bronze: ['Bronze', 'Bronze', 'Bronce'],
  back: ['All pages', 'Todas as páginas', 'Todas las páginas'], sources: ['Sources', 'Fontes', 'Fuentes'], checked: ['Checked on', 'Conferido em', 'Comprobado el'], onMap: ['On the map', 'No mapa', 'En el mapa'],
  language: ['Language', 'Idioma', 'Idioma'], screen: ['Keep the screen on', 'Manter a tela ligada', 'Mantener la pantalla encendida'], screenNote: ['For a phone beside the console. Uses more battery.', 'Para o celular ao lado do videogame. Gasta mais bateria.', 'Para el móvil junto a la consola. Gasta más batería.'], screenNo: ['This browser cannot keep the screen on.', 'Este navegador não consegue manter a tela ligada.', 'Este navegador no puede mantener la pantalla encendida.'],
  progress: ['Your progress', 'Seu progresso', 'Tu progreso'], progressNote: ['Saved only on this device. Clearing the browser data deletes it, so keep a copy.', 'Fica salvo só neste aparelho. Limpar os dados do navegador apaga tudo, então guarde uma cópia.', 'Se guarda solo en este dispositivo. Borrar los datos del navegador lo elimina, así que guarda una copia.'],
  export: ['Save a copy', 'Salvar uma cópia', 'Guardar una copia'], import: ['Load a copy', 'Carregar uma cópia', 'Cargar una copia'], imported: ['Progress added', 'Progresso adicionado', 'Progreso añadido'], importBad: ['This file is not a progress copy. Nothing changed.', 'Este arquivo não é uma cópia do progresso. Nada mudou.', 'Este archivo no es una copia del progreso. Nada ha cambiado.'], saveFail: ['The browser could not save. Save a copy now.', 'O navegador não conseguiu salvar. Salve uma cópia agora.', 'El navegador no pudo guardar. Guarda una copia ahora.'],
  about: ['About', 'Sobre', 'Acerca de'], aboutText: ['Unofficial fan project, free and without ads. Not affiliated with or endorsed by Rockstar Games or Take-Two Interactive. Grand Theft Auto and the names in the game belong to their owners. The photos are official GTA VI screenshots © Rockstar Games, used without profit under its policy for fans.', 'Projeto de fã não oficial, gratuito e sem anúncios. Sem vínculo com a Rockstar Games ou a Take-Two Interactive, nem aprovação delas. Grand Theft Auto e os nomes do jogo pertencem aos seus donos. As fotos são capturas oficiais de GTA VI © Rockstar Games, usadas sem fins lucrativos segundo a política deles para fãs.', 'Proyecto de fans no oficial, gratuito y sin anuncios. Sin vínculo con Rockstar Games ni Take-Two Interactive, ni aprobación de ellas. Grand Theft Auto y los nombres del juego pertenecen a sus dueños. Las fotos son capturas oficiales de GTA VI © Rockstar Games, usadas sin ánimo de lucro según su política para fans.'],
  mapData: ['Map data', 'Dados do mapa', 'Datos del mapa'], imp_imported: ['Imported, adapted', 'Importado e adaptado', 'Importado y adaptado'], imp_comparison: ['Comparison only', 'Só comparação', 'Solo comparación'], imp_facts: ['Facts', 'Fatos', 'Datos'],
  loadFail: ['The map data did not load. Check the connection and try again.', 'Os dados do mapa não carregaram. Verifique a conexão e tente de novo.', 'Los datos del mapa no cargaron. Revisa la conexión e inténtalo de nuevo.'], retry: ['Try again', 'Tentar de novo', 'Reintentar'],
  places: ['Places', 'Lugares', 'Lugares'], categories: ['Categories', 'Categorias', 'Categorías'],
} satisfies Record<string, [string, string, string]>;

export type Key = keyof typeof T;
let current: Lang = 'en';
export const lang = () => current;
export function setLang(l: Lang) { current = l; document.documentElement.lang = l; }
export const t = (k: Key) => T[k][current === 'en' ? 0 : current === 'pt-BR' ? 1 : 2];
export const tx = (x: Text) => x[current] ?? x.en;
export const num = (n: number) => n.toLocaleString(current);
export function detectLang(): Lang {
  for (const l of navigator.languages ?? [navigator.language]) {
    const p = l.toLowerCase();
    if (p.startsWith('pt')) return 'pt-BR';
    if (p.startsWith('es')) return 'es';
    if (p.startsWith('en')) return 'en';
  }
  return 'en';
}
