import { expect, test, type Page } from '@playwright/test'
import { CELULAR, preparar, sesion } from '../apoyo/appConServidor'

const comparar = (nombre: string, precio: number) => ({
  id: nombre, created_at: new Date().toISOString(), unit: 'g', winner: 'A', savings_percent: 10, source: 'manual',
  product_a: { product_name: nombre, price: 1, quantity: 100, unit: 'g' },
  product_b: { product_name: nombre + ' B', price: precio, quantity: 100, unit: 'g' },
})
function pausa() {
  let abrir!: () => void
  const espera = new Promise<void>((r) => { abrir = r })
  return { espera, abrir }
}
const ahorro = (page: Page) => page.getByRole('region', { name: 'Ahorro estimado' })
const pulso = (page: Page) => page.getByRole('region', { name: 'Alertas de otros compradores' })
const alerta = (id: string, dias: number, diasConfirmacion = dias) => ({
  id, product_name: 'Alerta ' + id, category: 'despensa', description: 'Prueba ficticia', alert_type: 'oferta_real',
  status: 'verificado', store_name: 'Mercado de prueba',
  created_at: new Date(Date.now() - dias * 86_400_000).toISOString(),
  verified_at: new Date(Date.now() - diasConfirmacion * 86_400_000).toISOString(),
})

test('una lectura de Ana que llega tarde no cambia el ahorro de Beto', async ({ page }) => {
  await preparar(page, 'bien')
  const ana = pausa()
  const recibida = pausa()
  await page.route('**/rest/v1/scans?**', async (r) => {
    const firma = r.request().headers().authorization
    if (firma?.includes('ana_demo')) {
      recibida.abrir()
      await ana.espera
      await r.fulfill({ json: [comparar('Ana', 9)] })
    } else await r.fulfill({ json: firma?.includes('beto_demo') ? [comparar('Beto', 2)] : [] })
  })
  await page.goto(CELULAR)
  await sesion(page, 'entra Ana')
  await recibida.espera
  await sesion(page, 'entra Beto')
  await expect(ahorro(page)).toContainText(/\$\s*1,00/)
  const respuesta = page.waitForResponse(r => r.url().includes('/scans?') && r.request().headers().authorization?.includes('ana_demo') === true)
  ana.abrir()
  await respuesta
  // Da tiempo al callback de la consulta ya respondida a intentar actualizar el DOM.
  await page.waitForTimeout(100)
  await expect(ahorro(page)).toContainText(/\$\s*1,00/)
  await expect(ahorro(page)).not.toContainText(/\$\s*8,00/)
})

test('el invitado remoto distingue alertas verificadas de ejemplos, con lugar y fecha de observación', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 })
  await preparar(page, 'bien')
  await page.route('**/rest/v1/price_alerts?**', r => r.fulfill({ json: [alerta('antigua', 30, 0), alerta('reciente', 1)] }))
  await page.goto(CELULAR)
  await sesion(page, 'cierra sesión')
  await expect(pulso(page)).toContainText('Alerta reciente')
  await expect(pulso(page)).not.toContainText('Ejemplos ficticios')
  await expect(pulso(page).getByRole('listitem').first()).toContainText('Alerta reciente')
  await expect(pulso(page)).toContainText('Mercado de prueba')
  await expect(pulso(page)).toContainText('Ayer')
  await expect(pulso(page)).toContainText(/Hace 30 días/)
  await page.evaluate(() => { document.documentElement.dataset.texto = 'grande' })
  const rect = await pulso(page).boundingBox()
  expect(rect!.x + rect!.width).toBeLessThanOrEqual(320)
  await expect(pulso(page).getByText('Mercado de prueba', { exact: false }).first()).toBeVisible()
})

test('el invitado remoto sin alertas no recibe precios inventados', async ({ page }) => {
  await preparar(page, 'bien')
  await page.route('**/rest/v1/price_alerts?**', r => r.fulfill({ json: [] }))
  await page.goto(CELULAR)
  await sesion(page, 'cierra sesión')
  await expect(pulso(page)).toContainText('Todavía no hay alertas confirmadas.')
  await expect(pulso(page)).not.toContainText(/Demo|Ejemplos ficticios/)
})

