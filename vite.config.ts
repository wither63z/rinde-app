import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'
import { loadEnv } from 'vite'
import { defineConfig } from 'vitest/config'
import { createGeminiHandler } from './server/gemini.ts'

export default defineConfig(({ command, mode, isPreview }) => {
  const env = loadEnv(mode, process.cwd(), 'GEMINI_')
  const publicKeys = ['USE_MOCK', 'SUPABASE_URL', 'SUPABASE_ANON_KEY', 'GEMINI_ENDPOINT', 'CLERK_PUBLISHABLE_KEY']
  const legacy = loadEnv(mode, process.cwd(), 'VITE_')
  const publicEnv = Object.fromEntries(publicKeys.map(key => [
    `process.env.EXPO_PUBLIC_${key}`, JSON.stringify(legacy[`VITE_${key}`] ?? ''),
  ]))
  const localGemini = command === 'serve' && !isPreview
  const apiKey = env.GEMINI_API_KEY?.trim() ?? ''

  return {
    envPrefix: ['VITE_USE_MOCK', 'VITE_SUPABASE_URL', 'VITE_SUPABASE_ANON_KEY', 'VITE_GEMINI_ENDPOINT', 'VITE_CLERK_PUBLISHABLE_KEY'],
    define: { ...publicEnv, __RINDE_GEMINI_ENABLED__: JSON.stringify(localGemini && Boolean(apiKey)) },
    plugins: [
      react(),
      {
        // Igual que metro.config.js: en las pantallas, Clerk se resuelve a sus huecos diferidos.
        name: 'rinde-clerk-diferido',
        enforce: 'pre',
        resolveId(id, origen) {
          const pantalla = origen && /\/src\/(pages|components)\//.test(origen.replaceAll('\\', '/'))
          return id === '@clerk/react' && pantalla ? resolve(import.meta.dirname, 'src/features/sesion/clerkDiferido.tsx') : null
        },
      },
      tailwindcss(),
      {
        name: 'rinde-local-gemini',
        configureServer(server) {
          server.middlewares.use('/api/gemini/scan', createGeminiHandler(apiKey, env.GEMINI_MODEL || 'gemini-3.5-flash-lite'))
        },
      },
    ],
    build: {
      rollupOptions: {
        // Landing en / (lo primero que se abre) y app en /app/
        input: { landing: resolve(import.meta.dirname, 'index.html'), app: resolve(import.meta.dirname, 'app/index.html') },
      },
    },
    test: {
      environment: 'node',
      include: ['src/**/*.test.ts', 'worker/**/*.test.ts', 'server/**/*.test.ts'],
    },
  }
})
