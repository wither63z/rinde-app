import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'
import { loadEnv } from 'vite'
import { defineConfig } from 'vitest/config'
import { createGeminiHandler } from './server/gemini.ts'

export default defineConfig(({ command, mode, isPreview }) => {
  const env = loadEnv(mode, process.cwd(), 'GEMINI_')
  const localGemini = command === 'serve' && !isPreview
  const apiKey = env.GEMINI_API_KEY?.trim() ?? ''

  return {
    envPrefix: ['VITE_USE_MOCK', 'VITE_SUPABASE_URL', 'VITE_SUPABASE_ANON_KEY', 'VITE_GEMINI_ENDPOINT'],
    define: { __RINDE_GEMINI_ENABLED__: JSON.stringify(localGemini && Boolean(apiKey)) },
    plugins: [
      react(),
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
        // App en / y landing en /landing/
        input: { app: resolve(import.meta.dirname, 'index.html'), landing: resolve(import.meta.dirname, 'landing/index.html') },
      },
    },
    test: {
      environment: 'node',
      include: ['src/**/*.test.ts', 'worker/**/*.test.ts', 'server/**/*.test.ts'],
    },
  }
})
