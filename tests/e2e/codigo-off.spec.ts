import { expect, test } from '@playwright/test'

/** Open Food Facts simulado: el código nuevo trae nombre y cantidad, nunca el precio. Datos ficticios. */
test('código nuevo: Open Food Facts completa nombre y cantidad, el precio queda vacío', async ({ page }) => {
  await page.route('https://world.openfoodfacts.org/api/v2/product/**', (r) => r.fulfill({
    json: { status: 1, product: { product_name_es: 'Galletas Ficticias', brands: 'Marca Demo', quantity: '400 g', product_quantity: 400, product_quantity_unit: 'g' } },
  }))
  await page.goto('/app/')
  await page.getByRole('button', { name: 'Leer código de barras' }).click()
  const zona = page.getByRole('region', { name: 'Código de barras' })
  await zona.getByLabel('Números del código').fill('7861234567898')
  await zona.getByRole('button', { name: 'Buscar', exact: true }).click()

  await expect(zona.getByText('Datos de Open Food Facts · falta el precio de percha')).toBeVisible()
  await expect(zona.getByLabel('Producto', { exact: true })).toHaveValue(/Galletas Ficticias/)
  await expect(zona.getByLabel('Cantidad')).toHaveValue('400')
  await expect(zona.getByLabel('Precio en percha hoy (USD)')).toHaveValue('')
})

test('Open Food Facts sin el producto: el formulario queda para escribirlo a mano', async ({ page }) => {
  await page.route('https://world.openfoodfacts.org/api/v2/product/**', (r) => r.fulfill({ status: 404, json: { status: 0 } }))
  await page.goto('/app/')
  await page.getByRole('button', { name: 'Leer código de barras' }).click()
  const zona = page.getByRole('region', { name: 'Código de barras' })
  await zona.getByLabel('Números del código').fill('7861234567898')
  await zona.getByRole('button', { name: 'Buscar', exact: true }).click()
  await expect(zona.getByLabel('Producto', { exact: true })).toHaveValue('')
  await expect(zona.getByText('Datos de Open Food Facts')).toHaveCount(0)
})
