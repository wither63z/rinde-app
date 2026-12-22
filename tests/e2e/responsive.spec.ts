import { expect, test, type Locator, type Page } from '@playwright/test'

const sizes = [
  { width: 320, height: 568 },
  { width: 375, height: 812 },
  { width: 667, height: 375 },
  { width: 768, height: 1024 },
  { width: 1440, height: 900 },
]

async function expectUsableAtBottom(page: Page, lastControl: Locator, navigation: Locator) {
  await lastControl.waitFor()
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
  // En escritorio la columna lateral puede quedar arriba si la principal es más alta: se lleva a la vista.
  await lastControl.scrollIntoViewIfNeeded()
  const layout = await page.evaluate(() => ({
    width: document.documentElement.clientWidth,
    height: window.innerHeight,
    contentWidth: document.documentElement.scrollWidth,
  }))
  expect(layout.contentWidth).toBeLessThanOrEqual(layout.width)

  const control = await lastControl.boundingBox()
  const bar = await navigation.boundingBox()
  expect(control, 'El último control debe estar en el documento').not.toBeNull()
  expect(bar, 'La navegación inferior debe estar en el documento').not.toBeNull()
  if (!control || !bar) return
  expect(control.y).toBeGreaterThanOrEqual(0)
  // En escritorio la navegación es lateral: no debe tapar el contenido por la izquierda.
  if (bar.height >= layout.height - 1) expect(control.x).toBeGreaterThanOrEqual(bar.x + bar.width - 1)
  else expect(control.y + control.height, 'La barra inferior no debe tapar el control').toBeLessThanOrEqual(bar.y + 1)
  expect(control.x + control.width).toBeLessThanOrEqual(layout.width + 1)
}

for (const size of sizes) {
  test(`las pantallas son utilizables a ${size.width}×${size.height}`, async ({ page }) => {
    await page.setViewportSize(size)
    await page.goto('/app/')
    const nav = page.getByRole('navigation', { name: 'Secciones de Rinde' })
    await expect(page.getByRole('heading', { name: 'Comparar con fotos' })).toBeVisible()
    await expectUsableAtBottom(page, page.getByRole('button', { name: 'Comparar por uso', exact: true }), nav)

    await page.getByRole('button', { name: 'Escribir los precios a mano' }).click()
    await expectUsableAtBottom(page, page.getByRole('button', { name: 'Guardar comparación' }), nav)

    await nav.getByRole('button', { name: 'Radar', exact: true }).click()
    await expect(page.getByRole('heading', { name: 'Top de la semana' })).toBeVisible()
    await expectUsableAtBottom(page, page.getByRole('button', { name: 'Enviar reporte' }), nav)

    await page.getByRole('button', { name: 'Abrir Rindi, tu ayudante' }).click()
    await expect(page.getByRole('heading', { name: 'Preguntas rápidas' })).toBeVisible()
    await expectUsableAtBottom(page, page.getByRole('button', { name: 'Preguntar' }), nav)

    await nav.getByRole('button', { name: 'Cuenta', exact: true }).click()
    await expect(page.getByRole('region', { name: 'Estado del servicio' })).toBeVisible()
    await expectUsableAtBottom(page, page.getByRole('button', { name: 'Abrir Rindi', exact: true }), nav)
  })
}
