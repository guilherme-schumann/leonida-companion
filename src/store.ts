import { byCategory, goals, type Category, type Goal } from './data';
import { detectLang, type Lang } from './i18n';

const KEY = 'leonida.progress', PREFS = 'leonida.prefs';
interface Progress { v: 1; done: Record<string, number>; counts: Record<string, number> }
interface Prefs { /** Second of the film where the player found each look. */ scenes?: Record<string, number>; lang: Lang; cats: string[] | null; hideDone: boolean; awake: boolean; spoilers: boolean; /** The chapter of the story the player is in. */ chapter?: number }

const bus = new EventTarget();
export const onChange = (f: () => void) => bus.addEventListener('change', f);
export const onSaveError = (f: () => void) => bus.addEventListener('saveerror', f);
const read = (k: string) => { try { return JSON.parse(localStorage.getItem(k) ?? 'null'); } catch { return null; } };
const write = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { bus.dispatchEvent(new Event('saveerror')); } };

const isRecord = (x: unknown): x is Record<string, number> => !!x && typeof x === 'object' && !Array.isArray(x) && Object.values(x).every((n) => typeof n === 'number' && Number.isFinite(n) && n >= 0);
export function parseProgress(x: any): Progress | null {
  return x && x.v === 1 && isRecord(x.done) && isRecord(x.counts) ? { v: 1, done: x.done, counts: x.counts } : null;
}
let data: Progress = parseProgress(read(KEY)) ?? { v: 1, done: {}, counts: {} };
export const prefs: Prefs = { lang: detectLang(), cats: null, hideDone: false, awake: false, spoilers: false, ...read(PREFS) };
export const savePrefs = () => write(PREFS, prefs);
const commit = () => { write(KEY, data); bus.dispatchEvent(new Event('change')); };

// Another tab changed the progress: use it, or this tab would overwrite it.
addEventListener('storage', (e) => { if (e.key === KEY) { data = parseProgress(read(KEY)) ?? { v: 1, done: {}, counts: {} }; bus.dispatchEvent(new Event('change')); } });

export const isDone = (id: string) => id in data.done;
export function setDone(id: string, on: boolean) { if (on) data.done[id] = Date.now(); else delete data.done[id]; commit(); }
/** Several marks at once, saved once. */
export function setMany(ids: string[], on: boolean) { for (const id of ids) if (on) data.done[id] = Date.now(); else delete data.done[id]; commit(); }
export function setCount(id: string, n: number) { if (n > 0) data.counts[id] = Math.min(Math.floor(n), 99999999); else delete data.counts[id]; commit(); }
export const doneIn = (cat: string) => (byCategory.get(cat) ?? []).reduce((a, p) => a + (isDone(p.id) ? 1 : 0), 0);
/** What to show for a category: the game's own total when we know it, not the number of pins. */
export function tally(c: Category) {
  const pins = byCategory.get(c.id)?.length ?? 0, total = c.total ?? pins;
  return { done: Math.min(doneIn(c.id), total), total, extra: Math.max(0, pins - total), missing: Math.max(0, total - pins) };
}
/** Animals ticked in the wiki. A higher number typed by hand still counts. */
export const tickedAnimals = () => Object.keys(data.done).filter((k) => k.startsWith('wild-')).length;
export const countOf = (g: Goal): number => g.id === 'animals' ? Math.max(data.counts.animals ?? 0, tickedAnimals()) : g.auto ? g.categories.reduce((a, c) => a + doneIn(c), 0) : data.counts[g.id] ?? 0;
export const goalsMet = () => goals.filter((g) => countOf(g) >= g.required).length;
export const exportJson = () => JSON.stringify({ app: 'leonida-companion', exported: new Date().toISOString(), ...data }, null, 1);
export const snapshot = () => ({ done: Object.keys(data.done), counts: Object.entries(data.counts) });
/** Adds to what is here. Never removes a mark. */
export function importJson(text: string): boolean {
  let p: Progress | null = null;
  try { p = parseProgress(JSON.parse(text)); } catch { /* reported by the caller */ }
  if (!p) return false;
  data.done = { ...p.done, ...data.done };
  for (const [k, n] of Object.entries(p.counts)) data.counts[k] = Math.max(n, data.counts[k] ?? 0);
  commit();
  return true;
}
