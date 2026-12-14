import { expect, test, type Page } from '@playwright/test'

/** Accesibilidad del duelo: teclado, anuncios y pantallas pequeñas. Datos 100 % ficticios. */
const respuesta = {
  text: JSON.stringify({
    products: [
      { product_name: 'Galletas Prueba 200 g', price: 1.2, quantity: 200, unit: 'g', is_fake_offer_suspect: false, ai_notes: '' },
      { product_name: 'Galletas Prueba 500 g', price: 2.5, quantity: 500, unit: 'g', is_fake_offer_suspect: false, ai_notes: '' },
    ],
  }),
}

async function preparar(page: Page) {
  await page.route('**/api/gemini/scan', (route) => route.fulfill({ json: respuesta }))
  await page.setContent('<h1>Etiqueta ficticia</h1>')
  const buffer = await page.locator('h1').screenshot()
  await page.goto('/app/')
  await page.getByRole('button', { name: /Usar dos fotos/ }).click()
  for (const slot of ['A', 'B']) {
    await page.getByLabel(`Tomar foto del producto ${slot}`).setInputFiles({ name: `${slot}.png`, mimeType: 'image/png', buffer })
  }
}

const enfocado = (page: Page) => page.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? document.activeElement?.textContent?.trim())

test('orden de teclado A → B → Comparar, veredicto anunciado y foco al reiniciar', async ({ page }) => {
  await preparar(page)
  await page.getByLabel('Cambiar foto del producto A').focus()
  const orden: (string | null | undefined)[] = []
  for (let i = 0; i < 4; i++) {
    orden.push(await enfocado(page))
    await page.keyboard.press('Tab')
  }
  expect(orden).toEqual(['Cambiar foto del producto A', 'Quitar foto A', 'Cambiar foto del producto B', 'Quitar foto B'])
  expect(await enfocado(page)).toBe('Volver a una foto con ambos productos')
  await page.keyboard.press('Tab')
  expect(await enfocado(page)).toBe('Comparar')

  await page.keyboard.press('Enter')
  await expect(page.getByRole('status').filter({ hasText: /te ahorras/ })).toHaveCount(1)
  expect(await enfocado(page)).toBe('Comparar')

  await page.getByRole('button', { name: 'Nuevo duelo' }).click()
  await expect.poll(() => enfocado(page)).toBe('Tomar foto del producto A')
})

test('quitar una foto devuelve el foco a su espacio', async ({ page }) => {
  await preparar(page)
  await page.getByRole('button', { name: 'Quitar foto B' }).click()
  await expect.poll(() => enfocado(page)).toBe('Tomar foto del producto B')
})

for (const size of [{ width: 320, height: 568 }, { width: 640, height: 400 }]) {
  test(`duelo completo a ${size.width}×${size.height} (equivale a zoom 200 %) sin desborde`, async ({ page }) => {
    await page.setViewportSize(size)
    await preparar(page)
    await page.getByRole('button', { name: 'Comparar', exact: true }).click()
    await expect(page.getByRole('button', { name: 'Nuevo duelo' })).toBeVisible()
    const ancho = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(ancho).toBeLessThanOrEqual(0)
    const visibles = await page.getByRole('button').evaluateAll((els) =>
      els.map((e) => (e.getAttribute('aria-label') ?? e.textContent ?? '').trim()).filter(Boolean))
    expect(new Set(visibles).size, 'Sin botones con nombres repetidos').toBe(visibles.length)
  })
}
