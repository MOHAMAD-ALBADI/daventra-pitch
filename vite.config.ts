import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

const at = (p: string) => fileURLToPath(new URL(p, import.meta.url));

// One self-contained index.html: opens by double-click, no server, no network.
// `--mode private` adds the judge appendix from src/private (never committed).
export default defineConfig(({ mode }) => {
  const priv = mode === 'private' && existsSync(at('./src/private/appendix.ts'));
  return {
    base: './',
    plugins: [viteSingleFile()],
    resolve: { alias: { '#appendix': at(priv ? './src/private/appendix.ts' : './src/appendix.stub.ts') } },
    build: { chunkSizeWarningLimit: 6000, outDir: priv ? 'dist-private' : 'dist' },
  };
});
