import { cpSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const SITE = process.env.SITE_URL ?? 'https://guilherme-schumann.github.io/leonida-companion/';
const at = (p: string) => fileURLToPath(new URL(p, import.meta.url));
// The presentation site at /, with a copy of the built app at /app/.
export default defineConfig({
  root: at('.'), base: './', publicDir: false,
  build: { outDir: at('../dist-site'), emptyOutDir: true, target: 'es2022', assetsInlineLimit: 0 },
  // Social networks need full addresses for the share picture.
  plugins: [{ name: 'full-share-url', enforce: 'post', transformIndexHtml: { order: 'post', handler: (html) => html.replace(/(og:image" content=")\.\//, `$1${SITE}`) } }, { name: 'copy-app', closeBundle() {
    if (!existsSync(at('../dist/index.html'))) throw new Error('Run npm run build first');
    cpSync(at('../dist'), at('../dist-site/app'), { recursive: true });
  } }],
});
