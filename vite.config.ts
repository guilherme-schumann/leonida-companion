import { defineConfig, type Plugin } from 'vite';
import { marked } from 'marked';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';

// Wiki pages become HTML at build time, so the parser never ships to the phone.
const markdown = (): Plugin => ({
  name: 'wiki-markdown',
  transform(code, id) {
    if (!id.endsWith('.md')) return;
    const html = (marked.parse(code, { async: false }) as string).replace(/<table>/g, '<div class="table"><table>').replace(/<\/table>/g, '</table></div>');
    return { code: `export default ${JSON.stringify(html)}`, map: null };
  },
});

// The service worker keeps every file of this version, so the app opens offline.
const offline = (): Plugin => ({
  name: 'offline',
  apply: 'build',
  enforce: 'post',
  generateBundle(_, bundle) {
    const files = Object.keys(bundle).filter((f) => !f.endsWith('.map') && !/vietnamese|cyrillic|greek/.test(f));
    const art = readdirSync('public/art').map((f) => `art/${f}`);
    const version = createHash('sha1').update(files.join() + art.map((f) => readFileSync(`public/${f}`, 'utf8')).join()).digest('hex').slice(0, 10);
    this.emitFile({ type: 'asset', fileName: 'sw.js', source: `const V='companion-${version}';
const FILES=${JSON.stringify(['./', ...files.filter((f) => f !== 'index.html'), ...art, 'icon.svg', 'manifest.webmanifest'])};
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('companion-')&&n!==V).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
if(r.mode==='navigate'){e.respondWith(fetch(r).catch(()=>caches.match('./',{ignoreVary:true})));return}
e.respondWith(caches.match(r,{ignoreVary:true}).then(h=>h||fetch(r)))});
` });
  },
});

export default defineConfig({ base: './', plugins: [markdown(), offline()], build: { target: 'es2022' } });
