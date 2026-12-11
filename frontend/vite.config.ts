import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const apiProxy = {
  target: 'http://127.0.0.1:8000',
  bypass(req: { headers: { accept?: string } }) {
    // Let browser page navigations/refreshes fall back to Vite SPA index.html
    if (req.headers.accept?.includes('text/html')) {
      return '/index.html';
    }
  },
};

const proxyRoutes = {
  '/auth': apiProxy,
  '/learning': apiProxy,
  '/dashboard': apiProxy,
  '/users': apiProxy,
  '/experiments': apiProxy,
  '/tutor': apiProxy,
  '/projects': apiProxy,
  '/code': apiProxy,
  '/coding': apiProxy,
  '/documents': apiProxy,
  '/assessments': apiProxy,
  '/research': apiProxy,
  '/health': apiProxy,
};

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    allowedHosts: true,
    proxy: proxyRoutes,
  },
  preview: {
    host: '0.0.0.0',
    port: 5174,
    allowedHosts: true,
    proxy: proxyRoutes,
  },
})
