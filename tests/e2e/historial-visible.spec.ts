import { expect, test, type Page } from '@playwright/test'

const productos = [
  { letra: 'A', nombre: 'Arroz Norte Ficticio', precio: '1,39', cantidad: '200' },
  { letra: 'B', nombre: 'Arroz Sur Ficticio', precio: '2,79', cantidad: '500' },
]

async function ir(page: Page, name: string) {
  await page.getByRole('navigation').getByRole('button', { name, exact: true }).click()
}

async function prepararComparacion(page: Page) {
  await ir(page, 'Escáner')
  await page.getByRole('button', { name: 'Escribir los precios a mano' }).click()
  for (const p of productos) {
    const grupo = page.getByRole('group', { name: `Producto ${p.letra}`, exact: true })
    await grupo.getByLabel('Nombre').fill(p.nombre)
    await grupo.getByLabel(/Precio.*USD/).fill(p.precio)
    await grupo.getByLabel('Cantidad').fill(p.cantidad)
  }
  await page.getByLabel('Categoría de la comparación').selectOption('despensa')
  await expect(page.getByRole('region', { name: 'Resultado' })).toContainText('Conviene B')
}

const vistas = [
  { width: 320, height: 720, grande: true },
  { width: 390, height: 844, grande: false },
  { width: 1440, height: 900, grande: false },
]

for (const vista of vistas) {
  test(`acceso real al historial desde guardar y Cuenta (${vista.width}${vista.grande ? ', texto grande' : ''})`, async ({ page }) => {
    await page.setViewportSize({ width: vista.width, height: vista.height })
    await page.goto('/app/')
    if (vista.grande) {
      await ir(page, 'Cuenta')
      await page.getByRole('switch', { name: /Texto grande/ }).click()
      await expect(page.locator('html')).toHaveAttribute('data-texto', 'grande')
    }
    await prepararComparacion(page)
    const acceso = page.getByRole('button', { name: 'Ver historial', exact: true })
    await expect(acceso).toHaveCount(0)
    await page.getByRole('button', { name: 'Guardar comparación' }).click()
    await expect(page.getByText('Comparación guardada.', { exact: true })).toBeVisible()
    await acceso.click()
    const historial = page.getByRole('region', { name: 'Historial de comparaciones' })
    const titulo = historial.getByRole('heading', { name: 'Historial de comparaciones' })
    await expect(titulo).toBeFocused()
    await expect(titulo).toBeInViewport()
    await expect.poll(async () => (await titulo.boundingBox())?.y ?? 999).toBeLessThan(80)
    const registro = historial.locator('article').filter({ hasText: productos[0]!.nombre })
    await expect(registro).toHaveCount(1)
    await expect(registro).toBeInViewport()
    await expect(registro).toContainText(productos[1]!.nombre)
    await expect(registro.getByRole('region', { name: 'Resultado' })).toContainText('Conviene B')
    await ir(page, 'Cuenta')
    await expect(acceso).toBeVisible()
    await expect(acceso).toBeInViewport()
    await acceso.focus()
    await acceso.press('Enter')
    await expect(titulo).toBeFocused()
    await expect(registro).toHaveCount(1)
    await registro.getByRole('button', { name: /Volver a comparar/ }).click()
    for (const p of productos) {
      const grupo = page.getByRole('group', { name: `Producto ${p.letra}`, exact: true })
      await expect(grupo.getByLabel('Nombre')).toHaveValue(p.nombre)
      await expect(grupo.getByLabel('Cantidad')).toHaveValue(p.cantidad)
    }
    await expect(page.getByLabel('Categoría de la comparación')).toHaveValue('despensa')
    await ir(page, 'Radar')
    await expect(titulo).not.toBeFocused()
    await expect(registro).toHaveCount(1)
  })
}

test('Cuenta abre el historial vacío sin inventar registros', async ({ page }) => {
  await page.goto('/app/')
  await ir(page, 'Cuenta')
  await page.getByRole('button', { name: 'Ver historial', exact: true }).click()
  const historial = page.getByRole('region', { name: 'Historial de comparaciones' })
  await expect(historial.getByRole('heading')).toBeFocused()
  await expect(historial).toContainText('Aquí verás las comparaciones que guardes.')
  await expect(historial.locator('article')).toHaveCount(0)
})

test('un guardado rechazado no muestra el acceso de éxito', async ({ page }) => {
  await page.goto('/app/')
  await prepararComparacion(page)
  await page.evaluate(() => {
    const escribir = Storage.prototype.setItem
    Storage.prototype.setItem = function (key, value) {
      if (key === 'rinde:mock:v1') throw new DOMException('Sin espacio', 'QuotaExceededError')
      escribir.call(this, key, value)
    }
  })
  await page.getByRole('button', { name: 'Guardar comparación' }).click()
  await expect(page.getByRole('alert')).toContainText('No se pudo guardar la comparación')
  await expect(page.getByRole('button', { name: 'Ver historial', exact: true })).toHaveCount(0)
  await expect(page.getByText('Comparación guardada.', { exact: true })).toHaveCount(0)
})
