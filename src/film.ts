import { lang, tx, type Text } from './i18n';
import { esc, icon, toast } from './ui';

// Videos of the game, in YouTube's own player. It loads only after a tap, and the player never leaves the app.
const w = (en: string, pt: string, es: string): Text => ({ en, 'pt-BR': pt, es });
export const F = {
  watch: w('Watch in the game', 'Ver no jogo', 'Ver en el juego'), stop: w('Close video', 'Fechar vídeo', 'Cerrar vídeo'),
  lost: w('The video needs internet.', 'O vídeo precisa de internet.', 'El vídeo necesita internet.'), by: w('Video by', 'Vídeo de', 'Vídeo de'), prev: w('Previous', 'Anterior', 'Anterior'), next: w('Next', 'Próximo', 'Siguiente'), scene: w('This is it', 'É este', 'Es este'),
};
let now = 0;
/** Seconds that repeat to keep one picture on the screen, how fast, in which video, and whether the player already went there. */
let loop: [number, number] | undefined, rate = 1, film = '', sent = 0;
const HOST = 'https://www.youtube-nocookie.com';
const seek = (f: HTMLIFrameElement) => { if (!loop || Date.now() - sent < 900) return; sent = Date.now(); for (const [func, args] of [['seekTo', [loop[0], true]], ['setPlaybackRate', [rate]], ['playVideo', []]]) f.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args }), HOST); };
/** The player reports its time, so a scene can be kept. */
addEventListener('message', (e) => {
  const f = document.querySelector<HTMLIFrameElement>('#film iframe');
  if (!f || e.source !== f.contentWindow || typeof e.data !== 'string') return;
  try { const t = JSON.parse(e.data)?.info?.currentTime; if (typeof t === 'number') { now = t; if (loop && (t < loop[0] - .3 || t >= loop[1])) seek(f); } } catch { /* not from the player */ }
});
export function closeFilm() { loop = undefined; document.getElementById('film')?.remove(); document.body.classList.remove('watching'); }
/** `keep` adds the button that saves the current second. */
export function openFilm(v: { id: string; by: string; start: number; title: string; note?: string; keep?: (second: number) => void; loop?: [number, number]; rate?: number; step?: (by: number) => void }) {
  if (!navigator.onLine) { toast(tx(F.lost)); return false; }
  closeFilm(); loop = v.loop; rate = v.rate ?? .25; film = v.id; sent = 0;
  const f = document.createElement('section'), n = esc(v.title);
  now = v.start; f.id = 'film'; f.setAttribute('aria-label', `${tx(F.watch)}: ${v.title}`);
  f.innerHTML = `<div><span class="grow"><b>${n}</b><small>${v.note ? `${esc(v.note)} · ` : ''}${tx(F.by)} ${esc(v.by)}</small></span>${v.keep ? `<button data-scene>${icon('check')}${tx(F.scene)}</button>` : ''}${v.step ? `<button data-step="-1" aria-label="${tx(F.prev)}">${icon('arrow-left')}</button><button data-step="1" aria-label="${tx(F.next)}">${icon('chevron-right')}</button>` : ''}<button data-stop aria-label="${tx(F.stop)}">${icon('x')}</button></div>
  <iframe title="${n}" src="https://www.youtube-nocookie.com/embed/${v.id}?start=${v.start}&autoplay=1${v.loop ? '&mute=1&controls=0' : ''}&playsinline=1&rel=0&enablejsapi=1&origin=${encodeURIComponent(location.origin)}&hl=${lang()}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
  const frame = f.querySelector('iframe')!;
  frame.onload = () => frame.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), HOST);
  f.querySelector<HTMLElement>('[data-stop]')!.onclick = closeFilm;
  if (v.step) f.querySelectorAll<HTMLElement>('[data-step]').forEach((b) => { b.onclick = () => v.step!(Number(b.dataset.step)); });
  if (v.keep) f.querySelector<HTMLElement>('[data-scene]')!.onclick = () => v.keep!(Math.max(0, Math.floor(now)));
  document.body.append(f); document.body.classList.add('watching');
  return true;
}
/** Moves the open player to another picture of the same video, with no reload. */
export function showLoop(id: string, title: string, note: string, to: [number, number]) {
  const f = document.getElementById('film'), frame = f?.querySelector('iframe');
  if (!f || !frame || !loop || film !== id) return false;
  loop = to; sent = 0; seek(frame); frame.title = title; f.querySelector('b')!.textContent = title; f.querySelector('small')!.textContent = note;
  return true;
}
