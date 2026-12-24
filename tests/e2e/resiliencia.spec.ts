import { expect, test, type Page, type Route } from '@playwright/test'

/** Fallos del servicio de lectura simulados; etiquetas y productos 100 % ficticios. */
const ok = {
  text: JSON.stringify({
    products: [
      { product_name: 'Jabón Prueba 3 u', price: 3, quantity: 3, unit: 'unidades', is_fake_offer_suspect: false, ai_notes: '' },
      { product_name: 'Jabón Prueba 4 u', price: 3.6, quantity: 4, unit: 'unidades', is_fake_offer_suspect: false, ai_notes: '' },
    ],
  }),
}

async function cargarFotos(page: Page) {
  await page.setContent('<h1>Etiqueta ficticia</h1>')
  const buffer = await page.locator('h1').screenshot()
  await page.goto('/app/')
  await page.getByRole('button', { name: /Usar dos fotos/ }).click()
  for (const slot of ['A', 'B']) {
    await page.getByLabel(`Tomar foto del producto ${slot}`).setInputFiles({ name: `${slot}.png`, mimeType: 'image/png', buffer })
  }
}

/** La primera llamada falla como se indique; las siguientes responden bien. */
async function fallarUnaVez(page: Page, fallar: (route: Route) => Promise<void>) {
  let llamadas = 0
  await page.route('**/api/gemini/scan', async (route) => (llamadas++ === 0 ? fallar(route) : route.fulfill({ json: ok })))
}

const casos: [string, (route: Route) => Promise<void>, RegExp][] = [
  ['429 (servicio saturado)', (r) => r.fulfill({ status: 429, json: {} }), /muchas lecturas/],
  ['503 (servicio caído)', (r) => r.fulfill({ status: 503, json: {} }), /no responde ahora/],
  ['sin red', (r) => r.abort('internetdisconnected'), /No hay internet para leer la foto/],
]

for (const [nombre, fallar, mensaje] of casos) {
  test(`${nombre}: conserva las fotos y el reintento llega al veredicto`, async ({ page }) => {
    await fallarUnaVez(page, fallar)
    await cargarFotos(page)
    await page.getByRole('button', { name: 'Comparar', exact: true }).click()

    await expect(page.getByRole('alert')).toContainText(mensaje)
    await expect(page.getByRole('button', { name: 'Corregir a mano' })).toBeVisible()
    await page.getByRole('button', { name: 'Reintentar con las mismas fotos' }).click()
    await expect(page.getByRole('button', { name: 'Agregar a mi lista' })).toBeVisible()
    await expect(page.getByRole('alert')).toHaveCount(0)
  })
}

test('una respuesta tardía no reaparece tras salir de la pantalla', async ({ page }) => {
  await page.route('**/api/gemini/scan', async (route) => {
    await new Promise((r) => setTimeout(r, 1500))
    await route.fulfill({ json: ok }).catch(() => undefined)
  })
  await cargarFotos(page)
  await page.getByRole('button', { name: 'Comparar', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Leyendo etiquetas…' })).toBeVisible()

  const nav = page.getByRole('navigation', { name: 'Secciones de Rinde' })
  await page.getByRole('button', { name: 'Escribir los precios a mano' }).click()
  await expect(page.getByRole('heading', { name: 'Comparar productos' })).toBeVisible()
  await nav.getByRole('button', { name: 'Escáner', exact: true }).click()
  await page.waitForTimeout(2000)

  const duelo = page.locator('section').filter({ has: page.getByRole('heading', { name: 'Comparar con fotos' }) })
  await expect(duelo.getByText(/te ahorras/)).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Comparar', exact: true })).toBeDisabled()
})

for (const [status, mensaje] of [[400, /No se pudo abrir esa foto/], [413, /pesan demasiado/]] as const) {
  test(`foto rechazada (${status}): explica el motivo, no ofrece reintentar y lleva al ajuste manual`, async ({ page }) => {
    await page.route('**/api/gemini/scan', (route) => route.fulfill({ status, json: { error: 'rechazada' } }))
    await cargarFotos(page)
    await page.getByRole('button', { name: 'Comparar', exact: true }).click()

    await expect(page.getByRole('alert')).toContainText(mensaje)
    await expect(page.getByRole('button', { name: 'Reintentar con las mismas fotos' })).toHaveCount(0)
    await page.getByRole('button', { name: 'Corregir a mano' }).click()
    await expect(page.getByRole('heading', { name: 'Comparar productos' })).toBeVisible()
  })
}
