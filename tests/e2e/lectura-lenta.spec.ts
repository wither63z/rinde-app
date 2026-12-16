import { expect, test, type Page } from '@playwright/test'

/** Fricciones del informe de perfiles simulados (15/12): lectura lenta y fallo con mala conexión. */
async function fotoFicticia(page: Page) {
  await page.setContent('<h1>Etiqueta ficticia</h1>')
  return page.locator('h1').screenshot()
}

test('lectura lenta: el estado sale junto a Comparar y a los 8 s ofrece seguir a mano', async ({ page }) => {
  await page.route('**/api/gemini/scan', async (r) => { await new Promise((ok) => setTimeout(ok, 15_000)); await r.abort('timedout') })
  const imagen = await fotoFicticia(page)
  await page.goto('/app/')
  await page.getByLabel('Tomar foto de los dos productos juntos').setInputFiles({ name: 'f.png', mimeType: 'image/png', buffer: imagen })
  await page.getByRole('button', { name: 'Comparar', exact: true }).click()
  await expect(page.getByText('Leyendo las etiquetas…')).toBeInViewport()
  const seguir = page.getByRole('button', { name: 'Seguir a mano' })
  await expect(seguir).toBeVisible({ timeout: 10_000 })
  await seguir.click()
  await expect(page.getByRole('group', { name: 'Producto A' })).toBeVisible()
})

test('fallo de lectura: el motivo y «Corregir a mano» quedan en pantalla sin buscarlos', async ({ page }) => {
  await page.route('**/api/gemini/scan', (r) => r.abort('internetdisconnected'))
  const imagen = await fotoFicticia(page)
  await page.goto('/app/')
  await page.getByLabel('Tomar foto de los dos productos juntos').setInputFiles({ name: 'f.png', mimeType: 'image/png', buffer: imagen })
  await page.getByRole('button', { name: 'Comparar', exact: true }).click()
  await expect(page.getByRole('alert').first()).toBeInViewport()
  await expect(page.getByRole('button', { name: 'Corregir a mano' })).toBeInViewport()
})

test('volver de Cuenta deja el Escáner arriba, con la foto a la vista', async ({ page }) => {
  await page.goto('/app/')
  const nav = page.getByRole('navigation')
  await nav.getByRole('button', { name: 'Cuenta', exact: true }).click()
  await page.mouse.wheel(0, 2000)
  await nav.getByRole('button', { name: 'Escáner', exact: true }).click()
  await page.waitForFunction(() => window.scrollY === 0, null, { timeout: 2_000 })
  await expect(page.getByRole('heading', { level: 1 }).first()).toBeInViewport()
})

test('la foto se puede tomar con la cámara o elegir de la galería', async ({ page }) => {
  await page.goto('/app/')
  await expect(page.getByLabel('Tomar foto de los dos productos juntos')).toHaveAttribute('capture', 'environment')
  const galeria = page.getByLabel('Elegir de la galería la foto de los dos productos juntos')
  await expect(galeria).not.toHaveAttribute('capture')
  await page.setContent('<h1>Etiqueta ficticia</h1>')
  const buffer = await page.locator('h1').screenshot()
  await page.goto('/app/')
  await galeria.setInputFiles({ name: 'g.png', mimeType: 'image/png', buffer })
  await expect(page.getByRole('img', { name: 'Foto de los dos productos juntos' })).toBeVisible()
})
