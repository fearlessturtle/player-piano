import { defineConfig } from 'vite';

// The built site goes into docs/, which GitHub Pages can serve as it is.
// Relative addresses, so that it works in any folder.
export default defineConfig({ base: './', build: { outDir: 'docs', chunkSizeWarningLimit: 900, rolldownOptions: { output: { entryFileNames: 'assets/site.js', assetFileNames: (a) => (a.names?.[0]?.endsWith('.css') ? 'assets/site.css' : 'assets/[name]-[hash][extname]') } } } });
