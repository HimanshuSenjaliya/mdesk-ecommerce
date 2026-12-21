import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
// Proxy /api -> backend, so login cookies work without CORS setup.
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, proxy: { '/api': { target: 'http://localhost:4000', rewrite: p => p.replace(/^\/api/, '') } } }
});
