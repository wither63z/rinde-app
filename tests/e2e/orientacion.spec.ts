import { expect, test } from '@playwright/test'

const AVISO = 'Gira tu teléfono en vertical para usar Rinde'

test('teléfono en horizontal: avisa sin tapar la app; en vertical no aparece', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 })
  await page.goto('/app/')
  await expect(page.getByText(AVISO)).toBeVisible()
  await page.getByRole('button', { name: /Usar dos fotos/ }).click()
  await expect(page.getByLabel('Tomar foto del producto B')).toBeAttached()
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(page.getByText(AVISO)).toBeHidden()
  // Vertical con el teclado abierto: más ancho que alto, pero no es horizontal.
  await page.setViewportSize({ width: 390, height: 340 })
  await expect(page.getByText(AVISO)).toBeHidden()
})

test.describe('escritorio', () => {
  test.use({ hasTouch: false, isMobile: false })
  test('una ventana baja con ratón no muestra el aviso', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 480 })
    await page.goto('/app/')
    await expect(page.getByRole('heading', { name: 'Comparar con fotos' })).toBeVisible()
    await expect(page.getByText(AVISO)).toBeHidden()
  })
})
