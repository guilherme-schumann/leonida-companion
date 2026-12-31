import { cpSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const at = (p: string) => fileURLToPath(new URL(p, import.meta.url));
// The presentation site at /, with a copy of the built app at /app/.
export default defineConfig({
  root: at('.'), base: './', publicDir: false,
  build: { outDir: at('../dist-site'), emptyOutDir: true, target: 'es2022', assetsInlineLimit: 0 },
  plugins: [{ name: 'copy-app', closeBundle() {
    if (!existsSync(at('../dist/index.html'))) throw new Error('Run npm run build first');
    cpSync(at('../dist'), at('../dist-site/app'), { recursive: true });
  } }],
});
