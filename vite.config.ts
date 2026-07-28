import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import legacy from '@vitejs/plugin-legacy';
import { VitePWA } from 'vite-plugin-pwa';
// import mkcert from 'vite-plugin-mkcert';
import tailwindcss from 'tailwindcss';
import autoprefixer from 'autoprefixer';
import fs from 'fs';
import path from 'path';

let backendProtocol = 'http';
try {
  const keyPath = path.join(__dirname, "../digital twin/portal/certificates/localhost-key.pem");
  const certPath = path.join(__dirname, "../digital twin/portal/certificates/localhost.pem");
  if (fs.existsSync(keyPath) && fs.existsSync(certPath)) {
    fs.readFileSync(keyPath);
    fs.readFileSync(certPath);
    backendProtocol = 'https';
  }
} catch (e) {
  // If reading fails, fall back to HTTP, exactly like server.js
}

export default defineConfig({
  plugins: [
    react(),
    legacy({
      targets: ['defaults', 'not IE 11']
    }),
    // ...(process.env.NODE_ENV !== 'production' ? [mkcert({
    //  hosts: ['localhost', 'test.aetheriatechnologies.com', 'attendance.aetheriatechnologies.com']
    // })] : []),
    VitePWA({
      strategies: 'injectManifest',
      srcDir: 'public',
      filename: 'sw.js',
      registerType: 'autoUpdate',
      includeAssets: ['favicon.png', 'offline.html'],
      injectManifest: {
        maximumFileSizeToCacheInBytes: 5000000,
      },
      manifest: {
        name: 'Aetheria Presence Attendance',
        short_name: 'Aetheria App',
        description: 'Commercial Grade Attendance & Tracking System',
        theme_color: '#005AAC',
        background_color: '#ffffff',
        start_url: '/',
        display: 'standalone',
        orientation: 'portrait',
        icons: [
          {
            src: '/pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: '/pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png'
          },
          {
            src: '/pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable'
          }
        ]
      },
      devOptions: {
        enabled: false
      },
    })
  ],
  css: {
    postcss: {
      plugins: [
        tailwindcss,
        autoprefixer,
      ],
    },
  },
  server: {
    host: true, // Listen on all addresses
    allowedHosts: ['test.aetheriatechnologies.com', 'attendance.aetheriatechnologies.com'],
    https: true,
    hmr: true,
    proxy: {
      '/api': {
        target: `${backendProtocol}://127.0.0.1:3001`, // Local Backend
        changeOrigin: true,
        secure: false,
      },
      '/assets-proxy': {
        target: 'https://aetheriatechnologies.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/assets-proxy/, '')
      }
    },
  },
  preview: {
    host: true,
    port: 5174,
    https: true,
    proxy: {
      '/api': {
        target: 'https://localhost:3001',
        changeOrigin: true,
        secure: false,
      },
    },
  }
});
