import { defineConfig, devices } from '@playwright/test'

const url = 'http://127.0.0.1:4175'
const useSystemChrome = process.env.RINDE_E2E_BROWSER === 'chrome'

export default defineConfig({
  testDir: 'tests/e2e',
  use: {
    ...devices['Pixel 7'],
    baseURL: url,
    channel: useSystemChrome ? 'chrome' : undefined,
    // La bienvenida ya vista (su prueba la borra) y sin service worker: page.route debe ver cada petición.
    storageState: 'tests/e2e/estado-inicial.json',
    serviceWorkers: 'block',
  },
  webServer: {
    command: 'npm run expo:export -- --pruebas && npx expo serve dist-expo --port 4175',
    url,
    reuseExistingServer: false,
    timeout: 180_000,
    env: {
      EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY: '',
      EXPO_PUBLIC_GEMINI_ENDPOINT: '/api/gemini/scan',
      EXPO_PUBLIC_SUPABASE_URL: '',
      EXPO_PUBLIC_SUPABASE_ANON_KEY: '',
      EXPO_PUBLIC_USE_MOCK: 'true',
    },
  },
})
