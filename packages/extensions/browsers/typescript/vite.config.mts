import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';

const ENTRY = process.env.ENTRY ?? 'content';
const ROOT = fileURLToPath(new URL('.', import.meta.url));
const OUT = resolve(ROOT, '.build');

const entries = {
  content: ['src/content/index.ts', 'InstagramCompanionContent'],
  background: ['src/background/index.ts', 'InstagramCompanionBackground'],
} as const;

export default defineConfig(({ mode }) => {
  const [entry, name] =
    entries[ENTRY as keyof typeof entries] ?? entries.content;
  return {
    resolve: {
      alias: {
        '@': resolve(ROOT, 'src'),
      },
    },
    define: {
      'process.env.NODE_ENV': JSON.stringify(mode),
    },
    build: {
      outDir: resolve(OUT, ENTRY),
      emptyOutDir: true,
      publicDir: false,
      lib: { entry: resolve(ROOT, entry), formats: ['iife' as const], name },
      rollupOptions: { output: { entryFileNames: 'index.js' } },
    },
  };
});
