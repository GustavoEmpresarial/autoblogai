import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  root: path.join(__dirname, 'src/client'),
  build: {
    outDir: path.join(__dirname, 'dist/client'),
    emptyOutDir: true,
  },
  server: {
    port: 5000,
    proxy: {
      '/api': 'http://127.0.0.1:5001',
    },
  },
});
