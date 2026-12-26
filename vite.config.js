import { defineConfig } from 'vite';

// The built site goes into docs/, which GitHub Pages can serve as it is.
// Relative addresses, so that it works in any folder.
export default defineConfig({ base: './', build: { outDir: 'docs', chunkSizeWarningLimit: 900, rolldownOptions: { input: { site: 'index.html', quick: 'quick.html' }, output: { entryFileNames: 'assets/[name].js', chunkFileNames: 'assets/[name].js', assetFileNames: (a) => (a.names?.[0]?.endsWith('.css') ? 'assets/[name].css' : 'assets/[name]-[hash][extname]') } } } });
