import { t, lang, tx, type Text } from './i18n';
import { esc, icon, toast } from './ui';

// The player's own captures of hair, beards, make-up and clothes. They stay in IndexedDB on this device.
type Who = 'jason' | 'lucia';
interface Look { id: string; who: Who; kind: string; name: string; at: number; image: Blob }
const w = (en: string, pt: string, es: string): Text => ({ en, 'pt-BR': pt, es });
const KINDS: Record<Who, [string, string, Text][]> = {
  jason: [['hair', 'scissors', w('Hair', 'Cabelo', 'Pelo')], ['beard', 'user-round', w('Beard', 'Barba', 'Barba')], ['clothes', 'shirt', w('Clothes', 'Roupas', 'Ropa')], ['tattoo', 'pen-tool', w('Tattoos', 'Tatuagens', 'Tatuajes')]],
  lucia: [['hair', 'scissors', w('Hair', 'Cabelo', 'Pelo')], ['makeup', 'sparkles', w('Make-up', 'Maquiagem', 'Maquillaje')], ['nails', 'hand', w('Nails', 'Unhas', 'Uñas')], ['clothes', 'shirt', w('Clothes', 'Roupas', 'Ropa')], ['tattoo', 'pen-tool', w('Tattoos', 'Tatuagens', 'Tatuajes')]],
};
const S = {
  title: w('Lookbook', 'Estilo', 'Estilo'),
  lead: w('Your captures of every look, side by side. Saved only on this device.', 'Suas capturas de cada visual, lado a lado. Ficam salvas só neste aparelho.', 'Tus capturas de cada look, lado a lado. Se guardan solo en este dispositivo.'),
  add: w('Add captures', 'Adicionar capturas', 'Añadir capturas'),
  empty: w('No captures yet. Take one on the console, send it to this device and add it here.', 'Nenhuma captura ainda. Tire uma no console, envie para este aparelho e adicione aqui.', 'Aún no hay capturas. Haz una en la consola, envíala a este dispositivo y añádela aquí.'),
  name: w('Name of the look', 'Nome do visual', 'Nombre del look'), unnamed: w('Unnamed look', 'Visual sem nome', 'Look sin nombre'),
  remove: w('Delete capture', 'Apagar captura', 'Borrar captura'), removed: w('Capture deleted', 'Captura apagada', 'Captura borrada'), undo: w('Undo', 'Desfazer', 'Deshacer'),
  bad: w('This file could not be opened as an image.', 'Não foi possível abrir este arquivo como imagem.', 'No se pudo abrir este archivo como imagen.'),
  full: w('The browser could not save the capture.', 'O navegador não conseguiu salvar a captura.', 'El navegador no pudo guardar la captura.'),
  shops: w('Barbers and salons on the map', 'Barbearias e salões no mapa', 'Barberías y salones en el mapa'),
};
let who: Who = 'lucia', kind = 'hair', urls: string[] = [], root: HTMLElement | null = null;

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

export const lookbookView = () => `<div id="lookbook"></div>`;
export async function mountLookbook() {
  root = document.getElementById('lookbook');
  if (!root) return;
  const here = root, all = await run('readonly', (s) => s.getAll() as IDBRequest<Look[]>).catch(() => [] as Look[]);
  if (here !== document.getElementById('lookbook')) return;
  urls.forEach(URL.revokeObjectURL); urls = [];
  const mine = all.filter((l) => l.who === who && l.kind === kind).sort((a, b) => b.at - a.at);
  const n = (k: string) => all.filter((l) => l.who === who && l.kind === k).length || '';
  here.innerHTML = `<div class="cover"><img src="./art/style.svg" alt=""><h1>${tx(S.title)}</h1></div><p class="note">${tx(S.lead)}</p><p class="note">${t('styleNote')}</p>
  <div class="tabs">${(['lucia', 'jason'] as Who[]).map((x) => `<button data-who="${x}" ${x === who ? 'aria-current="true"' : ''}>${x === 'lucia' ? 'Lucia' : 'Jason'}</button>`).join('')}</div>
  <div class="chips kinds">${KINDS[who].map(([k, i, t]) => `<button data-kind="${k}" aria-pressed="${k === kind}">${icon(i)}${tx(t)} <small>${n(k)}</small></button>`).join('')}</div>
  <label class="button add">${icon('image-plus')}${tx(S.add)}<input type="file" accept="image/*" multiple></label>
  ${mine.length ? `<ul class="looks">${mine.map((l) => { const u = URL.createObjectURL(l.image); urls.push(u); return `<li data-look="${l.id}"><a href="${u}" target="_blank" rel="noopener"><img src="${u}" alt="${esc(l.name || tx(S.unnamed))}"></a><input value="${esc(l.name)}" maxlength="60" placeholder="${tx(S.name)}" aria-label="${tx(S.name)}"><button data-drop aria-label="${tx(S.remove)}">${icon('trash-2')}</button></li>`; }).join('')}</ul>` : `<div class="blank">${icon('camera')}<p>${tx(S.empty)}</p></div>`}
  <a class="text" href="#/map?c=salon">${icon('map-pin')}${tx(S.shops)}</a>`;
  here.lang = lang();
}
document.addEventListener('click', async (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('#lookbook button');
  if (!b) return;
  if (b.dataset.who) { who = b.dataset.who as Who; if (!KINDS[who].some(([k]) => k === kind)) kind = 'hair'; }
  else if (b.dataset.kind) kind = b.dataset.kind;
  else if ('drop' in b.dataset) {
    const id = b.closest<HTMLElement>('[data-look]')!.dataset.look!, old = await run('readonly', (s) => s.get(id) as IDBRequest<Look>);
    await run('readwrite', (s) => s.delete(id));
    toast(tx(S.removed), { label: tx(S.undo), run: () => run('readwrite', (s) => s.put(old)).then(mountLookbook) });
  }
  mountLookbook();
});
document.addEventListener('change', async (e) => {
  const i = e.target as HTMLInputElement;
  if (!i.closest('#lookbook')) return;
  if (i.type !== 'file') {
    const id = i.closest<HTMLElement>('[data-look]')!.dataset.look!, l = await run('readonly', (s) => s.get(id) as IDBRequest<Look>);
    if (l) await run('readwrite', (s) => s.put({ ...l, name: i.value.trim() })).catch(() => toast(tx(S.full)));
    return;
  }
  const to = { who, kind };
  for (const file of [...(i.files ?? [])]) {
    let image: Blob;
    try { image = await shrink(file); } catch { toast(tx(S.bad)); continue; }
    try { await run('readwrite', (s) => s.put({ id: crypto.randomUUID?.() ?? `${Date.now()}-${Math.random()}`, ...to, name: '', at: Date.now(), image })); } catch { toast(tx(S.full)); }
  }
  mountLookbook();
});
