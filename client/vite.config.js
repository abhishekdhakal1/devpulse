import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Backend target for the dev/preview proxy. Override with VITE_API_PROXY_TARGET if the server port changes.
const API_TARGET = process.env.VITE_API_PROXY_TARGET || 'http://localhost:5001';

// Shared /api proxy so both `vite` (5173) and `vite preview` (4173) reach the Express server.
const apiProxy = {
  '/api': {
    target: API_TARGET,
    changeOrigin: true,
  },
};

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: 'localhost',
    port: 5173,
    strictPort: true,
    proxy: apiProxy,
  },
  preview: {
    host: 'localhost',
    port: 4173,
    proxy: apiProxy,
  },
});
