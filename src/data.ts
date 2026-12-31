import type { Text } from './i18n';
import categoriesJson from '../data/categories.json';
import trophiesJson from '../data/trophies.json';
import completionJson from '../data/completion.json';
import stylesJson from '../data/styles.json';
import tattoosJson from '../data/tattoos.json';
import eggsJson from '../data/eggs.json';
import photosJson from '../data/photos.json';
import sourcesJson from '../data/sources.json';
import wikiJson from '../content/wiki/index.json';
import placesUrl from '../data/places/openmap.json?url';
import communityUrl from '../data/places/community.json?url';
import baseUrl from '../data/basemap.json?url';
import iconsJson from './icons.json';
import type { Basemap } from './basemap';

export interface Category { id: string; group: string; color: string; icon: string; name: Text; also?: Text; total?: number }
export interface Place { id: string; c: string; n: string; x: number; y: number; a?: string; e?: string; v?: number; k: 1 | 2 | 3 }
export interface Trophy { id: string; name: string; tier: 'platinum' | 'gold' | 'silver' | 'bronze'; story?: boolean; how: Text; categories: string[] }
export interface Goal { id: string; section: string; required: number; total?: number; unit?: string; name: Text; categories: string[]; auto?: boolean }
export interface Source { id: string; title: string; url: string; license: string; accessed: string; use: 'imported' | 'comparison' | 'facts' }
export interface WikiPage { slug: string; categories: string[]; sources: string[]; checked: string; title: Text; summary: Text }

/** One look sold at the salons. `s` are salon pins, `m` the pin of its magazine, `at` its page in the guide with the photo, `by` the other guides that list it, `f` the guide with a capture of the game, `q` the text to find there when it is not the name. */
export interface Style { id: string; k: string; w: 'jason' | 'lucia' | 'both'; n: string; at?: string; z?: string; by: string[]; s: string[]; price?: number; long?: number; short?: number; u?: 'magazine' | 'ultimate' | 'pack' | 'locked' | 'reward'; h?: Text; top?: number; c?: string[]; m?: string; f?: 'h' | 'g'; q?: string }

/** An easter egg tutorial. `p` are pins of the map, `spoil` stays closed until asked. */
export interface Egg { id: string; icon: string; n: Text; when: Text; gift: Text; film: { id: string; by: string }; src: string[]; steps: { t: Text; p?: string[] }[]; doubt?: Text; spoil?: Text }

export const eggs = eggsJson as unknown as Egg[];
/** Photos of the looks that live in public/looks, by look. Only our own, permitted or openly licensed ones. */
export const photos = photosJson as Record<string, { by: string; license: string; proof?: string }>;
/** A shop that sells clothes: its pins, and a tour of it in the game for each character. */
export interface Shop { n: string; pins: string[]; near?: [string, number]; film?: { jason?: Tour; lucia?: Tour } }
/** Video, second and author. */
export type Tour = [string, number?, string?];
export const shops = new Map<string, Shop>();
let clothes: Promise<void> | undefined;
/** The clothes are a long list, so they load with the Style page only. */
export const loadClothes = () => (clothes ??= import('../data/clothes.json').then(({ default: d }) => {
  (d.shops as Shop[]).forEach((s, i) => shops.set(`shop-${i}`, s));
  styles.push(...(d.items as unknown as (Omit<Style, 's' | 'price' | 'k' | 'by'> & { p: number; s: number[] })[]).map(({ p, s, ...x }) => ({ ...x, k: 'clothes', by: [], price: p, s: s.map((i) => `shop-${i}`) })));
}, () => { clothes = undefined; }));
export const styles = [...stylesJson, ...tattoosJson] as unknown as Style[];
export const categories = categoriesJson as unknown as Category[];
export const trophies = trophiesJson as unknown as Trophy[];
export const goals = completionJson as unknown as Goal[];
export const sources = sourcesJson as unknown as Source[];
export const wiki = wikiJson as unknown as WikiPage[];
export const icons = iconsJson as Record<string, string>;
export const GROUPS = ['style', 'collect', 'activity', 'crime', 'vehicle', 'world'] as const;
export const category = new Map(categories.map((c) => [c.id, c]));
/** Categories that at least one 100% goal points to. */
export const hundred = [...new Set(goals.flatMap((g) => g.categories))].filter((c) => c !== 'sidequest' && c !== 'hunting' && c !== 'gunstore');

const pages = import.meta.glob('../content/wiki/*.md', { eager: true, import: 'default' }) as Record<string, string>;
export const wikiHtml = (slug: string, lang: string) => pages[`../content/wiki/${slug}.${lang}.md`] ?? pages[`../content/wiki/${slug}.en.md`];

export let places: Place[] = [];
export let basemap: Basemap;
export const place = new Map<string, Place>();
export const byCategory = new Map<string, Place[]>();

export async function load() {
  const [a, b, l] = await Promise.all([placesUrl, communityUrl, baseUrl].map(async (u) => {
    const r = await fetch(u);
    if (!r.ok) throw new Error(`${r.status} ${u}`);
    return r.json();
  }));
  basemap = l;
  place.clear(); byCategory.clear();
  // A community entry with the same id replaces the imported one.
  for (const p of [...a.places, ...b.places] as Place[]) place.set(p.id, p);
  places = [...place.values()];
  for (const p of places) (byCategory.get(p.c) ?? byCategory.set(p.c, []).get(p.c)!).push(p);
}
