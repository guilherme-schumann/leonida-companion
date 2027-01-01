// End-to-end check of the built app. Needs Chrome or Edge installed.
// npm run build && npm run e2e
import { chromium } from 'playwright-core';
import { preview } from 'vite';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';

const server = await preview({ preview: { port: 4399, strictPort: true }, logLevel: 'error' });
const URL_ = 'http://localhost:4399/';
const SHOTS = process.env.SHOTS; // folder for screenshots, optional
if (SHOTS) await mkdir(SHOTS, { recursive: true });
async function launch() {
  for (const channel of ['chrome', 'msedge']) try { return await chromium.launch({ channel }); } catch {}
  throw new Error('Install Chrome or Edge to run this test');
}
let failed = 0;
const errors = [];
async function open(browser, options) {
  const ctx = await browser.newContext({ locale: 'en-US', serviceWorkers: 'block', ...options });
  const page = await ctx.newPage();
  page.setDefaultTimeout(5000);
  // Errors thrown by YouTube's own player script are not ours. Any other one fails, with the place it came from.
  page.on('pageerror', (e) => /https:\/\/www\.youtube(-nocookie)?\.com\//.test(e.stack ?? '') || errors.push(e.stack ?? String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(URL_); await page.waitForSelector('.leaflet-tile-loaded');
  return { ctx, page, shot: async (n) => { if (SHOTS) { await page.waitForFunction(() => !document.querySelector('.leaflet-tile:not(.leaflet-tile-loaded)')); await page.waitForTimeout(350); await page.screenshot({ path: `${SHOTS}/${n}.png`, timeout: 15000 }); } } };
}
const phone = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true };
const run = async (name, f, browser) => { try { await f((o) => open(browser, o)); console.log('ok   ', name); } catch (e) { failed++; console.log('FAIL ', name, '\n', e.message.split('\n').slice(0, 14).join('\n')); } };
const noOverflow = async (p) => assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('#panel')].every((e) => !e.offsetParent && getComputedStyle(e).position !== 'fixed' || e.scrollWidth <= e.clientWidth + 1)), 'horizontal overflow');

