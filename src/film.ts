import { lang, tx, type Text } from './i18n';
import { esc, icon, toast } from './ui';

// Videos of the game, in YouTube's own player. It loads only after a tap, and the player never leaves the app.
const w = (en: string, pt: string, es: string): Text => ({ en, 'pt-BR': pt, es });
export const F = {
  watch: w('Watch in the game', 'Ver no jogo', 'Ver en el juego'), stop: w('Close video', 'Fechar vídeo', 'Cerrar vídeo'),
  lost: w('The video needs internet.', 'O vídeo precisa de internet.', 'El vídeo necesita internet.'), by: w('Video by', 'Vídeo de', 'Vídeo de'), scene: w('This is it', 'É este', 'Es este'),
};
let now = 0;
/** The player reports its time, so a scene can be kept. */
addEventListener('message', (e) => {
  const f = document.querySelector<HTMLIFrameElement>('#film iframe');
  if (!f || e.source !== f.contentWindow || typeof e.data !== 'string') return;
  try { const t = JSON.parse(e.data)?.info?.currentTime; if (typeof t === 'number') now = t; } catch { /* not from the player */ }
});
export function closeFilm() { document.getElementById('film')?.remove(); document.body.classList.remove('watching'); }
/** `keep` adds the button that saves the current second. */
export function openFilm(v: { id: string; by: string; start: number; title: string; note?: string; keep?: (second: number) => void }) {
  if (!navigator.onLine) { toast(tx(F.lost)); return false; }
  closeFilm();
  const f = document.createElement('section'), n = esc(v.title);
  now = v.start; f.id = 'film'; f.setAttribute('aria-label', `${tx(F.watch)}: ${v.title}`);
  f.innerHTML = `<div><span class="grow"><b>${n}</b><small>${v.note ? `${esc(v.note)} · ` : ''}${tx(F.by)} ${esc(v.by)}</small></span>${v.keep ? `<button data-scene>${icon('check')}${tx(F.scene)}</button>` : ''}<button data-stop aria-label="${tx(F.stop)}">${icon('x')}</button></div>
  <iframe title="${n}" src="https://www.youtube-nocookie.com/embed/${v.id}?start=${v.start}&autoplay=1&playsinline=1&rel=0&enablejsapi=1&origin=${encodeURIComponent(location.origin)}&hl=${lang()}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
  const frame = f.querySelector('iframe')!;
  frame.onload = () => frame.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), 'https://www.youtube-nocookie.com');
  f.querySelector<HTMLElement>('[data-stop]')!.onclick = closeFilm;
  if (v.keep) f.querySelector<HTMLElement>('[data-scene]')!.onclick = () => v.keep!(Math.max(0, Math.floor(now)));
  document.body.append(f); document.body.classList.add('watching');
  return true;
}
