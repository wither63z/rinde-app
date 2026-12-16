import { expect, test } from '@playwright/test'

const SALUDO = '¡Hola! Soy Rindi, ¿en qué puedo ayudarte hoy?'

test('Rindi escribe el saludo letra por letra, vibra al escribir y no repite al volver', async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { vibraciones: number }
    w.vibraciones = 0
    Object.defineProperty(navigator, 'vibrate', { value: () => { w.vibraciones++; return true } })
  })
  await page.goto('/app/')
  await page.getByRole('button', { name: 'Abrir Rindi, tu ayudante' }).click()
  const visible = page.locator('main header p > span[aria-hidden="true"]')
  await expect.poll(async () => (await visible.textContent())?.length ?? 0).toBeLessThan(SALUDO.length)
  await expect(visible).toHaveText(SALUDO, { timeout: 5_000 })
  expect(await page.evaluate(() => (window as unknown as { vibraciones: number }).vibraciones)).toBeGreaterThan(5)

  const nav = page.getByRole('navigation', { name: 'Secciones de Rinde' })
  await nav.getByRole('button', { name: 'Cuenta', exact: true }).click()
  await page.getByRole('button', { name: 'Abrir Rindi, tu ayudante' }).click()
  await expect(visible).toHaveText(SALUDO)
})

test('el Escáner queda al centro de la barra y Rindi puede ir en la barra desde Cuenta', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/app/')
  const nav = page.getByRole('navigation', { name: 'Secciones de Rinde' })
  const caja = await nav.getByRole('button', { name: 'Escáner' }).boundingBox()
  expect(Math.abs((caja?.x ?? 0) + (caja?.width ?? 0) / 2 - 375 / 2)).toBeLessThan(4)
  await expect(nav.getByRole('button', { name: 'Manual' })).toHaveCount(0)
  await nav.getByRole('button', { name: 'Cuenta', exact: true }).click()
  await page.getByRole('switch', { name: 'Rindi en la barra de abajo' }).click()
  await expect(nav.getByRole('button', { name: 'Rindi', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Abrir Rindi, tu ayudante' })).toHaveCount(0)
})