const test = (name, f) => (browser) => run(name, f, browser);
const jobs = [
  test('style: a capture is saved, named, kept after a reload, deleted and restored', async (open) => {
    const { ctx, page, shot } = await open(phone);
    await page.goto(URL_ + '#/style'); await page.waitForSelector('.menu'); await page.tap('[data-kind=outfit]'); await page.waitForSelector('#lookbook .add'); await noOverflow(page);
    const png = Buffer.from(await page.evaluate(() => { const c = document.createElement('canvas'); c.width = 3840; c.height = 2160; const x = c.getContext('2d'); x.fillStyle = '#ff2e93'; x.fillRect(0, 0, 3840, 2160); return c.toDataURL('image/png').split(',')[1]; }), 'base64');
    await page.setInputFiles('#lookbook input[type=file]', [{ name: 'capture.png', mimeType: 'image/png', buffer: png }]);
    await page.waitForSelector('.looks li'); await page.fill('.looks input', 'Test look'); await page.locator('.looks input').blur(); await page.waitForTimeout(200);
    await page.reload(); await page.waitForSelector('.menu'); await page.tap('[data-kind=outfit]'); await page.waitForSelector('.looks li'); assert.equal(await page.inputValue('.looks input'), 'Test look');
    assert.equal(await page.evaluate(async () => { const i = document.querySelector('.looks img'); await i.decode(); return i.naturalWidth; }), 1400);
    await page.tap('[data-who=jason]'); await page.waitForSelector('.blank'); await page.tap('[data-who=lucia]'); await page.waitForSelector('.looks li');
    await page.tap('.looks [data-drop]'); await page.waitForSelector('.blank'); await page.tap('#toast button'); await page.waitForSelector('.looks li');
    await ctx.close();
  }),
  test('looks: find by name and salon, open the photo link, mark, keep a capture', async (open) => {
    const { ctx, page, shot } = await open(phone), rows = () => page.locator('.menu > li').count();
    await page.goto(URL_ + '#/style'); await page.waitForSelector('.menu'); await noOverflow(page); await shot('phone-style');
    const list = JSON.parse(await (await import('node:fs/promises')).readFile(new URL('../data/styles.json', import.meta.url), 'utf8')), of = (k, w) => list.filter((l) => l.k === k && [w, 'both'].includes(l.w)).length;
    for (const [w, kinds] of [['jason', ['hair', 'haircolor', 'beard', 'beardcolor']], ['lucia', ['nails', 'makeup', 'haircolor', 'hair']]]) { await page.tap(`[data-who=${w}]`); for (const k of kinds) { await page.tap(`[data-kind=${k}]`); assert.equal(await rows(), of(k, w), `${w} ${k}`); assert.match(await page.textContent(`[data-kind=${k}]`), new RegExp(`0/${of(k, w)}`)); await noOverflow(page); } }
    await page.fill('#find', 'cecilia'); assert.equal(await rows(), 1); await page.fill('#find', 'zzz'); await page.tap('[data-clear]'); assert.equal(await rows(), of('hair', 'lucia'));
    await page.selectOption('#salon', 'haircut-016'); assert.ok(await rows() < of('hair', 'lucia')); await page.selectOption('#salon', '');
    await page.selectOption('#sort', 'price'); assert.match(await page.textContent('.menu > li'), /\$45/);
    await page.goto(URL_ + '#/style?look=hair-lucia-90s-beachy-waves'); await page.waitForSelector('.look-more'); await noOverflow(page); await shot('phone-style-open');
    assert.equal(await page.locator('#lookbook a[target=_blank]').count(), 0, 'nothing sends the player to another site');
    await ctx.route(/youtube/, (r) => r.fulfill({ contentType: 'text/html', body: 'video' }));
    assert.equal(await page.locator('iframe').count(), 0); await page.tap('.look-more [data-watch]'); await page.waitForSelector('#film iframe'); assert.match(await page.getAttribute('#film iframe', 'src'), /youtube-nocookie\.com\/embed\/\w+\?start=1253&/); await noOverflow(page);
    await page.tap('.on [data-try]'); assert.equal(await page.locator('#film iframe').count(), 1); await page.tap('.on [data-try]'); await page.tap('#film [data-stop]'); assert.equal(await page.locator('#film').count(), 0); assert.match(await page.textContent('.look-more .chips'), /Barnacle Beauties/);
    for (const [id, video] of [['nails-abstractsilver', 'd237Ogs3ovw'], ['makeup-lucia-silver-cut', 'Afojpp3WoTU'], ['haircolor-golden-blonde', 'Afojpp3WoTU'], ['beard-jason-yeard', 'Afojpp3WoTU']]) { await page.goto(URL_ + `#/style?look=${id}`); await page.waitForSelector(`[data-look="${id}"].on`); assert.equal(await page.locator('.look-more a[target=_blank]').count(), 0); await page.tap('.look-more [data-watch]'); assert.ok((await page.getAttribute('#film iframe', 'src')).includes(video)); }
    await page.evaluate(() => { const f = document.querySelector('#film iframe'); window.dispatchEvent(new MessageEvent('message', { data: JSON.stringify({ info: { currentTime: 2345.6 } }), source: f.contentWindow })); });
    await page.tap('#film [data-scene]'); await page.tap('#film [data-stop]'); await page.reload(); await page.waitForSelector('.on [data-watch]'); await page.tap('.on [data-watch]'); assert.match(await page.getAttribute('#film iframe', 'src'), /start=2345&/); await page.tap('#film [data-stop]');
    await page.goto(URL_ + '#/style?look=hair-lucia-90s-beachy-waves'); await page.waitForSelector('[data-look="hair-lucia-90s-beachy-waves"].on');
    const y = await page.evaluate(() => document.querySelector('#panel').scrollTop); await page.tap('.on [data-try]'); assert.equal(await page.getAttribute('.on [data-try]', 'aria-pressed'), 'true');
    assert.equal(await page.evaluate(() => document.querySelector('#panel').scrollTop), y); assert.match(await page.textContent('[data-kind=hair]'), /1\/96/);
    const png = Buffer.from(await page.evaluate(() => { const c = document.createElement('canvas'); c.width = c.height = 300; c.getContext('2d').fillRect(0, 0, 300, 300); return c.toDataURL('image/png').split(',')[1]; }), 'base64');
    await page.setInputFiles('.look-more input[type=file]', [{ name: 'c.png', mimeType: 'image/png', buffer: png }]); await page.waitForSelector('.on .pic img');
    await page.reload(); await page.waitForSelector('.on .pic img'); assert.equal(await page.getAttribute('.on [data-try]', 'aria-pressed'), 'true');
    await page.tap('[data-left]'); assert.equal(await rows(), of('hair', 'lucia') - 1);
    await page.goto(URL_ + '#/goals'); assert.equal(await page.textContent('.hero strong'), '0');
    await page.fill('#q', 'mutton chops'); await page.tap('#panel a[href*="look="]'); await page.waitForSelector('[data-look="beard-jason-mutton-chops"].on'); assert.equal(await page.getAttribute('[data-who=jason]', 'aria-current'), 'true');
    await page.tap('.look-more a[href*="p="]'); await page.waitForSelector('#card:not([hidden])'); assert.match(await page.textContent('#card h2'), /Mutton Chops/); await ctx.close();
  }),
  test('clothes: types, stores, colours, film of each character, map and deep link', async (open) => {
    const { ctx, page, shot } = await open(phone), rows = () => page.locator('.menu > li').count();
    await ctx.route(/youtube/, (r) => r.fulfill({ contentType: 'text/html', body: 'video' }));
    const { shops, items } = JSON.parse(await (await import('node:fs/promises')).readFile(new URL('../data/clothes.json', import.meta.url), 'utf8')), of = (w, f = () => true) => items.filter((l) => [w, 'both'].includes(l.w) && f(l)).length;
    await page.goto(URL_ + '#/style');
    for (const w of ['jason', 'lucia']) {
      await page.waitForSelector('.menu'); await page.tap(`[data-who=${w}]`); await page.waitForFunction((n) => document.querySelector('[data-kind=clothes] small')?.textContent === `0/${n}`, of(w)); await page.tap('[data-kind=clothes]');
      assert.equal(await rows(), 120); await page.locator('[data-more]').scrollIntoViewIfNeeded(); await page.waitForTimeout(400); await page.tap('[data-more]'); await page.waitForFunction(() => document.querySelectorAll('.menu > li').length === 360); await noOverflow(page);
      const slinger = shops.findIndex((s) => s.n === 'Slinger'); await page.selectOption('#salon', `shop-${slinger}`); await page.selectOption('#part', 'shoes'); assert.equal(await rows(), Math.min(120, of(w, (l) => l.z === 'shoes' && l.s.includes(slinger))));
      await page.tap('.salon-film [data-watch]'); assert.ok((await page.getAttribute('#film iframe', 'src')).includes(shops[slinger].film[w][0])); await page.tap('#film [data-stop]'); await page.selectOption('#salon', ''); await page.selectOption('#part', '');
    }
    const one = items.find((i) => i.w === 'jason' && i.c?.length > 2 && shops[i.s[0]].film?.jason && shops[i.s[0]].pins.length); await page.goto(`${URL_}#/style?look=${one.id}`); await page.reload(); await page.waitForSelector(`[data-look="${one.id}"].on`);
    assert.ok((await page.textContent('.look-more')).includes(one.c[0])); await noOverflow(page); await page.tap('.on .tick'); assert.equal(await page.getAttribute('.on .tick', 'aria-pressed'), 'true'); await shot('phone-clothes');
    await page.tap('.look-more [data-watch]'); assert.ok((await page.getAttribute('#film iframe', 'src')).includes(shops[one.s[0]].film.jason[0])); await page.tap('#film [data-stop]');
    await page.tap('.look-more .chips a'); await page.waitForSelector('#card:not([hidden])');
    const off = items.find((i) => i.s.some((s) => shops[s].near)); await page.goto(`${URL_}#/style?look=${off.id}`); await page.waitForSelector(`[data-look="${off.id}"].on`); assert.match(await page.textContent('.look-more'), /not on our map yet: .*about \d+ m from/); assert.ok(await page.locator('.look-more small a').count()); await noOverflow(page); await ctx.close();
  }),
  test('found clothes: ways, areas, spoilers closed, film, map and tutorial links', async (open) => {
    const { ctx, page, shot } = await open(phone), rows = () => page.locator('.menu > li').count(), look = async (id) => { await page.goto(`${URL_}#/style?look=${id}`); await page.waitForSelector(`[data-look="${id}"].on`); };
    await ctx.route(/youtube/, (r) => r.fulfill({ contentType: 'text/html', body: 'video' }));
    const { items } = JSON.parse(await (await import('node:fs/promises')).readFile(new URL('../data/found.json', import.meta.url), 'utf8')), of = (w, f = () => true) => items.filter((l) => [w, 'both'].includes(l.w) && f(l)).length, by = (k) => items.find((i) => i.w === 'jason' && i.ways.length === 1 && i.ways[0].k === k && i.ways[0].tip === undefined);
    await page.goto(URL_ + '#/style');
    for (const w of ['jason', 'lucia']) {
      await page.waitForSelector('.menu'); await page.tap(`[data-who=${w}]`); await page.waitForFunction((n) => document.querySelector('[data-kind=found] small')?.textContent === `0/${n}`, of(w)); await page.tap('[data-kind=found]'); await noOverflow(page);
      await page.selectOption('#how', 'miss'); assert.equal(await rows(), of(w, (l) => l.miss)); await page.selectOption('#how', 'street'); await page.selectOption('#salon', 'Belville'); assert.equal(await rows(), Math.min(120, of(w, (l) => l.ways.some((x) => x.in?.includes('Belville')))));
      await page.tap('.menu [data-open]'); for (const x of await page.locator('.who li').allTextContents()) assert.match(x, /Belville/); await noOverflow(page); if (w === 'lucia') await shot('phone-street');
      await page.tap('.salon-film [data-watch]'); assert.ok((await page.getAttribute('#film iframe', 'src')).includes(`unUL_XltIVg?start=${w === 'jason' ? 68 : 251}`)); await page.tap('#film [data-stop]'); await page.selectOption('#salon', ''); await page.selectOption('#how', '');
    }
    await look(by('mission').id); assert.equal(await page.locator('.hide p').isVisible(), false); await page.tap('.hide summary'); assert.equal(await page.textContent('.hide p'), by('mission').ways[0].m.join(' or '));
    await look('found-both-eyewear-rauls-sunglasses'); assert.equal(await page.locator('.hide p').isVisible(), false);
    await look('found-both-headwear-dodos-rising-cap'); await shot('phone-found'); await page.tap('.look-more [data-watch]'); assert.ok((await page.getAttribute('#film iframe', 'src')).includes('3DXTY_09cZc?start=131')); await page.tap('#film [data-stop]'); await page.tap('.on .tick'); assert.equal(await page.getAttribute('.on .tick', 'aria-pressed'), 'true');
    await page.tap('.look-more .chips a'); await page.waitForSelector('#card:not([hidden])');
    await look('found-jason-headwear-j-baseball-cap'); await page.tap('.look-more a[href="#/eggs/mario-block"]'); await page.waitForFunction(() => location.hash === '#/eggs/mario-block'); await ctx.close();
  }),
  test('districts: list, progress, map of one place, clothes worn there', async (open) => {
    const { ctx, page, shot } = await open(phone), all = JSON.parse(await (await import('node:fs/promises')).readFile(new URL('../data/districts.json', import.meta.url), 'utf8')), d = all.find((x) => x.id === 'little-cuba');
    await page.goto(URL_ + '#/wiki'); await page.tap('a[href="#/wiki/districts"]'); await page.waitForSelector('.towns'); assert.equal(await page.locator('.towns li').count(), all.length); await noOverflow(page); await shot('phone-districts');
    await page.tap('a[href="#/wiki/districts/little-cuba"]'); await page.waitForSelector('a[href="#/map?d=little-cuba"]'); assert.equal(await page.textContent('h1'), d.n); await noOverflow(page); await shot('phone-district');
    const n = +/\d+/.exec(await page.textContent('a[href^="#/style?area="]'))[0]; assert.ok(n > 10);
    const chip = page.locator('.towns a').first(); assert.match(await chip.textContent(), /0\/\d+/); await chip.tap(); await page.waitForFunction(() => location.hash.startsWith('#/map?d=little-cuba&c=')); await page.waitForTimeout(700); await shot('phone-district-map');
    await page.goto(`${URL_}#/style?area=Little%20Cuba`); await page.waitForSelector('#salon'); await page.waitForFunction(() => document.querySelector('#salon')?.value === 'Little Cuba' && document.querySelectorAll('.menu > li').length > 5); await ctx.close();
  }),
  test('chapters: prints, ticks, what can be lost, point of no return and later chapters closed', async (open) => {
    const { ctx, page, shot } = await open(phone), story = JSON.parse(await (await import('node:fs/promises')).readFile(new URL('../data/chapters.json', import.meta.url), 'utf8')), done = () => page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('leonida.progress') ?? '{"done":{}}').done).sort());
    await page.goto(URL_ + '#/wiki'); await page.tap('a[href="#/wiki/chapters"]'); await page.waitForSelector('#missions'); assert.equal(await page.locator('.mission').count(), 22); assert.equal(await page.locator('.mission .mini img').count(), 22); await noOverflow(page); await shot('phone-chapter');
    await page.tap('[data-ms=don-gone]'); assert.equal(await page.locator('.mission.up .prints img').count(), 3); await page.tap('.mission.up [data-ch="ch:1-donnies-revolver-and-sunglasses"]'); await page.tap('[data-ch="ms:don-gone"]'); assert.deepEqual(await done(), ['ch:1-donnies-revolver-and-sunglasses', 'ms:don-gone']); assert.equal(await page.locator('.mission.up').count(), 1, 'stays open after a tick'); await noOverflow(page); await shot('phone-mission');
    await page.tap('.mission.up .primary'); await page.waitForSelector(`#film iframe[src*="${story[0].missions[17].v}"]`); await page.tap('#film [data-stop]');
    await page.tap('[data-ch-tab=side]'); assert.equal(await page.locator('.sides [data-ch]').count(), story[0].side.length); assert.equal(await page.locator('.sides .scene img').count(), story[0].side.length, 'every item has a picture'); assert.match(await page.textContent('#stop summary'), /Still missing before it: 12/); await noOverflow(page); await shot('phone-missables');
    await page.tap('#stop summary'); assert.match(await page.textContent('#stop'), /family savings/); await page.tap('[data-ch-tab=more]'); await page.waitForSelector('a[href="#/eggs/skunk-ape"]'); await noOverflow(page);
    // Later chapters give nothing away until asked, not even in the search.
    await page.tap('.chapters a[href$="/3"]'); await page.waitForSelector('.gate'); assert.equal(await page.locator('.mission').count(), 0); assert.ok(!/Cartel/.test(await page.textContent('#panel')));
    await page.fill('#q', 'bricked up'); await page.waitForSelector('#panel .empty'); await page.fill('#q', 'pipework'); await page.tap('#panel a[href*="m=pipework"]'); await page.waitForSelector('.mission.up [data-ms=pipework]');
    await page.goto(URL_ + '#/wiki/chapters/3'); await page.waitForSelector('.gate'); await page.tap('[data-here]'); await page.waitForSelector('#missions, .sides, .pages'); await page.tap('[data-ch-tab=ms]'); assert.equal(await page.locator('.mission').count(), 26); await page.tap('[data-ms-all]'); await page.waitForFunction(() => document.querySelectorAll('.mission.met').length === 26); await page.tap('#toast button'); await page.waitForFunction(() => !document.querySelector('.mission.met'));
    await page.reload(); await page.goto(URL_ + '#/wiki/chapters'); await page.waitForSelector('#missions'); assert.match(await page.textContent('.hero.story'), /Chapter 3/, 'opens where the player is'); await page.fill('#q', 'bricked up'); await page.waitForSelector('#panel a[href*="m=bricked-up"]');
    for (const n of [1, 2, 4, 5]) { await page.goto(`${URL_}#/wiki/chapters/${n}`); if (n > 3) await page.tap('[data-peek]'); await page.waitForSelector('#missions'); assert.equal(await page.locator('.mission').count(), story[n - 1].missions.length); await noOverflow(page); }
    await page.goto(URL_ + '#/wiki/chapters/2?m=ambulance-chaser'); await page.waitForSelector('.mission.up'); await page.tap('[data-ch="ms:ambulance-chaser"]'); await page.tap('[data-ch-tab=side]'); assert.equal(await page.getAttribute('.sides [data-ch="ms:ambulance-chaser"]', 'aria-pressed'), 'true', 'one tick for both places'); await ctx.close();
  }),
  test('animals: 255 to tick, feeds the 100%, tabs, find and pins', async (open) => {
    const { ctx, page, shot } = await open(phone), rows = () => page.locator('#wild > li').count();
    await page.goto(URL_ + '#/wiki'); await page.tap('a[href="#/wiki/animals"]'); await page.waitForSelector('#wild'); assert.equal(await rows(), 255); await noOverflow(page);
    await page.tap('[data-tab=bird]'); assert.equal(await rows(), 60); assert.ok(await page.evaluate(() => { const r = document.querySelector('[data-tab=bird]').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth; }), 'chip in use is visible'); await shot('phone-animals'); await page.tap('[data-wild=wild-bald-eagle]'); assert.match(await page.textContent('.hero strong'), /^1$/); await page.tap('#hide'); assert.equal(await rows(), 59); await page.tap('#hide');
    await page.tap('[data-tab=""]'); await page.fill('#wild-find', 'iguana'); assert.equal(await rows(), 3); await page.goto(URL_ + '#/goals?at=animals'); const g = page.locator('[data-goal=animals]'); await g.waitFor(); assert.equal(await g.locator('input').inputValue(), '1'); assert.ok(await g.locator('[data-step="-1"]').isDisabled());
    await g.locator('[data-step="1"]').tap(); assert.equal(await g.locator('input').inputValue(), '2'); await page.goto(URL_ + '#/wiki/animals?find=Golden%20Fox'); await page.waitForFunction(() => document.querySelectorAll('#wild > li').length === 1); await page.tap('#wild a'); await page.waitForSelector('#card:not([hidden])');
    await page.tap('#card [data-wild-shot="wild-golden-fox"]'); assert.match(await page.getAttribute('#film iframe', 'src'), /UjBCRRHeEow\?start=6\d\d.*mute=1/); assert.equal(await page.locator('#film [data-step]').count(), 0); await page.waitForTimeout(SHOTS ? 6000 : 0); await shot('phone-animal-card'); await page.tap('[data-stop]'); await ctx.close();
  }),
  test('animals: a picture of each one, arrows, and the rare ones outside the log', async (open) => {
    const { ctx, page, shot } = await open(phone);
    await page.goto(URL_ + '#/wiki/animals'); await page.waitForSelector('#wild'); assert.equal(await page.locator('#wild [data-wild-shot]').count(), 255); assert.equal(await page.locator('#rare li').count(), 3); assert.match(await page.textContent('.hero strong'), /^0$/);
    await page.tap('[data-tab=other]'); assert.equal(await page.locator('#wild > li').count(), 23); assert.equal(await page.locator('#rare li').count(), 3); await noOverflow(page); await shot('phone-animals-rare');
    await page.tap('[data-wild-shot=rare-tootsie]'); assert.match(await page.getAttribute('#film iframe', 'src'), /4UQCbPOvIR8\?start=350/); assert.match(await page.textContent('#film'), /Tootsie.*Gamerpillar Plus/); await page.waitForTimeout(SHOTS ? 7000 : 0); await shot('phone-animal-tootsie');
    await page.tap('#film [data-step="1"]'); await page.waitForFunction(() => /At6cmrmqyI8/.test(document.querySelector('#film iframe').src)); await page.tap('[data-stop]');
    await page.tap('[data-wild-shot=wild-pretty-pig]'); assert.match(await page.getAttribute('#film iframe', 'src'), /UjBCRRHeEow\?start=9400/); await page.waitForTimeout(SHOTS ? 6000 : 0); await shot('phone-animal-pig');
    await page.tap('#film [data-step="1"]'); await page.waitForFunction(() => /Rainbow Poodle/.test(document.querySelector('#film').textContent)); await page.waitForSelector('.wild .shown'); await page.tap('[data-stop]');
    await page.fill('#wild-find', 'tootsie'); assert.equal(await page.locator('#rare li').count(), 1); assert.equal(await page.locator('#wild > li:not(.empty)').count(), 0); await page.tap('#rare a'); await page.waitForSelector('#card:not([hidden])'); await ctx.close();
  }),
  test('real life: list, find, and each district shows its own', async (open) => {
    const { ctx, page, shot } = await open(phone), all = JSON.parse(await (await import('node:fs/promises')).readFile(new URL('../data/real.json', import.meta.url), 'utf8'));
    await page.goto(URL_ + '#/wiki/real'); await page.waitForFunction((n) => document.querySelectorAll('.real li').length === n, all.length); await noOverflow(page); await page.fill('#real-find', 'victor'); assert.match(await page.textContent('.real li'), /Hotel Dixon.*Hotel Victor/s); await shot('phone-real');
    await page.goto(URL_ + '#/wiki/districts/ocean-beach'); await page.waitForFunction((n) => document.querySelectorAll('.real li').length === n, all.filter((x) => x.d === 'ocean-beach').length); await ctx.close();
  }),
  test('characters and shops: pictures, links, find, what one shop sells', async (open) => {
    const { ctx, page, shot } = await open(phone);
    await page.goto(URL_ + '#/wiki'); await page.tap('a[href="#/wiki/people"]'); await page.waitForSelector('.cast'); assert.equal(await page.locator('.cast > li').count(), 8); await page.waitForFunction(() => [...document.querySelectorAll('.cast img')].every((i) => i.complete && i.naturalWidth === 640)); await noOverflow(page); await shot('phone-people');
    await page.tap('a[href="#/style?who=jason"]'); await page.waitForSelector('[data-who=jason][aria-current=true]');
    await page.goto(URL_ + '#/wiki/shops'); await page.waitForSelector('#shops a[href^="#/style?shop="]'); await noOverflow(page); await page.tap('[data-sells=tattoo]'); assert.equal(await page.locator('#shops > li').count(), 11); await page.tap('[data-sells=""]'); await page.fill('#shop-find', 'slinger'); assert.equal(await page.locator('#shops > li').count(), 1); await shot('phone-shops');
    await page.tap('#shops a[href^="#/style?shop="]'); await page.waitForFunction(() => /^shop-/.test(document.querySelector('#salon')?.value ?? '') && document.querySelectorAll('.menu > li').length > 3); await ctx.close();
  }),
  test('tattoos: every design, filters, film of each character, unlocks and the checkbox', async (open) => {
    const { ctx, page, shot } = await open(phone), rows = () => page.locator('.menu > li').count();
    await ctx.route(/youtube/, (r) => r.fulfill({ contentType: 'text/html', body: 'video' }));
    const list = JSON.parse(await (await import('node:fs/promises')).readFile(new URL('../data/tattoos.json', import.meta.url), 'utf8')), of = (w, f = () => true) => list.filter((l) => [w, 'both'].includes(l.w) && f(l)).length;
    await page.goto(URL_ + '#/style'); await page.waitForSelector('.menu');
    for (const w of ['jason', 'lucia']) {
      await page.tap(`[data-who=${w}]`); await page.tap('[data-kind=tattoo]'); assert.equal(await rows(), 120); assert.equal(await page.textContent('[data-kind=tattoo] small'), `0/${of(w)}`); await noOverflow(page);
      await page.selectOption('#part', 'back'); assert.equal(await rows(), of(w, (l) => l.z === 'back')); await page.selectOption('#salon', 'tattoo-004'); assert.equal(await rows(), of(w, (l) => l.z === 'back' && l.s.includes('tattoo-004')));
      await page.tap('.salon-film [data-watch]'); assert.match(await page.getAttribute('#film iframe', 'src'), w === 'jason' ? /-7LEnUihniM\?start=392&/ : /3NHv3ohDn6w\?start=546&/); await page.tap('#film [data-stop]');
      await page.selectOption('#part', ''); await page.selectOption('#salon', '');
    }
    const open1 = async (f) => { const l = list.find(f); await page.goto(`${URL_}#/style?look=${l.id}`); await page.waitForSelector(`[data-look="${l.id}"].on`); return l; };
    await open1((l) => l.w === 'jason' && l.s.length === 10 && !l.u); await page.tap('.on [data-watch]'); assert.match(await page.getAttribute('#film iframe', 'src'), /start=50&/); assert.match(await page.textContent('.look-more .chips'), /Electric Fang/); await page.tap('#film [data-stop]');
    for (const u of ['reward', 'magazine', 'ultimate', 'locked']) { await open1((l) => l.u === u); assert.ok((await page.textContent('.look-more p')).length > 10); await noOverflow(page); }
    await open1((l) => l.w === 'lucia' && l.s.length === 1); await page.tap('.on .tick'); assert.equal(await page.getAttribute('.on .tick', 'aria-pressed'), 'true'); assert.equal(await page.locator('.tick.draw').count(), 1); await page.waitForTimeout(600); await shot('phone-tattoos');
    await page.tap('.look-more .chips a'); await page.waitForSelector('#card:not([hidden])'); assert.match(await page.textContent('#card'), /Tattoo parlors/); await ctx.close();
  }),
  test('vehicles: guides with real frames, steps, collections, search, pins and languages', async (open) => {
    const { ctx, page, shot } = await open(phone);
    await ctx.route(/youtube/, (r) => r.fulfill({ contentType: 'text/html', body: 'video' }));
    if (!SHOTS) await ctx.route(/ytimg/, (r) => r.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="360"/>' }));
    const guides = JSON.parse(await (await import('node:fs/promises')).readFile(new URL('../data/car-guides.json', import.meta.url), 'utf8'));
    await page.goto(URL_ + '#/wiki'); await page.tap('.covers a[href="#/wiki/vehicles"]'); await page.waitForSelector('.garage li'); assert.equal(await page.locator('.garage > li').count(), guides.length); await noOverflow(page); await shot('phone-cars');
    for (const l of ['en', 'pt-BR', 'es']) {
      await page.goto(URL_ + '#/more'); await page.waitForSelector('[data-lang]'); await page.tap(`[data-lang="${l}"]`);
      for (const g of guides) { await page.goto(`${URL_}#/wiki/vehicles/${g.id}`); await page.waitForFunction((n) => document.querySelector('#panel h1')?.textContent === n, g.n[l]); assert.equal(await page.locator('.steps > li').count(), g.steps.length); await noOverflow(page); }
    }
    await page.goto(URL_ + '#/more'); await page.tap('[data-lang="en"]');
    await page.goto(URL_ + '#/wiki/vehicles/smokescreen'); await page.waitForSelector('.scene.big'); await shot('phone-car-guide');
    await page.tap('.scene.big'); await page.waitForSelector('#film iframe'); assert.match(await page.getAttribute('#film iframe', 'src'), /ePGZIMyvxkQ/);
    await page.tap('[data-stop]'); await page.tap('[data-car-step="smokescreen:0"]'); await page.waitForSelector('.steps .met');
    await page.goto(URL_ + '#/wiki/vehicles/randy'); await page.waitForSelector('.scene'); await page.locator('.steps .scene').first().scrollIntoViewIfNeeded(); await shot('phone-car-steps'); await page.tap('[data-car-film="randy:1"]'); await page.waitForSelector('#film iframe[src*="DKIBl014aj0"]');
    await page.tap('.back'); await page.waitForSelector('.garage'); assert.equal(await page.locator('#film').count(), 0);
    await page.tap('[data-cars="race-bikes"]'); await page.waitForSelector('#cars li'); assert.equal(await page.locator('#cars > li').count(), 11); await noOverflow(page); await shot('phone-car-set');
    await page.tap('[data-car-film="race-bikes"]'); assert.match(await page.getAttribute('#film iframe', 'src'), /start=305/); await page.tap('[data-stop]');
    await page.tap('[data-car-shot="car-maibatsu-royal-sanchez"]'); assert.match(await page.getAttribute('#film iframe', 'src'), /start=322.*mute=1/); assert.match(await page.textContent('#film'), /Royal Sanchez/); await page.waitForTimeout(SHOTS ? 6000 : 0); await shot('phone-car-pic');
    await page.tap('#film [data-step="1"]'); await page.waitForFunction(() => /Tropical Manchez/.test(document.querySelector('#film').textContent)); await page.waitForSelector('#cars .shown'); await page.waitForTimeout(SHOTS ? 3000 : 0); await shot('phone-car-pic2'); await page.tap('[data-stop]');
    await page.tap('[data-car="car-nagasaki-smokescreen-carbon-rs"]'); await page.waitForSelector('#cars .met'); assert.match(await page.textContent('.hero'), /1\/11/);
    await page.reload(); await page.waitForSelector('.garage'); await page.tap('[data-cars="all"]'); await page.waitForSelector('#cars li'); assert.equal(await page.locator('#cars > li').count(), 281);
    await page.fill('#car-find', 'big cat'); assert.equal(await page.locator('#cars > li').count(), 1);
    await page.goto(URL_ + '#/map?p=standout-vehicle-317'); await page.tap('#card a.how'); await page.waitForFunction(() => location.hash === '#/wiki/vehicles/smokescreen');
    await page.goto(URL_ + '#/wiki'); await page.fill('#q', 'rhino tank'); await page.tap('#panel a[href="#/wiki/vehicles/tank"]'); await page.waitForSelector('.steps'); await ctx.close();
  }),
  test('easter eggs: list, steps, pins, video, search and languages', async (open) => {
    const { ctx, page, shot } = await open(phone);
    await ctx.route(/youtube/, (r) => r.fulfill({ contentType: 'text/html', body: 'video' }));
    const eggs = JSON.parse(await (await import('node:fs/promises')).readFile(new URL('../data/eggs.json', import.meta.url), 'utf8'));
    await page.goto(URL_ + '#/goals'); await page.tap('.tabs a[href="#/eggs"]'); await page.waitForSelector('.eggs'); assert.equal(await page.locator('.eggs > li').count(), eggs.length); await noOverflow(page); await shot('phone-eggs');
    for (const l of ['pt-BR', 'es', 'en']) {
      await page.goto(URL_ + '#/more'); await page.tap(`[data-lang="${l}"]`);
      for (const e of eggs) { await page.goto(`${URL_}#/eggs/${e.id}`); await page.waitForFunction((n) => document.querySelector('#panel h1')?.textContent === n, e.n[l]); assert.equal(await page.locator('.steps > li').count(), e.steps.length); await noOverflow(page); assert.equal(await page.locator('#panel a[target=_blank]').count(), 0); assert.equal(await page.locator('iframe').count(), 0); }
    }
    await page.goto(URL_ + '#/eggs/skunk-ape'); await page.waitForSelector('.spoil'); assert.equal(await page.isVisible('.spoil p'), false); await page.tap('.spoil summary'); assert.equal(await page.isVisible('.spoil p'), true);
    await page.goto(URL_ + '#/eggs/egg-nest'); await page.waitForSelector('.steps'); await shot('phone-egg');
    await page.tap('[data-egg-film]'); assert.match(await page.getAttribute('#film iframe', 'src'), /pXq1O64MW0k/); assert.equal(await page.locator('#film [data-scene]').count(), 0);
    for (let i = 0; i < 5; i++) await page.locator('.steps .tick').nth(i).tap();
    assert.equal(await page.locator('#film iframe').count(), 1, 'the video keeps playing while steps are ticked');
    await page.tap('.back'); await page.waitForSelector('.eggs'); assert.equal(await page.locator('#film').count(), 0); assert.equal(await page.textContent('.hero strong'), '1/13');
    await page.reload(); await page.waitForSelector('.eggs .met'); await page.goto(URL_ + '#/eggs/egg-nest'); await page.waitForSelector('.steps .met');
    await page.tap('.steps a[href*="p="]'); await page.waitForSelector('#card .how'); await shot('phone-egg-card'); await page.tap('#card .how'); await page.waitForSelector('.steps');
    await page.fill('#q', 'scarface'); await page.tap('#panel a[href="#/eggs/scarface"]'); await page.waitForFunction(() => /Scarface/.test(document.querySelector('#panel h1')?.textContent)); await ctx.close();
  }),
  test('phone: filter, open, mark, undo, survive a reload', async (open) => {
    const { ctx, page, shot } = await open(phone);
    await shot('phone-map');
    await page.tap('#filters'); await shot('phone-filters'); await noOverflow(page);
    await page.tap('[data-preset=none]'); await page.tap('[data-cat=salon]'); await page.tap('.sheet-head [data-close]');
    await page.goto(URL_ + '#/map?p=haircut-001'); await page.waitForSelector('#card:not([hidden])');
    assert.match(await page.textContent('#card'), /Sara's Unisex Salon/); assert.match(await page.textContent('#card'), /Ultimate Edition/);
    await page.tap('[data-done]'); assert.equal(await page.getAttribute('[data-done]', 'aria-pressed'), 'true'); await shot('phone-card-done');
    await page.tap('#toast button'); assert.equal(await page.getAttribute('[data-done]', 'aria-pressed'), 'false');
    await page.tap('[data-done]'); await page.tap('[data-next]');
    assert.doesNotMatch(await page.textContent('#card h2'), /Sara/); await shot('phone-card-next');
    await page.reload(); await page.waitForSelector('.leaflet-tile-loaded'); await page.tap('#filters');
    assert.equal(await page.textContent('[data-n=salon]'), '1/18');
    await ctx.close();
  }),
  test('phone: tapping a pin on the canvas opens it', async (open) => {
    const { ctx, page } = await open(phone);
    await page.goto(URL_ + '#/map?c=salon&p=haircut-001'); await page.waitForTimeout(700);
    const at = await page.evaluate(() => { const h = document.querySelector('#map').getBoundingClientRect(); return { x: h.x + h.width / 2, y: h.y + h.height / 2 - 90 }; });
    await page.tap('#card [data-close]'); assert.ok(await page.isHidden('#card'));
    await page.touchscreen.tap(at.x, at.y); await page.waitForSelector('#card:not([hidden])');
    assert.match(await page.textContent('#card h2'), /Sara/);
    await ctx.close();
  }),
  test('goals: automatic from the map, manual by hand, total goes up', async (open) => {
    const { ctx, page, shot } = await open(phone);
    await page.goto(URL_ + '#/map?p=bank-001'); await page.waitForSelector('#card:not([hidden])'); await page.tap('[data-done]');
    await page.tap('nav [data-v=goals]');
    assert.equal(await page.textContent('[data-goal=bank] output'), '1');
    assert.equal(await page.textContent('.hero strong'), '0');
    await page.fill('[data-goal=cards] input', '15'); await page.press('[data-goal=cards] input', 'Tab');
    assert.equal(await page.textContent('.hero strong'), '1');
    await page.tap('[data-goal=cards] [data-step="-1"]'); assert.equal(await page.inputValue('[data-goal=cards] input'), '14');
    await page.tap('[data-tick=story]'); assert.equal(await page.textContent('.hero strong'), '1');
    await noOverflow(page); await shot('phone-goals'); await ctx.close();
  }),
  test('trophies: 55, story ones hidden until asked', async (open) => {
    const { ctx, page, shot } = await open(phone);
    await page.goto(URL_ + '#/trophies'); await page.waitForSelector('.trophy');
    assert.equal(await page.locator('.trophy').count(), 55);
    assert.doesNotMatch(await page.textContent('#panel'), /Operation Savage Glory/);
    await page.tap('[data-trophy=t01]'); assert.equal(await page.textContent('.hero strong'), '1'); await shot('phone-trophies');
    await page.tap('#spoil'); assert.match(await page.textContent('#panel'), /Operation Savage Glory/);
    await noOverflow(page); await ctx.close();
  }),
  test('languages: detected, switched, wiki complete in the three', async (open) => {
    for (const [locale, word] of [['pt-BR', 'Mapa'], ['es-MX', 'Mapa'], ['en-GB', 'Map'], ['de-DE', 'Map']]) {
      const { ctx, page } = await open({ ...phone, locale });
      assert.equal((await page.textContent('nav [data-v=map]')).trim(), word); await ctx.close();
    }
    const { ctx, page, shot } = await open(phone);
    for (const l of ['pt-BR', 'es', 'en']) {
      await page.goto(URL_ + '#/more'); await page.tap(`[data-lang="${l}"]`);
      assert.equal(await page.getAttribute('html', 'lang'), l);
      for (const s of ['leonida', 'hundred-percent', 'style', 'banks']) { await page.goto(`${URL_}#/wiki/${s}`); await page.waitForSelector('.prose h2'); assert.ok((await page.textContent('.prose')).length > 700); await noOverflow(page); }
      await shot('phone-wiki-' + l);
    }
    await page.goto(URL_ + '#/more'); await shot('phone-more');
    await page.goto(URL_ + '#/map'); await page.waitForTimeout(300);
    assert.ok(await page.isVisible('.leaflet-tile-loaded'), 'map survives a language change'); await ctx.close();
  }),
  test('search: one box finds places, trophies, goals and wiki, without accents', async (open) => {
    const { ctx, page, shot } = await open(phone);
    await page.fill('#q', 'salon perez'); assert.match(await page.textContent('#panel'), /Salon Pérez/); await shot('phone-search');
    await page.fill('#q', 'bank'); const r = await page.textContent('#panel');
    for (const w of ['Wiki', 'Categories', '100% list', 'Trophies', 'Places']) assert.match(r, new RegExp(w));
    await page.fill('#q', 'zzzz'); assert.match(await page.textContent('#panel'), /Nothing found/);
    await page.fill('#q', 'salon perez'); await page.tap('#panel a[href*="p="]'); await page.waitForSelector('#card:not([hidden])');
    assert.match(await page.textContent('#card h2'), /Pérez/); await ctx.close();
  }),
  test('progress by QR: the link adds marks after a yes, never removes, refuses a broken one', async (open) => {
    const { readFile } = await import('node:fs/promises'), all = JSON.parse(await readFile(new URL('../data/places/openmap.json', import.meta.url), 'utf8')).places.map((p) => p.id), wild = JSON.parse(await readFile(new URL('../data/animals.json', import.meta.url), 'utf8')).map((x) => x.id), marks = [...all.filter(((s) => () => (s = (s * 48271) % 2147483647) % 10 < 4)(7)), ...wild.slice(0, 90), 'egg:mario-block:0'];
    const a = await open(phone); await a.page.goto(URL_ + '#/more'); await a.page.tap('[data-carry=show]'); await a.page.waitForFunction(() => /Nothing to move/.test(document.querySelector('#toast').textContent));
    await a.page.setInputFiles('#import', { name: 'p.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ v: 1, done: Object.fromEntries(marks.map((i) => [i, 1])), counts: { animals: 95 } })) });
    await a.page.evaluate(() => { window.copied = []; Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (x) => { window.copied.push(x); } } }); });
    await a.page.tap('[data-carry=show]'); await a.page.waitForSelector('.qr svg'); await noOverflow(a.page); await a.page.locator('.qr').scrollIntoViewIfNeeded(); await a.shot('phone-qr'); const n = +/\/(\d+)/.exec(await a.page.getAttribute('.qr', 'aria-label'))[1]; assert.ok(n > 1, 'long progress is split'); for (let i = 1; i <= n; i++) { await a.page.waitForSelector(`.qr[aria-label="QR ${i}/${n}"]`); const box = await a.page.evaluate(() => { const q = document.querySelector('.qr').getBoundingClientRect(), n = document.querySelector('nav').getBoundingClientRect(), s = document.querySelector('#q').getBoundingClientRect(); return [q.top >= s.bottom, q.bottom <= n.top]; }); assert.deepEqual(box, [true, true], 'nothing covers the code'); await a.page.waitForFunction(() => +getComputedStyle(document.querySelector('#toast')).opacity === 0 || getComputedStyle(document.querySelector('#toast')).visibility === 'hidden' || document.querySelector('#toast').getBoundingClientRect().top >= innerHeight); if (process.env.SHOTS) await a.page.locator('.qr').screenshot({ path: `${process.env.SHOTS}/qr-${i}.png` }); await a.page.tap('[data-carry=next]'); }
    if (process.env.SHOTS) await (await import('node:fs/promises')).writeFile(`${process.env.SHOTS}/qr.json`, JSON.stringify(marks)); await a.page.tap('[data-carry=copy]'); await a.page.waitForFunction(() => window.copied.length); const url = await a.page.evaluate(() => window.copied[0]);
    const b = await open(phone); await b.page.goto(URL_ + '#/map?p=bank-001'); await b.page.waitForSelector('#card:not([hidden])'); await b.page.tap('[data-done]');
    const saved = () => b.page.evaluate(() => JSON.parse(localStorage.getItem('leonida.progress'))); await b.page.goto(url.replace(/add=.{12}/, 'add=AAAAAAAAAAAA')); await b.page.waitForFunction(() => /damaged/.test(document.querySelector('#carry')?.textContent)); assert.equal(Object.keys((await saved()).done).length, 1);
    await b.page.goto(url); await b.page.waitForSelector('[data-carry=add]'); assert.equal(Object.keys((await saved()).done).length, 1); await b.page.tap('[data-carry=add]'); await b.page.waitForFunction(() => !document.querySelector('[data-carry=add]'));
    const got = await saved(); assert.deepEqual(Object.keys(got.done).sort(), [...new Set([...marks, 'bank-001'])].sort()); assert.equal(got.counts.animals, 95); assert.equal(await b.page.evaluate(() => location.hash), '#/more'); await a.ctx.close(); await b.ctx.close();
  }),
  test('progress: export, import into a clean device, refuse a wrong file', async (open) => {
    const a = await open(phone);
    await a.page.goto(URL_ + '#/map?p=bank-001'); await a.page.waitForSelector('#card:not([hidden])'); await a.page.tap('[data-done]');
    await a.page.goto(URL_ + '#/more'); const [d] = await Promise.all([a.page.waitForEvent('download'), a.page.tap('#export')]);
    const file = await d.path(); const b = await open(phone);
    await b.page.goto(URL_ + '#/more'); await b.page.setInputFiles('#import', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"v":1,"done":[]}') });
    await b.page.waitForFunction(() => /not a progress/.test(document.querySelector('#toast').textContent));
    await b.page.setInputFiles('#import', { name: 'p.json', mimeType: 'application/json', buffer: await (await import('node:fs/promises')).readFile(file) });
    await b.page.waitForFunction(() => /Progress added/.test(document.querySelector('#toast').textContent));
    await b.page.goto(URL_ + '#/goals'); assert.equal(await b.page.textContent('[data-goal=bank] output'), '1');
    await a.ctx.close(); await b.ctx.close();
  }),
  test('offline: opens and works with no network after the first visit', async (open) => {
    const { ctx, page } = await open({ ...phone, serviceWorkers: 'allow' });
    await page.evaluate(() => navigator.serviceWorker.ready); await page.waitForTimeout(800);
    await ctx.setOffline(true); await page.reload(); await page.waitForSelector('.leaflet-tile-loaded');
    await page.goto(URL_ + '#/wiki/style'); await page.waitForSelector('.prose h2'); await ctx.close();
  }),
  test('totals: the game counts, extra pins are explained and never inflate the 100%', async (open) => {
    const { ctx, page, shot } = await open(phone);
    await page.tap('#filters');
    for (const [c, n] of [['card', 480], ['waink', 108], ['flamingo', 125], ['stylejason', 13], ['bank', 22]]) assert.equal(await page.textContent(`[data-n=${c}]`), `0/${n}`);
    assert.match(await page.textContent('[data-cat=flamingo]'), /7 more pins than the game counts/); assert.match(await page.textContent('[data-cat=stylejason]'), /1 not located yet/);
    assert.doesNotMatch(await page.textContent('[data-cat=bank]'), /more pins|not located/); await noOverflow(page); await shot('phone-totals');
    // Mark every flamingo pin, repeats included.
    const all = JSON.parse(await (await import('node:fs/promises')).readFile(new URL('../data/places/openmap.json', import.meta.url), 'utf8')).places.filter((p) => p.c === 'flamingo');
    assert.equal(all.length, 132);
    await page.goto(URL_ + '#/more');
    await page.setInputFiles('#import', { name: 'p.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ v: 1, done: Object.fromEntries(all.map((p) => [p.id, 1])), counts: {} })) });
    await page.waitForFunction(() => /Progress added/.test(document.querySelector('#toast').textContent));
    await page.goto(URL_ + '#/goals'); assert.equal(await page.textContent('.hero strong'), '0'); assert.equal(await page.inputValue('[data-goal=flamingo] input'), '0');
    await page.goto(URL_ + '#/map'); await page.tap('#filters'); assert.equal(await page.textContent('[data-n=flamingo]'), '125/125'); await ctx.close();
  }),
  test('desktop: offline from the first visit', async (open) => {
    const { ctx, page } = await open({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'allow' });
    await page.goto(URL_ + '#/more'); await page.waitForFunction(() => /Ready/.test(document.querySelector('#offline').textContent));
    await ctx.setOffline(true); await page.reload(); await page.waitForSelector('.leaflet-tile-loaded');
    await page.goto(URL_ + '#/map?p=bank-001'); await page.waitForSelector('#card:not([hidden])'); await ctx.close();
  }),
  test('offline: a failed first try is retried', async (open) => {
    const { ctx, page } = await open({ ...phone, serviceWorkers: 'allow' });
    await page.evaluate(() => { const r = navigator.serviceWorker; localStorage.setItem('x', '1'); return r.ready; });
    await page.addInitScript(() => { const real = ServiceWorkerContainer.prototype.register; let n = 0; ServiceWorkerContainer.prototype.register = function (...a) { return n++ ? real.apply(this, a) : Promise.reject(new TypeError('simulated')); }; });
    await page.reload(); await page.goto(URL_ + '#/more'); assert.match(await page.textContent('#offline'), /Saving/);
    await page.waitForFunction(() => /Ready/.test(document.querySelector('#offline').textContent), null, { timeout: 9000 }); await ctx.close();
  }),
  test('desktop: panel beside the map, keyboard search, small phone and landscape', async (open) => {
    const { ctx, page, shot } = await open({ viewport: { width: 1440, height: 900 } });
    await shot('desktop-map'); await page.keyboard.press('/'); await page.keyboard.type('kurt');
    await page.click('#panel a[href*="p="]'); await page.waitForSelector('#card:not([hidden])'); await shot('desktop-card');
    await page.click('nav [data-v=goals]'); assert.ok(await page.isVisible('#map')); await shot('desktop-goals');
    await page.keyboard.press('Escape'); assert.ok(await page.isHidden('#card')); await noOverflow(page); await ctx.close();
    for (const [n, w, h] of [['small', 320, 568], ['landscape', 844, 390]]) { const s = await open({ ...phone, viewport: { width: w, height: h } }); await s.page.goto(URL_ + '#/map?p=haircut-004'); await s.page.waitForSelector('#card:not([hidden])'); await noOverflow(s.page); await s.shot(n + '-card'); await s.page.goto(URL_ + '#/goals'); await noOverflow(s.page); await s.shot(n + '-goals'); await s.ctx.close(); }
  }),
];
// One browser per queue: windows that share a browser stop drawing when covered.
await Promise.all([0, 1, 2, 3].map(async () => { const browser = await launch(); while (jobs.length) await jobs.shift()(browser); await browser.close(); }));
await run('no errors in the console', () => assert.deepEqual([...new Set(errors)].filter((e) => !/ERR_INTERNET_DISCONNECTED/.test(e)), []));
await server.close();
process.exit(failed ? 1 : 0);