const FIXTURE = 'http://127.0.0.1:4176/tests/e2e/fixtures/scanner-lecturas.html'

test('solo la última consulta de una cuenta publica su resultado; alertas no esperan al ahorro', async ({ page }) => {
  await preparar(page, 'bien')
  const anterior = pausa()
  const recibida = pausa()
  let consultas = 0
  await page.route('**/rest/v1/scans?**', async (r) => {
    if (++consultas === 1) {
      recibida.abrir()
      await anterior.espera
      await r.fulfill({ json: [comparar('Ana anterior', 9)] })
    } else await r.fulfill({ json: [comparar('Ana nueva', 2)] })
  })
  await page.route('**/rest/v1/price_alerts?**', r => r.fulfill({ json: [alerta('reciente', 1)] }))
  await page.goto(FIXTURE)
  await recibida.espera
  await expect(pulso(page)).toContainText('Alerta reciente')
  await expect(ahorro(page)).toContainText('Cargando tus comparaciones')
  await page.getByRole('button', { name: 'Prueba: refrescar' }).click()
  await expect(ahorro(page)).toContainText(/\$\s*1,00/)
  const respuesta = page.waitForResponse(r => r.url().includes('/scans?'))
  anterior.abrir()
  await respuesta
  await page.waitForTimeout(100)
  await expect(ahorro(page)).toContainText(/\$\s*1,00/)
})

test('un resultado de foto abierto no mantiene el precio anterior de otra cuenta', async ({ page }) => {
  await preparar(page, 'bien')
  const beto = pausa()
  await page.route('**/rest/v1/scans?**', async (r) => {
    if (r.request().headers().authorization?.includes('ana_demo')) await r.fulfill({ json: [comparar('Ana', 9)] })
    else { await beto.espera; await r.fulfill({ json: [] }) }
  })
  await page.goto(FIXTURE)
  await expect(ahorro(page)).toContainText(/\$\s*8,00/)
  await page.getByRole('button', { name: 'Prueba: resultado de foto ficticia' }).click()
  await expect(page.getByRole('heading', { name: /Frente a tu compra del/ })).toBeVisible()
  await page.getByRole('button', { name: 'Prueba: entra Beto' }).click()
  await expect(page.getByRole('heading', { name: /Frente a tu compra del/ })).toHaveCount(0)
  await expect(ahorro(page)).not.toContainText(/\$\s*8,00/)
  await expect(page.getByText('Datos leídos de las fotos')).toBeVisible()
  beto.abrir()
  await expect(ahorro(page)).toContainText('Guarda una comparación')
  await expect(page.getByRole('heading', { name: /Frente a tu compra del/ })).toHaveCount(0)
})

test('desmontar una vista con consulta pendiente no cambia la de la nueva cuenta', async ({ page }) => {
  await preparar(page, 'bien')
  const ana = pausa()
  const recibida = pausa()
  await page.route('**/rest/v1/scans?**', async (r) => {
    if (r.request().headers().authorization?.includes('ana_demo')) {
      recibida.abrir()
      await ana.espera
      await r.fulfill({ json: [comparar('Ana', 9)] })
    } else await r.fulfill({ json: [comparar('Beto', 2)] })
  })
  await page.goto(FIXTURE)
  await recibida.espera
  const cambiar = page.getByRole('button', { name: 'Prueba: cambiar vista' })
  await cambiar.click()
  await page.getByRole('button', { name: 'Prueba: entra Beto' }).click()
  await cambiar.click()
  await expect(ahorro(page)).toContainText(/\$\s*1,00/)
  const respuesta = page.waitForResponse(r => r.url().includes('/scans?') && r.request().headers().authorization?.includes('ana_demo') === true)
  ana.abrir()
  await respuesta
  await page.waitForTimeout(100)
  await expect(ahorro(page)).toContainText(/\$\s*1,00/)
})
