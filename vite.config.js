import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false,
      includeAssets: ['favicon.ico', 'favicon.png', 'icons/apple-touch-icon.png'],
      manifest: {
        name: 'Kaki Foward Intelligence Terminal',
        short_name: 'Kaki Foward',
        description: 'Berita segar 24 jam dari Malaysia, Asia dan dunia untuk content creator.',
        lang: 'ms',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        background_color: '#070B11',
        theme_color: '#0A111A',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      },
      workbox: {
        skipWaiting: true,
        clientsClaim: true,
        cleanupOutdatedCaches: true,
        // Hanya fail app disimpan untuk buka laju. Berita TIDAK disimpan di peranti
        // (peraturan 24 jam): data sentiasa diambil segar dari Apps Script.
        globPatterns: ['**/*.{js,css,html,png,svg,webmanifest}'],
        navigateFallback: '/index.html',
        runtimeCaching: [
          { urlPattern: ({ url }) => url.hostname.endsWith('google.com') || url.hostname.endsWith('googleusercontent.com'), handler: 'NetworkOnly' }
        ]
      }
    })
  ]
});
