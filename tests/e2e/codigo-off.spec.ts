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

test('un precio nuevo de 500 g no cambia el precio del código de 250 g', async ({ page }) => {
  const comunes = { nombre: 'Avena ficticia', nombreNormalizado: 'avena ficticia', unidad: 'g', fecha: '2024-01-01T12:00:00Z' }
  await page.addInitScript(registros => {
    const clave = 'rinde:codigos:v1'
    if (!localStorage.getItem(clave)) localStorage.setItem(clave, JSON.stringify(registros))
  }, [
    { ...comunes, codigo: '96385074', cantidad: 250, ultimoPrecio: 1.15 },
    { ...comunes, codigo: '7861234567898', cantidad: 500, ultimoPrecio: 2.1 },
  ])
  await page.goto('/app/')
  await page.getByRole('button', { name: 'Escribir los precios a mano' }).click()
  const a = page.getByRole('group', { name: 'Producto A', exact: true })
  const b = page.getByRole('group', { name: 'Producto B', exact: true })
  for (const [lado, nombre, precio] of [[a, 'Avena ficticia', '2,65'], [b, 'Otro producto', '3,00']] as const) {
    await lado.getByLabel('Nombre').fill(nombre)
    await lado.getByLabel('Precio del cartel').fill(precio)
    await lado.getByRole('button', { name: '500 g' }).click()
  }
  await page.getByRole('button', { name: 'Guardar comparación' }).click()
  await expect(page.getByText('Comparación guardada.', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Volver al Escáner' }).click()
  await page.getByRole('button', { name: 'Leer código de barras' }).click()
  const zona = page.getByRole('region', { name: 'Código de barras' })
  for (const [codigo, cantidad, precio] of [['96385074', '250', '$1,15'], ['7861234567898', '500', '$2,65']]) {
    await zona.getByLabel('Números del código').fill(codigo!)
    await zona.getByRole('button', { name: 'Buscar', exact: true }).click()
    await expect(zona.getByLabel('Cantidad')).toHaveValue(cantidad!)
    await expect(zona.getByText(precio!, { exact: true })).toBeVisible()
  }
})
