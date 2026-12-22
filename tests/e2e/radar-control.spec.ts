import { expect, test, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'

const radar = (page: Page) => page.getByRole('navigation').getByRole('button', { name: 'Radar', exact: true }).click()

test('filtrar, descargar, volver a comparar y quitar con cinco segundos para deshacer', async ({ page }) => {
  await page.goto('/app/')
  await page.getByRole('button', { name: 'Escribir los precios a mano' }).click()
  for (const letra of ['A', 'B']) {
    const grupo = page.getByRole('group', { name: 'Producto ' + letra, exact: true })
    await grupo.getByLabel('Nombre').fill('Grano ficticio ' + letra)
    await grupo.getByLabel('Precio del cartel').fill(letra === 'A' ? '2' : '3')
    await grupo.getByRole('button', { name: '500 g' }).click()
  }
  await page.getByLabel('Categoría de la comparación').selectOption('despensa')
  await page.getByRole('button', { name: 'Guardar comparación' }).click()
  await expect(page.getByText('Comparación guardada.')).toBeVisible()
  await radar(page)
  const filtro = page.getByLabel('Categoría del historial')
  const volver = page.getByRole('button', { name: /Volver a comparar Grano/ })
  await filtro.selectOption('limpieza')
  await expect(volver).toHaveCount(0)
  await filtro.selectOption('despensa')
  await expect(volver).toBeVisible()
  const descarga = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Descargar CSV' }).click()
  expect(await readFile(await (await descarga).path(), 'utf8')).toContain('Grano ficticio A,2,500,Grano ficticio B,3,500')
  await volver.click()
  await expect(page.getByLabel('Categoría de la comparación')).toHaveValue('despensa')
  await expect(page.locator('[name="productA.product_name"]')).toHaveValue('Grano ficticio A')
  await expect(page.locator('[name="productB.quantity"]')).toHaveValue('500')
  await radar(page)
  const quitar = page.getByRole('button', { name: /Quitar Grano/ })
  await quitar.click()
  await expect(volver).toHaveCount(0)
  await page.getByRole('button', { name: 'Deshacer' }).click()
  await expect(volver).toBeVisible()
  await quitar.click()
  await expect(page.getByRole('button', { name: 'Deshacer' })).toBeHidden({ timeout: 8000 })
  await page.reload()
  await radar(page)
  await expect(page.getByText('Aquí verás las comparaciones que guardes.')).toBeVisible()
})

test('retirar solo el reporte pendiente y advertir sobre el precio de hace 17 días', async ({ page }) => {
  await page.addInitScript(() => {
    const fecha = new Date(Date.now() - 17 * 86400000).toISOString()
    if (!localStorage.getItem('rinde:mock:v1')) localStorage.setItem('rinde:mock:v1', JSON.stringify({
      scans: [], alerts: [{
        id: 'prueba', product_name: 'Arroz ficticio', store_name: 'Mercado de prueba', category: 'despensa',
        status: 'verificado', alert_type: 'oferta_real', description: 'Precio de prueba', created_at: fecha, verified_at: fecha,
      }],
    }))
  })
  await page.goto('/app/')
  await radar(page)
  await expect(page.getByRole('article').filter({ hasText: 'Arroz ficticio' })).toContainText('Precio de hace más de 15 días, verifica en percha')
  await page.getByLabel('Producto', { exact: true }).fill('Harina ficticia')
  await page.getByLabel('Descripción').fill('El paquete grande cuesta más por kilo.')
  await page.getByRole('button', { name: 'Enviar reporte' }).click()
  const retirar = page.getByRole('button', { name: /Retirar reporte de Harina/ })
  await retirar.click()
  await page.getByRole('button', { name: 'Sí, retirar' }).click()
  await expect(page.getByText('Retiraste el reporte.')).toBeVisible()
  await page.reload()
  await radar(page)
  await page.getByLabel('Simular vista de inspector').check()
  await expect(page.getByText('Arroz ficticio', { exact: true }).first()).toBeVisible()
  await expect(page.getByText('Harina ficticia')).toHaveCount(0)
  await expect(retirar).toHaveCount(0)
})
