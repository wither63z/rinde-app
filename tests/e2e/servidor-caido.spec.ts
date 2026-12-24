import { expect, test } from '@playwright/test'
import { APP, CELULAR, comparar, guardar, pendiente, preparar, sesion, usarLista } from '../apoyo/appConServidor'

test('si se pierde la respuesta, al reconectar queda una sola comparación', async ({ page, context }) => {
  const { base, estado } = await preparar(page, 'se pierde la respuesta')
  await page.goto(CELULAR)
  await sesion(page, 'entra Ana')
  await comparar(page)
  await guardar(page)
  await expect(pendiente(page)).toBeVisible()
  expect(base.filas('scans')).toHaveLength(1)
  estado.red = 'bien'
  await context.setOffline(true)
  await context.setOffline(false)
  await expect(page.getByText(/Pendiente de red/)).toHaveCount(0)
  expect(base.filas('scans')).toHaveLength(1)
  expect(await page.evaluate(() => localStorage.getItem('rinde:cola:v1'))).toBeNull()
})

test('sin aviso de reconexión, la cola se reintenta sola', async ({ page }) => {
  await page.clock.install()
  const { base, estado } = await preparar(page, 'se pierde la respuesta')
  await page.goto(CELULAR)
  await sesion(page, 'entra Ana')
  await comparar(page)
  await guardar(page)
  await expect(pendiente(page)).toBeVisible()
  estado.red = 'bien'
  await page.clock.runFor(21_000)
  await expect(page.getByText(/Pendiente de red/)).toHaveCount(0)
  expect(base.filas('scans')).toHaveLength(1)
})

test('lo pendiente se sube cuando llega la sesión, aunque la red nunca cambió', async ({ page }) => {
  const { base, estado } = await preparar(page, 'caído')
  // La última vez entró Ana: mientras Clerk no responde, lo guardado es suyo.
  await page.addInitScript(() => localStorage.setItem('rinde:dueno:v1', 'ana_demo'))
  await page.goto(CELULAR)
  await comparar(page)
  await guardar(page)
  await expect(pendiente(page)).toBeVisible()
  estado.red = 'bien'
  await sesion(page, 'entra Ana')
  await expect(page.getByText(/Pendiente de red/)).toHaveCount(0)
  expect(base.filas('scans')).toHaveLength(1)
})

test('sin permiso de cámara avisa, y Manual y la lista siguen', async ({ page }) => {
  await page.addInitScript(() => { Object.assign(window, { BarcodeDetector: class { async detect() { return [] } } }) })
  await preparar(page, 'bien')
  await page.goto(CELULAR)
  await page.getByRole('button', { name: /^Tomar foto de los dos productos/ }).click()
  await expect(page.getByText(/No se pudo abrir la cámara/)).toBeVisible()
  await page.getByRole('button', { name: 'Leer código de barras' }).click()
  await page.getByRole('button', { name: 'Fotografiar el código' }).click()
  await expect(page.getByText(/No se pudo abrir la cámara.*escribe los números/)).toBeVisible()
  await usarLista(page)
  await comparar(page)
  await expect(page.getByText(/te ahorras/i).first()).toBeVisible()
})

test('con el servidor caído se compara, se guarda y la lista funciona', async ({ page }) => {
  await preparar(page, 'caído')
  await page.goto(CELULAR)
  await sesion(page, 'entra Ana')
  await comparar(page)
  await expect(page.getByText(/te ahorras/i).first()).toBeVisible()
  await guardar(page)
  await expect(pendiente(page)).toBeVisible()
  await usarLista(page)
})

test('con el servidor colgado, guardar termina y la lista funciona', async ({ page }) => {
  await page.clock.install()
  await preparar(page, 'colgado')
  await page.goto(CELULAR)
  await sesion(page, 'entra Ana')
  await comparar(page)
  await guardar(page)
  await expect(page.getByRole('button', { name: 'Guardando…' })).toBeVisible()
  await page.clock.runFor(16_000)
  await expect(pendiente(page)).toBeVisible()
  await expect(page.getByRole('button', { name: 'Guardando…' })).toHaveCount(0)
  await usarLista(page)
})

test('si el Radar no carga, avisa ahí y no afecta a Manual ni a la lista', async ({ page }) => {
  await preparar(page, 'bien')
  await page.route('**/rest/v1/{scans,price_alerts}*', (r) => r.fulfill({ status: 500, json: { message: 'fallo provocado' } }))
  await page.route('**/api/gemini/**', (r) => r.abort())
  await page.goto(APP)
  await page.getByRole('navigation', { name: 'Secciones de Rinde' }).getByRole('button', { name: 'Radar', exact: true }).click()
  await expect(page.getByRole('alert').filter({ hasText: 'No se pudo cargar el radar.' })).toBeVisible()
  await usarLista(page)
  await comparar(page)
  await expect(page.getByText(/te ahorras/i).first()).toBeVisible()
})
