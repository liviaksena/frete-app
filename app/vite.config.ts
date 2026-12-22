import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    // Transforma o site em app instalável e guarda os arquivos no celular para abrir sem internet.
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Fretes',
        short_name: 'Fretes',
        description: 'Registro de fretes por quinzena',
        lang: 'pt-BR',
        start_url: '/',
        display: 'standalone',
        background_color: '#f6f6f3',
        theme_color: '#1b6e3c',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
        ],
      },
    }),
  ],
})
