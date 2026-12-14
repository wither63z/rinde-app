import { expect, test } from '@playwright/test'

/** Graba las llamadas a navigator.vibrate (Chrome de escritorio no vibra de verdad). */
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { vibraciones: unknown[] }
    w.vibraciones = []
    Object.defineProperty(navigator, 'vibrate', { value: (p: unknown) => { w.vibraciones.push(p); return true } })
  })
})

const vibraciones = (page: import('@playwright/test').Page) =>
  page.evaluate(() => (window as unknown as { vibraciones: unknown[] }).vibraciones.length)

test('vibra al tocar botones y se puede apagar en Cuenta', async ({ page }) => {
  await page.goto('/app/')
  await page.getByRole('button', { name: 'Cuenta' }).click()
  const interruptor = page.getByRole('switch', { name: 'Vibración al tocar' })
  await expect(interruptor).toHaveAttribute('aria-checked', 'true')
  expect(await vibraciones(page)).toBeGreaterThan(0)

  await interruptor.click()
  await expect(interruptor).toHaveAttribute('aria-checked', 'false')
  const antes = await vibraciones(page)
  await page.getByRole('button', { name: 'Radar' }).click()
  expect(await vibraciones(page)).toBe(antes)
})
