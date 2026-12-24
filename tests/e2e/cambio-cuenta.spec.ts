import { expect, test } from '@playwright/test'
import { APP, CELULAR, comparar, guardar, pendiente, preparar, sesion, usarLista } from '../apoyo/appConServidor'

/** Un mismo teléfono con dos cuentas: lo pendiente es siempre de quien lo guardó. */
test('lo pendiente de Ana no pasa a Beto y se sube cuando Ana vuelve', async ({ page }) => {
  const { base, estado } = await preparar(page, 'caído')
  await page.goto(CELULAR)
  await sesion(page, 'entra Ana')
  await comparar(page)
  await guardar(page)
  await expect(pendiente(page)).toBeVisible()
  await sesion(page, 'cierra sesión')
  await expect(pendiente(page)).toHaveCount(0)
  estado.red = 'bien'
  const consulta = page.waitForResponse((r) => r.url().includes('/rest/v1/scans') && r.request().headers().authorization === 'Bearer beto_demo')
  await sesion(page, 'entra Beto')
  await consulta
  await expect(pendiente(page)).toHaveCount(0)
  expect(base.filas('scans')).toHaveLength(0)
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('rinde:cola:v1') ?? '[]').length)).toBe(1)
  await sesion(page, 'entra Ana')
  await expect.poll(() => base.filas('scans').map((f) => f.user_id)).toEqual(['ana_demo'])
  await expect.poll(() => page.evaluate(() => localStorage.getItem('rinde:cola:v1'))).toBeNull()
})

test('un invitado guarda en el teléfono con red o con el servidor caído, y no pasa a la cuenta que entre', async ({ page }) => {
  const { base, estado } = await preparar(page, 'bien')
  await page.goto(CELULAR)
  await sesion(page, 'cierra sesión')
  await comparar(page)
  await guardar(page)
  await expect(page.getByText(/^Comparación guardada/).first()).toBeVisible()
  estado.red = 'caído'
  await usarLista(page)
  estado.red = 'bien'
  await sesion(page, 'entra Beto')
  await expect(pendiente(page)).toHaveCount(0)
  expect(base.filas('scans')).toHaveLength(0)
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('rinde:mock:v1') ?? '{}').scans.length)).toBe(1)
})

test('la app real, sin cuenta, guarda en el teléfono', async ({ page }) => {
  const { base } = await preparar(page, 'bien')
  await page.goto(APP)
  await comparar(page)
  await guardar(page)
  await expect(page.getByText(/^Comparación guardada/).first()).toBeVisible()
  expect(base.filas('scans')).toHaveLength(0)
})
