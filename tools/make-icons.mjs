// Copies the Lucide icons we use (ISC licence) into one small file.
import { readFile, writeFile } from 'node:fs/promises';
const UI = ['map', 'list-checks', 'book-open-text', 'ellipsis', 'search', 'layers', 'eye', 'eye-off', 'x', 'check', 'navigation', 'link', 'sun', 'plus', 'minus', 'download', 'upload', 'trophy', 'undo-2', 'lock', 'arrow-left', 'chevron-right', 'map-pin', 'camera', 'image-plus', 'trash-2', 'hand', 'user-round', 'palette', 'play', 'clock', 'gift'];
const cats = JSON.parse(await readFile(new URL('../data/categories.json', import.meta.url), 'utf8'));
const eggs = JSON.parse(await readFile(new URL('../data/eggs.json', import.meta.url), 'utf8'));
const out = {};
for (const n of new Set([...cats.map((c) => c.icon), ...eggs.map((e) => e.icon), ...UI])) {
  const svg = await readFile(new URL(`../node_modules/lucide-static/icons/${n}.svg`, import.meta.url), 'utf8');
  out[n] = svg.replace(/<!--[\s\S]*?-->/g, '').replace(/^[\s\S]*?<svg[\s\S]*?>/, '').replace(/<\/svg>[\s\S]*$/, '').replace(/\s+/g, ' ').trim();
}
await writeFile(new URL('../src/icons.json', import.meta.url), JSON.stringify(out, null, 1) + '\n');
console.log(Object.keys(out).length, 'icons');
