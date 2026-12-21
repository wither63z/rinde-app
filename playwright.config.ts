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
  // El mock local no provoca errores de red. Vite permite probar la cola con el adaptador real y HTTP simulado.
  webServer: [{
    command: 'npm run dev:vite -- --host 127.0.0.1 --port 4176 --strictPort',
    url: 'http://127.0.0.1:4176/app/',
    gracefulShutdown: { signal: 'SIGINT', timeout: 5000 },
    env: {
      VITE_USE_MOCK: 'false',
      VITE_SUPABASE_URL: 'http://127.0.0.1:4176',
      VITE_SUPABASE_ANON_KEY: 'prueba-local-ficticia',
      VITE_CLERK_PUBLISHABLE_KEY: '',
      VITE_GEMINI_ENDPOINT: '',
    },
  }, {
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
  }],
})
