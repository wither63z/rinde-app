import { expect, test } from '@playwright/test'

// Datos 100 % ficticios: dos reportes verificados del mismo producto y local, escritos distinto.
const hace = (h: number) => new Date(Date.now() - h * 3_600_000).toISOString()
const alerta = (id: string, product_name: string, horas: number) => ({
  id, product_name, store_name: 'Mercado Demo', category: 'despensa', alert_type: 'oferta_real', status: 'verificado',
  description: 'Precio de prueba en percha.', created_at: hace(horas), verified_at: hace(horas - 1),
})

test('reportes repetidos: una tarjeta confirmada, aviso al reportar y «Ya no es así» con deshacer', async ({ page }) => {
  await page.route('**/api/gemini/boletin', (r) => r.fulfill({ status: 502, json: { error: 'sin boletín' } }))
  await page.addInitScript(([a, b]) => {
    if (!localStorage.getItem('rinde:mock:v1')) localStorage.setItem('rinde:mock:v1', JSON.stringify({ scans: [], alerts: [a, b] }))
  }, [alerta('d1', 'Arroz Ficticio 1 kg', 30), alerta('d2', 'arroz ficticio 1000 g', 5)])
  await page.goto('/app/')
  await page.getByRole('navigation', { name: 'Secciones de Rinde' }).getByRole('button', { name: /Radar$/ }).click()

  const muro = page.getByRole('region', { name: /Muro/ })
  const tarjetas = muro.getByRole('article').filter({ hasText: /arroz ficticio/i })
  await expect(tarjetas).toHaveCount(1)
  await expect(tarjetas.getByText('Confirmado por 2 personas')).toBeVisible()

  await page.getByLabel('Producto', { exact: true }).fill('Arroz ficticio 1kg')
  await page.getByLabel('Tienda (opcional)').fill('mercado demo')
  await page.getByLabel('Tipo de reporte').selectOption('oferta_real')
  await expect(page.getByText('Ya hay un reporte parecido')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Confirmar que sigue igual' })).toBeVisible()

  await tarjetas.getByRole('button', { name: /Ya no es así/ }).click()
  await expect(muro.getByRole('article').filter({ hasText: /arroz ficticio/i })).toHaveCount(0)
  await page.getByRole('button', { name: 'Deshacer' }).click()
  await expect(muro.getByRole('article').filter({ hasText: /arroz ficticio/i })).toHaveCount(1)
})
