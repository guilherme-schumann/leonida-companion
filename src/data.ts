import type { Text } from './i18n';
import categoriesJson from '../data/categories.json';
import trophiesJson from '../data/trophies.json';
import completionJson from '../data/completion.json';
import sourcesJson from '../data/sources.json';
import wikiJson from '../content/wiki/index.json';
import placesUrl from '../data/places/openmap.json?url';
import communityUrl from '../data/places/community.json?url';
import landUrl from '../data/land.json?url';
import iconsJson from './icons.json';

export interface Category { id: string; group: string; color: string; icon: string; name: Text; also?: Text; total?: number }
export interface Place { id: string; c: string; n: string; x: number; y: number; a?: string; e?: string; v?: number; k: 1 | 2 | 3 }
export interface Trophy { id: string; name: string; tier: 'platinum' | 'gold' | 'silver' | 'bronze'; story?: boolean; how: Text; categories: string[] }
export interface Goal { id: string; section: string; required: number; total?: number; unit?: string; name: Text; categories: string[]; auto?: boolean }
export interface Source { id: string; title: string; url: string; license: string; accessed: string; use: 'imported' | 'comparison' | 'facts' }
export interface WikiPage { slug: string; categories: string[]; sources: string[]; checked: string; title: Text; summary: Text }

export const categories = categoriesJson as unknown as Category[];
export const trophies = trophiesJson as unknown as Trophy[];
export const goals = completionJson as unknown as Goal[];
export const sources = sourcesJson as unknown as Source[];
export const wiki = wikiJson as unknown as WikiPage[];
export const icons = iconsJson as Record<string, string>;
export const GROUPS = ['collect', 'activity', 'crime', 'style', 'vehicle', 'world'] as const;
export const category = new Map(categories.map((c) => [c.id, c]));
/** Categories that at least one 100% goal points to. */
export const hundred = [...new Set(goals.flatMap((g) => g.categories))].filter((c) => c !== 'sidequest' && c !== 'hunting' && c !== 'gunstore');

const pages = import.meta.glob('../content/wiki/*.md', { eager: true, import: 'default' }) as Record<string, string>;
export const wikiHtml = (slug: string, lang: string) => pages[`../content/wiki/${slug}.${lang}.md`] ?? pages[`../content/wiki/${slug}.en.md`];

export let places: Place[] = [];
export let land: { size: number; hexes: [number, number, number][] } = { size: 170, hexes: [] };
export const place = new Map<string, Place>();
export const byCategory = new Map<string, Place[]>();

export async function load() {
  const [a, b, l] = await Promise.all([placesUrl, communityUrl, landUrl].map(async (u) => {
    const r = await fetch(u);
    if (!r.ok) throw new Error(`${r.status} ${u}`);
    return r.json();
  }));
  land = l;
  place.clear(); byCategory.clear();
  // A community entry with the same id replaces the imported one.
  for (const p of [...a.places, ...b.places] as Place[]) place.set(p.id, p);
  places = [...place.values()];
  for (const p of places) (byCategory.get(p.c) ?? byCategory.set(p.c, []).get(p.c)!).push(p);
}
