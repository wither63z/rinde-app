import { expect, test, type Page } from '@playwright/test'

test.use({ viewport: { width: 375, height: 812 } })

const productos = [
  { letra: 'A', nombre: 'Arroz ficticio Norte', precio: '1', cantidad: '500' },
  { letra: 'B', nombre: 'Arroz ficticio Sur', precio: '1.1', cantidad: '500' },
]

async function prepararManual(page: Page) {
  await page.goto('/app/')
  await page.getByRole('button', { name: 'Escribir los precios a mano' }).click()
  for (const p of productos) {
    const grupo = page.getByRole('group', { name: 'Producto ' + p.letra, exact: true })
    await grupo.getByLabel('Nombre').fill(p.nombre)
    await grupo.getByLabel('Precio del cartel').fill(p.precio)
    await grupo.getByLabel('Cantidad').fill(p.cantidad)
  }
}

test('Radar combina categoría y búsqueda y vuelve a abrir los dos productos guardados', async ({ page }) => {
  await prepararManual(page)
  await page.getByLabel('Categoría de la comparación').selectOption('despensa')
  await page.getByRole('button', { name: 'Guardar comparación' }).click()
  await expect(page.getByText('Comparación guardada.')).toBeVisible()
  await page.getByRole('navigation').getByRole('button', { name: 'Radar', exact: true }).click()
  const historial = page.getByRole('region', { name: 'Historial de comparaciones' })
  const filtro = historial.getByLabel('Categoría del historial')
  await expect(filtro.locator('option')).toHaveText(['Todas', 'Limpieza', 'Despensa', 'Ferretería', 'Cuidado personal', 'Otro'])
  const volver = historial.getByRole('button', { name: /Volver a comparar Arroz ficticio Norte/ })
  await expect(volver).toBeVisible()
  await filtro.selectOption('limpieza')
  await expect(volver).toHaveCount(0)
  await filtro.selectOption('despensa')
  await page.getByLabel('Producto o tienda').fill('Tornillo ficticio')
  await expect(volver).toHaveCount(0)
  await page.getByLabel('Producto o tienda').fill('Sur')
  await volver.click()
  for (const p of productos) {
    const grupo = page.getByRole('group', { name: 'Producto ' + p.letra, exact: true })
    await expect(grupo.getByLabel('Nombre')).toHaveValue(p.nombre)
    await expect(grupo.getByLabel('Precio del cartel')).toHaveValue(p.precio)
    await expect(grupo.getByLabel('Cantidad')).toHaveValue(p.cantidad)
    await expect(grupo.getByLabel('¿En qué viene?')).toHaveValue('g')
  }
  await expect(page.getByLabel('Categoría de la comparación')).toHaveValue('despensa')
})

test('los tres incrementos actualizan precio, empate y ganador sin enviar el formulario', async ({ page }) => {
  await prepararManual(page)
  const resultado = page.getByRole('region', { name: 'Resultado' })
  await expect(resultado).toContainText('Conviene A')
  for (const [lado, suma, precio, veredicto] of [
    ['A', '+$0,10', '1.1', 'Da igual cuál lleves'],
    ['A', '+$0,50', '1.6', 'Conviene B'],
    ['B', '+$1,00', '2.1', 'Conviene A'],
  ] as const) {
    const grupo = page.getByRole('group', { name: 'Producto ' + lado, exact: true })
    await grupo.getByRole('button', { name: suma }).click()
    await expect(grupo.getByLabel('Precio del cartel')).toHaveValue(precio)
    await expect(resultado).toContainText(veredicto)
  }
  await expect(page.getByText('Comparación guardada.')).toHaveCount(0)
})
