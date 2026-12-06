import { defineConfig, devices } from '@playwright/test'

const url = 'http://127.0.0.1:4175'
const useSystemChrome = process.env.RINDE_E2E_BROWSER === 'chrome'

export default defineConfig({
  testDir: 'tests/e2e',
  use: {
    ...devices['Pixel 7'],
    baseURL: url,
    channel: useSystemChrome ? 'chrome' : undefined,
  },
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1 --port 4175 --strictPort',
    url,
    reuseExistingServer: false,
    env: {
      GEMINI_API_KEY: 'rinde-e2e-placeholder',
      VITE_GEMINI_ENDPOINT: '',
      VITE_SUPABASE_URL: '',
      VITE_SUPABASE_ANON_KEY: '',
      VITE_USE_MOCK: 'true',
    },
  },
})
