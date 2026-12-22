import { defineConfig, devices } from '@playwright/test'

// Testa o app já "construído" (como vai rodar no celular), pois o modo offline só existe nele.
export default defineConfig({
  testDir: './e2e',
  webServer: {
    command: 'npm run build && npx vite preview --port 4173',
    url: 'http://localhost:4173',
    reuseExistingServer: false,
    timeout: 120_000,
  },
  use: { baseURL: 'http://localhost:4173', ...devices['Pixel 7'] },
})
