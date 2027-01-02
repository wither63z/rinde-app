import { expect, test, type Page } from '@playwright/test'
import { CELULAR, comparar, guardar, pendiente, preparar, sesion } from '../apoyo/appConServidor'

/**
 * Regresión: con el servidor caído más que el primer reintento (20 s), lo pendiente quedaba sin subir aunque el
 * servidor volviera, hasta salir y volver a la app. Ahora se reintenta con esperas crecientes. Cuentas ficticias.
 */

/** Avanza el reloj de a 5 s y deja que terminen las peticiones en curso (cortan a los 15 s del reloj de la página). */
async function pasar(page: Page, ms: number) {
  for (let t = 0; t < ms; t += 5_000) {
    await page.clock.runFor(5_000)
    await page.waitForTimeout(100)
  }
}

test('una caída larga del servidor se recupera sola, una sola vez y sin duplicar', async ({ page }) => {
  await page.clock.install()
  const { base, estado } = await preparar(page, 'caído')
  await page.goto(CELULAR)
  await sesion(page, 'entra Ana')
  await comparar(page)
  await guardar(page)
  await expect(pendiente(page)).toBeVisible()
  // Pasan el primer reintento (20 s) y el segundo (40 s más) con el servidor todavía caído.
  await pasar(page, 65_000)
  await expect(pendiente(page)).toBeVisible()
  expect(base.filas('scans')).toHaveLength(0)
  estado.red = 'bien'
  // El siguiente reintento llega solo, sin cambiar de app ni de red.
  await pasar(page, 90_000)
  await expect(pendiente(page)).toHaveCount(0)
  expect(base.filas('scans').map(f => f.user_id)).toEqual(['ana_demo'])
  await pasar(page, 400_000)
  expect(base.filas('scans')).toHaveLength(1)
})

test('los reintentos se detienen al cambiar de cuenta y lo de Ana no se sube con Beto', async ({ page }) => {
  await page.clock.install()
  const { base, estado } = await preparar(page, 'caído')
  await page.goto(CELULAR)
  await sesion(page, 'entra Ana')
  await comparar(page)
  await guardar(page)
  await expect(pendiente(page)).toBeVisible()
  await sesion(page, 'entra Beto')
  await expect(pendiente(page)).toHaveCount(0)
  estado.red = 'bien'
  await pasar(page, 400_000)
  expect(base.filas('scans')).toHaveLength(0)
  await sesion(page, 'entra Ana')
  await expect.poll(() => base.filas('scans').map(f => f.user_id)).toEqual(['ana_demo'])
})
