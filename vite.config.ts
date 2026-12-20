import { defineConfig } from 'vite';

export default defineConfig({
  preview: { allowedHosts: true },
  build: { rollupOptions: { output: { manualChunks: { three: ['three'] } } } },
});
