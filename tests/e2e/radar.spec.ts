import { expect, test } from '@playwright/test'

test('del escaneo al Radar y a la verificación sin conexión', async ({ page, context }) => {
  const products = [
    { product_name: 'Arroz Prueba A', price: 2.4, quantity: 200, unit: 'g' },
    { product_name: 'Arroz Prueba B', price: 3, quantity: 300, unit: 'g' },
  ].map((product) => ({ ...product, is_fake_offer_suspect: false, ai_notes: '' }))

  await page.route('**/api/gemini/scan', async (route) => {
    expect(route.request().postDataJSON().images[0].mimeType).toBe('image/jpeg')
    await route.fulfill({ json: { text: JSON.stringify({ products }) } })
  })
  await page.setContent('<h1>Etiqueta ficticia para probar el escáner</h1>')
  const image = await page.locator('h1').screenshot()
  await page.goto('/app/')
  await page.locator('input[type=file]').first().setInputFiles({
    name: 'etiqueta.png',
    mimeType: 'image/png',
    buffer: image,
  })
  await page.getByRole('button', { name: 'Comparar', exact: true }).click()
  await page.getByRole('button', { name: 'Corregir a mano' }).click()

  const productA = page.getByRole('group', { name: 'Producto A' })
  await expect(productA.getByLabel('Nombre')).toHaveValue('Arroz Prueba A')
  await productA.getByLabel('Precio del cartel (USD)').fill('3.00')
  await page.getByLabel('Categoría de la comparación').selectOption('despensa')
  await page.getByRole('button', { name: 'Guardar comparación' }).click()
  await expect(page.getByText('Comparación guardada.')).toBeVisible()

  await page.getByRole('button', { name: 'Radar', exact: true }).click()
  const ranking = page.getByRole('region', { name: 'Ranking de ahorro por categoría' })
  await expect(ranking.getByText('Despensa', { exact: true })).toBeVisible()
  await expect(ranking.getByText('33,3 % promedio')).toBeVisible()

  await context.setOffline(true)
  const weekly = page.getByRole('region', { name: 'Top de la semana' })
  const conteo = (etiqueta: string) => weekly.locator('dl > div').filter({ hasText: etiqueta }).locator('dd')
  const comprobarAvisos = async (enganos: string) => {
    await expect(conteo('Engaños y cobros')).toBeVisible()
    await expect(conteo('Engaños y cobros')).toHaveText(enganos)
    await expect(conteo('Traen menos')).toBeVisible()
    await expect(conteo('Traen menos')).toHaveText('2')
  }
  await comprobarAvisos('2')
  await page.getByLabel('Producto', { exact: true }).fill('Galletas Prueba')
  await page.getByLabel('Descripción').fill('El tamaño familiar sale más caro por gramo.')
  await page.getByRole('button', { name: 'Enviar reporte' }).click()
  await expect(page.getByText('Reporte recibido. Aparecerá en Radar si el equipo lo confirma.')).toBeVisible()
  await expect(weekly.getByText('Galletas Prueba')).toHaveCount(0)

  await page.getByRole('checkbox', { name: 'Simular vista de inspector' }).check()
  await page.getByRole('button', { name: 'Verificar reporte' }).click()
  await expect(weekly.getByText('Galletas Prueba', { exact: true })).toBeVisible()
  await comprobarAvisos('3')
  await page.getByRole('button', { name: 'Escáner', exact: true }).click()
  await page.getByRole('button', { name: 'Radar', exact: true }).click()
  await expect(weekly.getByText('Galletas Prueba', { exact: true })).toBeVisible()
})
