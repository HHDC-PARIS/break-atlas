import react from '@vitejs/plugin-react';
import { defineConfig, type ProxyOptions } from 'vite';

function createTileProxy(target: string, prefix: string): ProxyOptions {
  const re = new RegExp(`^${prefix}`);
  return {
    target,
    changeOrigin: true,
    rewrite: (p) => p.replace(re, ''),
    configure: (proxy) => {
      proxy.on('proxyReq', (proxyReq) => {
        // Strip browser preview Referer/Origin so Google Maps & Carto never 403 proxy requests
        proxyReq.removeHeader('referer');
        proxyReq.removeHeader('origin');
        proxyReq.setHeader(
          'user-agent',
          'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36'
        );
      });
    },
  };
}

const TILE_PROXIES: Record<string, ProxyOptions> = {
  '/gmaps-tiles': createTileProxy('https://mt0.google.com', '/gmaps-tiles'),
  '/carto-tiles': createTileProxy('https://a.basemaps.cartocdn.com', '/carto-tiles'),
};

// https://vite.dev/config/
export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    allowedHosts: true,
    proxy: TILE_PROXIES,
  },
  preview: {
    allowedHosts: true,
    proxy: TILE_PROXIES,
  },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'vendor-firebase', test: /node_modules[\\/]firebase|@firebase/ },
            { name: 'vendor-leaflet', test: /node_modules[\\/]leaflet/ },
            { name: 'vendor-react', test: /node_modules[\\/](react|react-dom|lucide-react)/ },
          ],
        },
      },
    },
  },
});
