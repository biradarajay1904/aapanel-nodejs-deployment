import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Build output goes to dist/ (aaPanel "Running directory" = /dist).
// The deploy script builds into dist_new first with: npm run build -- --outDir dist_new
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
  server: {
    port: 5173,
  },
});
