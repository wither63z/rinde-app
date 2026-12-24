import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { createServer, type ViteDevServer } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { resolve } from 'node:path'

const appConfig = JSON.parse(readFileSync(new URL('../../app.json', import.meta.url), 'utf8')) as { expo: { version: string } }

let servidor: ViteDevServer
let url: string

test.beforeAll(async () => {
  servidor = await createServer({
    configFile: false,
    plugins: [react(), tailwindcss()],
    resolve: { alias: { '@clerk/react': resolve('src/features/sesion/clerkDiferido.tsx') } },
    define: {
      'process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY': '""',
      'process.env.EXPO_PUBLIC_SUPABASE_URL': '""',
      'process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY': '""',
      'process.env.EXPO_PUBLIC_GEMINI_ENDPOINT': '""',
      'process.env.EXPO_PUBLIC_USE_MOCK': '"true"',
      __RINDE_GEMINI_ENABLED__: 'false',
    },
    server: { host: '127.0.0.1', port: 0 },
  })
  await servidor.listen()
  url = new URL('/tests/e2e/fixtures/perfil-cuenta.html', servidor.resolvedUrls?.local[0]).href
})

test.afterAll(async () => { await servidor?.close() })

test('Cuenta muestra el nombre y correo completos junto a un avatar fácil de tocar', async ({ page }) => {
  test.setTimeout(60_000)
  const nombre = 'Nombre Apellido Apellido de Prueba'
  const correo = 'correo.muy.largo.para.probar.el.ajuste.en.telefonos@example.test'
  await page.setViewportSize({ width: 402, height: 874 })
  await page.goto(url)
  const tarjeta = page.getByRole('region', { name: nombre })
  const avatar = tarjeta.getByRole('button', { name: 'Abrir menú de la cuenta' })
  const titulo = tarjeta.getByRole('heading', { name: nombre })
  const email = tarjeta.getByText(correo, { exact: true })
  const rol = tarjeta.getByText('Usuario', { exact: true })
  await expect(email).toBeVisible()
  await expect(page.getByText(`Rinde v${appConfig.expo.version}`, { exact: true })).toBeVisible()

  for (const width of [402, 320, 1024]) {
    await page.setViewportSize({ width, height: 874 })
    const [foto, identidad, papel] = await Promise.all([avatar.boundingBox(), titulo.boundingBox(), rol.boundingBox()])
    expect(foto?.width).toBeGreaterThanOrEqual(44)
    expect(foto?.height).toBeGreaterThanOrEqual(44)
    expect(identidad!.x - foto!.x - foto!.width).toBeLessThanOrEqual(16)
    expect(identidad!.x).toBeGreaterThanOrEqual(foto!.x + foto!.width)
    expect(papel!.x).toBe(identidad!.x)
    expect(await email.evaluate(el => el.scrollWidth <= el.clientWidth && getComputedStyle(el).overflowWrap === 'anywhere')).toBe(true)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
  }

  await page.evaluate(() => { document.documentElement.dataset.theme = 'dark'; document.documentElement.dataset.texto = 'grande' })
  await page.setViewportSize({ width: 320, height: 800 })
  await expect(email).toBeVisible()
  expect(await email.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
  await avatar.click()
  await expect(tarjeta.getByText('Menú de prueba abierto')).toBeVisible()
  await tarjeta.getByRole('button', { name: 'Cerrar sesión' }).click()
  await expect(tarjeta).toHaveCount(0)
})

test('el perfil nativo no reserva espacio para un avatar web y conserva Cerrar sesión', async ({ page }) => {
  test.setTimeout(60_000)
  await page.setViewportSize({ width: 320, height: 800 })
  await page.goto(url + '?native=1')
  const tarjeta = page.getByRole('region', { name: 'Nombre Apellido Apellido de Prueba' })
  await expect(tarjeta).toBeVisible()
  await expect(tarjeta.getByRole('button', { name: 'Abrir menú de la cuenta' })).toHaveCount(0)
  await tarjeta.getByRole('button', { name: 'Cerrar sesión' }).click()
  await expect(tarjeta).toHaveCount(0)
})
