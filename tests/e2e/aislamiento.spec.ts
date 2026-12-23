import { expect, test, type Page } from '@playwright/test'

/** Si una pieza falla, el resto de la app sigue. Los fallos son provocados y los datos, ficticios. */
const ir = (page: Page, nombre: string) =>
  page.getByRole('navigation', { name: 'Secciones de Rinde' }).getByRole('button', { name: nombre }).click()

test('si falla el estado de conexión, el encabezado, el Escáner y la barra siguen', async ({ page }) => {
  await page.addInitScript(() => {
    const original = window.matchMedia.bind(window)
    window.matchMedia = (q) => { if (q.includes('standalone')) throw new Error('fallo provocado'); return original(q) }
  })
  await page.goto('/app/')
  await expect(page.getByRole('heading', { name: 'Comparar con fotos' })).toBeVisible()
  await expect(page.getByRole('banner').getByText('Listo')).toHaveCount(0)
  await expect(page.getByRole('navigation', { name: 'Secciones de Rinde' })).toBeVisible()
})

test('un historial dañado no deja la app en blanco y conserva lo que se entiende', async ({ page }) => {
  await page.addInitScript(() => {
    const p = { product_name: 'Arroz ficticio', price: 1, quantity: 500, unit: 'g' }
    localStorage.setItem('rinde:mock:v1', JSON.stringify({ alerts: 'dañado', scans: [{ id: 'roto' },
      { id: 'sano', created_at: new Date().toISOString(), product_a: p, product_b: { ...p, price: 2 }, unit: 'g', winner: 'A', savings_percent: 50, source: 'manual' }] }))
  })
  await page.goto('/app/')
  await expect(page.getByRole('heading', { name: 'Comparar con fotos' })).toBeVisible()
  await ir(page, 'Radar')
  await expect(page.getByRole('region', { name: 'Historial de comparaciones' }).getByRole('article')).toHaveCount(1)
})

test('si no se descarga el Radar, «Intentar de nuevo» lo recupera al volver el archivo', async ({ page }) => {
  let cortar = true
  await page.route(/SavingsRadar-[^/]*\.js/, (r) => (cortar ? r.abort() : r.continue()))
  await page.goto('/app/')
  await ir(page, 'Radar')
  await expect(page.getByRole('heading', { name: 'Algo falló en el Radar' })).toBeVisible()
  await ir(page, 'Cuenta')
  await expect(page.getByRole('heading', { name: 'Estado del servicio' })).toBeVisible()
  await ir(page, 'Radar')
  cortar = false
  await page.getByRole('button', { name: 'Intentar de nuevo' }).click()
  await expect(page.getByRole('heading', { name: 'Comparar con fotos' })).toBeVisible()
  await ir(page, 'Radar')
  await expect(page.getByRole('heading', { name: 'Radar', exact: true })).toBeVisible()
})
