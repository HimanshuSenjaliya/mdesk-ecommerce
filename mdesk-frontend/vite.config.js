import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
// Local dev proxy. Production uses VITE_API_BASE to reach the deployed API.
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, proxy: { '/api': { target: 'http://localhost:4000', rewrite: p => p.replace(/^\/api/, '') } } }
});
