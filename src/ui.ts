import { icons } from './data';
export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const icon = (n: string) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${icons[n] ?? ''}</svg>`;
export const fold = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f’']/g, '').toLowerCase();
const BASE = location.href.split('#')[0];
export const official = (n: string) => new URL(`./official/${n}.webp`, BASE).href;
const drawn = (n: string) => new URL(`./art/${n}.svg`, BASE).href;
/** Official GTA VI screenshots. Our own drawing sits behind each one, for when there is no internet. */
export const heroArt = (photo: string, art: string) => `style="--art:url(${official(photo)});--alt:url(${drawn(art)})"`;
export const coverArt = (photo: string, art: string) => `<img src="${official(photo)}" alt="" style="background:url(${drawn(art)}) center / cover">`;
/** The checkbox of every list: a small box, and a neon brush stroke that is drawn when it gets ticked. */
let fresh = '', since = 0;
document.addEventListener('click', (e) => { const b = (e.target as Element).closest?.('.tick'); if (b) { fresh = b.getAttribute('aria-label') ?? ''; since = Date.now(); } }, true);
export const tick = (data: string, on: boolean, label: string) => `<button class="tick${on && Date.now() - since < 500 && fresh === label ? ' draw' : ''}" ${data} aria-pressed="${on}" aria-label="${esc(label)}"><svg viewBox="0 0 32 32" aria-hidden="true"><rect x="4" y="6" width="22" height="22" rx="6"/><path pathLength="1" d="M8.5 16.5c2 1.700 3.800 3.900 5.300 6.500C17.300 15.500 22.500 8.700 30 3.500"/></svg></button>`;
let timer = 0;
export function toast(text: string, action?: { label: string; run: () => void }) {
  const el = document.getElementById('toast')!;
  el.innerHTML = `<span>${esc(text)}</span>${action ? `<button>${esc(action.label)}</button>` : ''}`;
  el.classList.add('on');
  el.querySelector('button')?.addEventListener('click', () => { el.classList.remove('on'); action!.run(); });
  clearTimeout(timer);
  timer = window.setTimeout(() => el.classList.remove('on'), action ? 6000 : 2600);
}
