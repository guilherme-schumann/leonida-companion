import { cpSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const SITE = process.env.SITE_URL ?? 'https://guilherme-schumann.github.io/leonida-companion/';
const at = (p: string) => fileURLToPath(new URL(p, import.meta.url));
// The presentation site at /, with a copy of the built app at /app/.
export default defineConfig({
  root: at('.'), base: './', publicDir: false,
  build: { outDir: at('../dist-site'), emptyOutDir: true, target: 'es2022', assetsInlineLimit: 0 },
  plugins: [{ name: 'copy-app', closeBundle() {
    if (!existsSync(at('../dist/index.html'))) throw new Error('Run npm run build first');
    // Social networks need a full address for the share picture.
    const page = at('../dist-site/index.html'), html = readFileSync(page, 'utf8').replace('og:image" content="./', `og:image" content="${SITE}`);
    if (!html.includes(`content="${SITE}assets/share`)) throw new Error('Share picture has no full address');
    writeFileSync(page, html);
    cpSync(at('../dist'), at('../dist-site/app'), { recursive: true });
  } }],
});
