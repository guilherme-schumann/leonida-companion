// Checks the presentation site. npm run build:site && npm run e2e:site
import { chromium } from 'playwright-core';
import { preview } from 'vite';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';

const server = await preview({ configFile: 'site/vite.config.ts', preview: { port: 4398, strictPort: true }, logLevel: 'error' });
const URL_ = 'http://localhost:4398/', SHOTS = process.env.SHOTS;
if (SHOTS) await mkdir(SHOTS, { recursive: true });
// One browser per size: windows that share a browser stop drawing when covered.
async function launch() { for (const channel of ['chrome', 'msedge']) try { return await chromium.launch({ channel }); } catch {} throw new Error('Install Chrome or Edge to run this test'); }
const errors = [];
const check = async (name, width, height, locale) => {
  const browser = await launch(), ctx = await browser.newContext({ viewport: { width, height }, locale, serviceWorkers: 'block', reducedMotion: 'reduce' }), p = await ctx.newPage();
  p.setDefaultTimeout(8000); p.on('pageerror', (e) => errors.push(`${name}: ${e}`)); p.on('console', (m) => m.type() === 'error' && errors.push(`${name}: ${m.text()}`));
  await p.goto(URL_); assert.equal(await p.getAttribute('html', 'lang'), locale === 'en-US' ? 'en' : locale === 'es-MX' ? 'es' : 'pt-BR');
  for (const l of ['es', 'pt-BR', 'en']) {
    await p.click(`[data-lang="${l}"]`);
    assert.deepEqual(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth ? [] : [...document.querySelectorAll('body *')].filter((e) => e.getBoundingClientRect().right > innerWidth + 1).map((e) => e.className || e.tagName).slice(0, 6)), [], `${name} ${l}: horizontal overflow`);
    assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('[data-t]')].filter((e) => !e.textContent.trim()).map((e) => e.dataset.t)), []);
  }
  await p.locator('.compare input').fill('80'); assert.equal(await p.evaluate(() => document.querySelector('.compare').style.getPropertyValue('--x')), '80%'); await p.locator('.compare input').fill('50');
  await p.evaluate(async () => { for (const i of document.images) { i.loading = 'eager'; await i.decode(); } scrollTo(0, 0); });
  if (SHOTS) { await p.click(`[data-lang="${locale === 'pt-BR' ? 'pt-BR' : 'en'}"]`); await p.screenshot({ path: `${SHOTS}/site-${name}-top.png` }); await p.screenshot({ path: `${SHOTS}/site-${name}.png`, fullPage: true }); }
  await p.click('#try'); const app = p.frameLocator('#demo iframe'); await app.locator('.leaflet-tile-loaded').first().waitFor(); // Clear of the sticky header, which would take the tap.
  await p.evaluate(() => document.querySelector('#demo').scrollIntoView({ block: 'center' })); await app.locator('#filters').click(); await app.locator('[data-cat=salon]').waitFor();
  if (SHOTS) await p.screenshot({ path: `${SHOTS}/site-${name}-demo.png` });
  await browser.close(); console.log('ok   ', name);
};
let failed = 0;
for (const r of await Promise.allSettled([check('desktop', 1440, 900, 'en-US'), check('phone', 390, 844, 'pt-BR'), check('tablet', 820, 1100, 'es-MX')])) if (r.status === 'rejected') { failed++; console.log('FAIL ', r.reason.message.split('\n').slice(0, 14).join('\n')); }
if (errors.length) { failed++; console.log('FAIL  console', [...new Set(errors)]); }
await server.close(); process.exit(failed ? 1 : 0);
