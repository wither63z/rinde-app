import { expect, test, type Page } from '@playwright/test'

// Datos 100 % ficticios. Dos reportes pendientes de hace 3 y 2 días; la última visita al Radar es "ahora".
const DIA = 86_400_000
const pendiente = (id: string, product_name: string, dias: number) => ({
  id, product_name, category: 'despensa', alert_type: 'oferta_falsa', status: 'pendiente',
  description: 'El paquete grande cuesta más por gramo.', created_at: new Date(Date.now() - dias * DIA).toISOString(), verified_at: null,
})
// Un boletín de IA posterior a la visita tampoco debe sumar al globo.
const IA = { generado: new Date(Date.now() + 60_000).toISOString(), origen: 'ia', notas: [{ id: 'i1', titulo: 'Resumen ficticio de IA', resumen: 'Resumen.',
  tema: 'precios', fecha: '2026-12-15', fuente: { nombre: 'medio.ec', url: 'https://medio.ec/ia' } }] }
const RSS = { generado: new Date().toISOString(), origen: 'rss', notas: [{ id: 'r1', titulo: 'Titular ficticio de precios', resumen: 'Resumen ficticio.',
  tema: 'precios', fecha: '2026-12-15', fuente: { nombre: 'medio.ec', url: 'https://medio.ec/nota' } }] }

const nav = (p: Page) => p.getByRole('navigation', { name: 'Secciones de Rinde' })
const radar = (p: Page) => nav(p).getByRole('button', { name: /Radar$/ })
const escaner = (p: Page) => nav(p).getByRole('button', { name: 'Escáner', exact: true })
const insignia = (p: Page) => radar(p).locator('span.bg-oferta')

test('recorrido de una alerta: pendiente, verificada, una sola vez, contador y persistencia', async ({ page }) => {
  let boletin: object = IA
  await page.route('**/api/gemini/boletin', (r) => r.fulfill({ json: boletin }))
  await page.addInitScript(([a, b]) => {
    if (localStorage.getItem('rinde:mock:v1')) return
    localStorage.setItem('rinde:mock:v1', JSON.stringify({ scans: [], alerts: [a, b] }))
    localStorage.setItem('rinde:radar_visto_en:v1', new Date().toISOString())
  }, [pendiente('p1', 'Galletas Prueba', 3), pendiente('p2', 'Leche Prueba', 2)])
  await page.goto('/app/')

  // Pendientes, boletín de IA y ejemplos anteriores a la visita no cuentan: el contador parte de cero.
  await expect(insignia(page)).toHaveCount(0)
  boletin = RSS
  await page.reload()
  await expect(insignia(page)).toHaveCount(0) // RSS tampoco

  await radar(page).click()
  const muro = page.getByRole('region', { name: /Muro/ })
  await expect(muro.getByText('Titular ficticio de precios')).toBeVisible()
  await expect(muro.getByText('Galletas Prueba')).toHaveCount(0) // el público no ve pendientes
  await page.getByRole('checkbox', { name: 'Simular vista de inspector' }).check()
  await expect(muro.getByText('Galletas Prueba')).toBeVisible()
  for (const nombre of ['Galletas Prueba', 'Leche Prueba']) {
    await muro.locator('article', { hasText: nombre }).getByRole('button', { name: 'Verificar reporte' }).click()
  }
  await page.getByRole('checkbox', { name: 'Simular vista de inspector' }).uncheck()

  // Al salir del Radar el globo queda limpio; al volver a la app se refresca y cuenta las dos verificadas.
  await escaner(page).click()
  await expect(insignia(page)).toHaveCount(0)
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
  await expect(insignia(page)).toHaveText('2')
  await page.reload()
  await expect(insignia(page)).toHaveText('2')
  await radar(page).click()
  const galletas = muro.locator('article', { hasText: 'Galletas Prueba' })
  await expect(galletas).toHaveCount(1)
  await expect(galletas.getByText('Nuevo')).toBeVisible()
  await expect(galletas.getByText('Hace 3 días')).toBeVisible() // fecha original, no la de verificación

  // Entrar al Radar es lo que marca como leído: el contador baja a cero y se mantiene al recargar.
  await escaner(page).click()
  await expect(insignia(page)).toHaveCount(0)
  await radar(page).click()
  await expect(galletas.getByText('Nuevo')).toHaveCount(0) // al volver en la misma sesión ya figura leída
  await escaner(page).click()
  await page.reload()
  await expect(insignia(page)).toHaveCount(0)
  await radar(page).click()
  await expect(galletas).toHaveCount(1)
  await expect(galletas.getByText('Nuevo')).toHaveCount(0)
  await expect(galletas.getByText('Hace 3 días')).toBeVisible()
})
