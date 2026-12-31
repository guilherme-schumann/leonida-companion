// Takes the pictures used by the README and the site. npm run build && npm run shots (needs Chrome or Edge)
import { chromium } from 'playwright-core';
import { preview } from 'vite';
import { readFile, writeFile } from 'node:fs/promises';
const root = new URL('../', import.meta.url), URL_ = 'http://localhost:4395/';
const server = await preview({ preview: { port: 4395, strictPort: true }, logLevel: 'error' });
let browser; for (const channel of ['chrome', 'msedge']) try { browser ??= await chromium.launch({ channel }); } catch {}
const trophies = JSON.parse(await readFile(new URL('data/trophies.json', root), 'utf8')).filter((t) => !t.story && t.tier !== 'platinum').slice(0, 7);
const places = JSON.parse(await readFile(new URL('data/places/openmap.json', root), 'utf8')).places;
const some = (c, n) => places.filter((p) => p.c === c).slice(0, n);
const looks = JSON.parse(await readFile(new URL('data/styles.json', root), 'utf8')).filter((l) => l.w === 'lucia').filter((_, i) => i % 6 === 1).map((l) => ({ id: `look:${l.id}` }));
// An example run in progress, so the pictures show what the app looks like in use.
const done = Object.fromEntries([...trophies, ...some('bank', 9), ...some('stuntjump', 31), ...some('salon', 5), ...some('flamingo', 40), ...looks].map((x) => [x.id, 1]));
async function open(options) {
  const ctx = await browser.newContext({ locale: 'en-US', serviceWorkers: 'block', reducedMotion: 'reduce', ...options }), page = await ctx.newPage();
  await page.addInitScript((d) => localStorage.setItem('leonida.progress', JSON.stringify({ v: 1, done: d, counts: { story: 1 } })), done);
  await page.goto(URL_); await page.waitForSelector('.leaflet-tile-loaded'); return page;
}
// Sharp tiles only: wait until the map has nothing left to draw.
async function shot(page, hash, files, clip) {
  await page.evaluate((h) => { location.hash = h; }, hash); await page.waitForTimeout(700);
  await page.waitForFunction(() => !document.querySelector('.leaflet-tile:not(.leaflet-tile-loaded)')); await page.waitForTimeout(500);
  const png = (await page.screenshot({ clip })).toString('base64');
  for (const [file, width, type = 'webp'] of files) {
    const data = await page.evaluate(async ([png, width, type]) => { const i = new Image(); i.src = 'data:image/png;base64,' + png; await i.decode(); const c = document.createElement('canvas'); c.width = width; c.height = Math.round((i.height * width) / i.width); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, c.width, c.height); return c.toDataURL(`image/${type}`, 0.86).split(',')[1]; }, [png, width, type]);
    await writeFile(new URL(file, root), Buffer.from(data, 'base64'));
  }
}
const phone = await open({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await shot(phone, '#/map', [['docs/images/phone-map.webp', 520], ['site/images/map.webp', 585]]);
await shot(phone, '#/goals', [['docs/images/phone-goals.webp', 520]]);
await shot(phone, '#/trophies', [['site/images/trophies.webp', 585]]);
await shot(phone, '#/style', [['docs/images/phone-style.webp', 520], ['site/images/style.webp', 585]]);
await shot(phone, '#/wiki/banks', [['docs/images/phone-wiki.webp', 520], ['site/images/wiki.webp', 585]]);
const desk = await open({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
await shot(desk, '#/map', [['site/images/state.webp', 1040]], { x: 400, y: 60, width: 1040, height: 800 });
await shot(desk, '#/map', [['site/images/share.jpg', 1200, 'jpeg']], { x: 0, y: 72, width: 1440, height: 756 });
await shot(desk, '#/map?p=haircut-002', [['docs/images/desktop-card.webp', 1440], ['site/images/after.webp', 1440]]);
await browser.close(); await server.close(); console.log('pictures done');
