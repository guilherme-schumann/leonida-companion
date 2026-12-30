import { icons } from './data';
export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const icon = (n: string) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${icons[n] ?? ''}</svg>`;
export const fold = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f’']/g, '').toLowerCase();
let timer = 0;
export function toast(text: string, action?: { label: string; run: () => void }) {
  const el = document.getElementById('toast')!;
  el.innerHTML = `<span>${esc(text)}</span>${action ? `<button>${esc(action.label)}</button>` : ''}`;
  el.classList.add('on');
  el.querySelector('button')?.addEventListener('click', () => { el.classList.remove('on'); action!.run(); });
  clearTimeout(timer);
  timer = window.setTimeout(() => el.classList.remove('on'), action ? 6000 : 2600);
}
