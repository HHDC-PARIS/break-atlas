import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    allowedHosts: true,
    proxy: {
      '/gmaps-tiles': {
        target: 'https://mt0.google.com',
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/gmaps-tiles/, ''),
      },
      '/osm-tiles': {
        target: 'https://tile.openstreetmap.org',
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/osm-tiles/, ''),
      },
    },
  },
  preview: {
    allowedHosts: true,
    proxy: {
      '/gmaps-tiles': {
        target: 'https://mt0.google.com',
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/gmaps-tiles/, ''),
      },
      '/osm-tiles': {
        target: 'https://tile.openstreetmap.org',
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/osm-tiles/, ''),
      },
    },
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
