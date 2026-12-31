// Turns a folder of captures into the photos of the looks: npm run photos -- <folder> --by "Name" [--license "own capture"] [--proof https://...]
// Name each file after the look ("Mutton Chops.png") or its id ("beard-jason-mutton-chops.png"). A name shared by both characters needs the id.
// Only use captures you took, or images whose author allows it: see data/photos.json.
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright-core';

const { values: o, positionals: [folder] } = parseArgs({ allowPositionals: true, options: { by: { type: 'string' }, license: { type: 'string', default: 'own capture' }, proof: { type: 'string' } } });
if (!folder || !o.by) { console.error('Use: npm run photos -- <folder> --by "Name of the author"'); process.exit(1); }
const root = path.resolve(import.meta.dirname, '..'), list = path.join(root, 'data/photos.json'), out = path.join(root, 'public/looks');
const fold = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '');
const looks = JSON.parse(await readFile(path.join(root, 'data/styles.json'), 'utf8')), photos = JSON.parse(await readFile(list, 'utf8'));
const files = (await readdir(folder)).filter((f) => /\.(png|jpe?g|webp)$/i.test(f)), skipped = [];
let browser;
for (const channel of ['chrome', 'msedge']) try { browser = await chromium.launch({ channel }); break; } catch { /* try the next one */ }
if (!browser) throw new Error('Install Chrome or Edge to convert the images');
const page = await browser.newPage();
await mkdir(out, { recursive: true });
let n = 0;
for (const f of files) {
  const name = path.parse(f).name, found = looks.filter((l) => l.id === name), hit = found.length ? found : looks.filter((l) => fold(l.n) === fold(name));
  if (hit.length !== 1) { skipped.push(`${f}: ${hit.length ? `matches ${hit.map((l) => l.id).join(', ')}` : 'no look with this name'}`); continue; }
  const data = (await readFile(path.join(folder, f))).toString('base64'), type = /png$/i.test(f) ? 'png' : /webp$/i.test(f) ? 'webp' : 'jpeg';
  // The middle of a 16:9 capture is where the character stands.
  const webp = await page.evaluate(async (src) => {
    const i = new Image(); i.src = src; await i.decode();
    const h = Math.min(i.height, i.width / 0.8), w = h * 0.8, c = document.createElement('canvas'), k = Math.min(1, 900 / h);
    c.width = Math.round(w * k); c.height = Math.round(h * k);
    c.getContext('2d').drawImage(i, (i.width - w) / 2, (i.height - h) / 2, w, h, 0, 0, c.width, c.height);
    return c.toDataURL('image/webp', 0.8).split(',')[1];
  }, `data:image/${type};base64,${data}`);
  await writeFile(path.join(out, `${hit[0].id}.webp`), Buffer.from(webp, 'base64'));
  photos[hit[0].id] = { by: o.by, license: o.license, ...(o.proof ? { proof: o.proof } : {}) }; n++;
}
await browser.close();
await writeFile(list, JSON.stringify(Object.fromEntries(Object.entries(photos).sort(([a], [b]) => a.localeCompare(b))), null, 1) + '\n');
console.log(`${n} photos added. Now run npm run validate.${skipped.length ? `\nNot added:\n${skipped.join('\n')}` : ''}`);
