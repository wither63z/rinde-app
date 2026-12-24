import { expect, test, type Page, type Route } from '@playwright/test'
import type { PriceAlert, Scan } from '../../src/types/repositorio'

const fecha = '2026-12-01T12:00:00Z'
const aviso: PriceAlert = { id: 'alerta-ficticia', product_name: 'Oferta de prueba', category: 'despensa',
  alert_type: 'oferta_real', description: 'Oferta registrada para esta prueba.', status: 'verificado', created_at: fecha, verified_at: fecha }
const registro = (persona: string): Scan => ({
  id: persona, unit: 'g', winner: 'A', savings_percent: 50, source: 'manual', category: 'despensa', created_at: fecha,
  product_a: { product_name: 'Arroz de ' + persona, quantity: 1000, price: 2.4, unit: 'g' },
  product_b: { product_name: 'Arroz B de ' + persona, quantity: 500, price: 2.4, unit: 'g' },
})
function barrera() {
  let abrir!: () => void
  const espera = new Promise<void>(r => { abrir = r })
  return { espera, abrir }
}
const historial = (page: Page) => page.getByRole('region', { name: 'Historial de comparaciones' })
const muro = (page: Page) => page.getByRole('region', { name: 'Muro del Radar' })
const ir = (page: Page, name: string) => page.getByRole('navigation').getByRole('button', { name, exact: true }).click()
const abrirHistorial = async (page: Page) => {
  await ir(page, 'Cuenta')
  await page.getByRole('button', { name: 'Ver historial', exact: true }).click()
  await expect(historial(page).getByRole('heading', { name: 'Historial de comparaciones' })).toBeFocused()
}
async function abrir(page: Page, scans: (route: Route) => Promise<void>, alertas: (route: Route) => Promise<void>) {
  await page.addInitScript(() => {
    localStorage.setItem('rinde:onboarding:v1', '{"visto":true}')
    localStorage.setItem('rinde:terminos', '1.0')
  })
  await page.route('**/rest/v1/**', r => r.fulfill({ json: { role: 'usuario' } }))
  await page.route('**/rest/v1/scans*', scans)
  await page.route('**/rest/v1/price_alerts*', alertas)
  await page.goto('http://127.0.0.1:4176/tests/e2e/fixtures/radar-lecturas.html')
}

test('el historial se muestra y enfoca mientras los avisos siguen pendientes', async ({ page }) => {
  const gate = barrera()
  try {
    await abrir(page, r => r.fulfill({ json: [registro('Ana')] }), async r => { await gate.espera; await r.fulfill({ json: [aviso] }).catch(() => {}) })
    await abrirHistorial(page)
    await expect(historial(page).getByRole('article')).toContainText('Arroz de Ana')
    await expect(muro(page).getByText('Cargando los avisos…')).toBeVisible()
    await expect(muro(page).getByText('No hay avisos con este filtro.')).toHaveCount(0)
    gate.abrir()
    await expect(muro(page).getByRole('heading', { name: 'Oferta de prueba' })).toBeVisible()
  } finally { gate.abrir() }
})

test('los avisos se muestran mientras el historial sigue pendiente', async ({ page }) => {
  const gate = barrera()
  try {
    await abrir(page, async r => { await gate.espera; await r.fulfill({ json: [registro('Ana')] }).catch(() => {}) }, r => r.fulfill({ json: [aviso] }))
    await abrirHistorial(page)
    await expect(historial(page).getByRole('status')).toContainText('Cargando historial')
    await expect(muro(page).getByRole('heading', { name: 'Oferta de prueba' })).toBeVisible()
    await expect(historial(page).getByText('Aquí verás las comparaciones que guardes.')).toHaveCount(0)
    gate.abrir()
    await expect(historial(page).getByRole('article')).toContainText('Arroz de Ana')
  } finally { gate.abrir() }
})

test('fallo 503 del historial visible sin esperar los avisos; reintento recupera la comparación', async ({ page }) => {
  const gate = barrera()
  let recuperado = false
  try {
    await abrir(page, r => recuperado ? r.fulfill({ json: [registro('Ana')] }) : r.fulfill({ status: 503, json: { message: 'Fallo simulado' } }),
      async r => { await gate.espera; await r.fulfill({ json: [aviso] }).catch(() => {}) })
    await abrirHistorial(page)
    await expect(historial(page).getByRole('alert')).toHaveText('No se pudo cargar el historial.', { timeout: 12_000 })
    await expect(historial(page).getByRole('heading')).toBeFocused()
    await expect(historial(page).getByText('Aquí verás las comparaciones que guardes.')).toHaveCount(0)
    await expect(muro(page).getByText('Cargando los avisos…')).toBeVisible()
    recuperado = true
    await historial(page).getByRole('button', { name: 'Reintentar historial' }).click()
    await expect(historial(page).getByRole('article')).toContainText('Arroz de Ana')
    gate.abrir()
    await expect(muro(page).getByRole('heading', { name: 'Oferta de prueba' })).toBeVisible()
  } finally { gate.abrir() }
})

test('fallo de los avisos no espera el historial; recupera el muro sin ocultar comparaciones', async ({ page }) => {
  const gate = barrera()
  let recuperado = false
  try {
    await abrir(page, async r => { await gate.espera; await r.fulfill({ json: [registro('Ana')] }).catch(() => {}) },
      r => recuperado ? r.fulfill({ json: [aviso] }) : r.fulfill({ status: 400, json: { message: 'Avisos rechazados' } }))
    await abrirHistorial(page)
    await expect(muro(page).getByRole('alert')).toHaveText('No se pudo cargar el radar.')
    await expect(historial(page).getByRole('status')).toContainText('Cargando historial')
    gate.abrir()
    await expect(historial(page).getByRole('article')).toContainText('Arroz de Ana')
    recuperado = true
    await muro(page).getByRole('button', { name: 'Reintentar avisos' }).click()
    await expect(muro(page).getByRole('heading', { name: 'Oferta de prueba' })).toBeVisible()
    await expect(historial(page).getByRole('article')).toContainText('Arroz de Ana')
  } finally { gate.abrir() }
})

test('la respuesta antigua no entra en el historial de otra cuenta', async ({ page }) => {
  const gate = barrera()
  let antigua: Route | undefined
  try {
    await abrir(page, async r => {
      if (r.request().headers().authorization === 'Bearer ana_demo') {
        antigua = r
        await gate.espera
        await r.fulfill({ json: [registro('Ana')] }).catch(() => {})
      } else await r.fulfill({ json: [registro('Beto')] })
    }, r => r.fulfill({ json: [aviso] }))
    await abrirHistorial(page)
    await expect.poll(() => antigua !== undefined).toBe(true)
    await page.getByRole('button', { name: 'Prueba: cambiar a Beto' }).dispatchEvent('click')
    await expect(historial(page).getByRole('article')).toContainText('Arroz de Beto')
    gate.abrir()
    const respuesta = await antigua!.request().response()
    expect(respuesta?.status()).toBe(200)
    await respuesta?.finished()
    await page.evaluate(() => new Promise<void>(r => requestAnimationFrame(() => requestAnimationFrame(() => r()))))
    await expect(historial(page).getByRole('article')).toHaveCount(1)
    await expect(historial(page).getByRole('article')).toContainText('Arroz de Beto')
  } finally { gate.abrir() }
})
