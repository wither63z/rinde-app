import { expect, test, type Locator, type Page } from '@playwright/test'

async function cabe(page: Page, lista: Locator) {
  // Comprueba el documento y los controles visibles, no solo que el texto exista en el DOM.
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1)
  const rect = await lista.evaluate(panel => {
    const borde = panel.getBoundingClientRect()
    const controles = Array.from(panel.querySelectorAll('input:not([type=checkbox]), select, button, summary, li'))
      .map(n => n.getBoundingClientRect()).filter(r => r.width > 0)
    return { derecha: borde.right, ancho: document.documentElement.clientWidth, fuera: controles.some(r => r.left < borde.left - 1 || r.right > borde.right + 1) }
  })
  expect(rect.derecha).toBeLessThanOrEqual(rect.ancho - 15)
  expect(rect.fuera).toBe(false)
}

for (const [width, grande] of [[320, false], [360, false], [390, false], [320, true]] as const) {
  test(`lista sin desborde a ${width}px${grande ? ' con texto grande' : ''}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 720 })
    await page.goto('/app/')
    if (grande) {
      const nav = page.getByRole('navigation')
      await nav.getByRole('button', { name: 'Cuenta', exact: true }).click()
      await page.getByRole('switch', { name: /Texto grande/ }).click()
      await expect(page.locator('html')).toHaveAttribute('data-texto', 'grande')
      await nav.getByRole('button', { name: 'Escáner', exact: true }).click()
    }
    const lista = page.getByRole('region', { name: 'Lista y presupuesto' })
    await lista.getByLabel('Límite de gasto (USD)').fill('5')
    for (const [nombre, precio] of [['Pan demo', '1,40'], ['Leche demo', '2,30']]) {
      await lista.getByLabel('Producto', { exact: true }).fill(nombre)
      await lista.getByLabel('Precio (USD)', { exact: true }).fill(precio)
      await lista.getByRole('button', { name: 'Agregar a la lista' }).click()
    }
    await expect(lista).toContainText('$3,70 de $5,00 · te quedan $1,30')
    await expect(lista.getByRole('list', { name: 'Productos de la lista' }).getByRole('listitem')).toHaveCount(2)
    await cabe(page, lista)
    if (width === 320) {
      const nombre = await lista.getByLabel('Producto', { exact: true }).boundingBox()
      const selectores = lista.locator('select')
      await expect(selectores).toHaveCount(2)
      for (const control of await selectores.all()) {
        const selector = await control.boundingBox()
        expect(selector!.width).toBeGreaterThanOrEqual(nombre!.width - 1)
      }
    }

    await lista.getByText(/Calcular vuelto/).click()
    await lista.getByRole('button', { name: '$5', exact: true }).click()
    await expect(lista).toContainText('Tu vuelto es $1,30')
    await lista.getByText('Leche demo', { exact: true }).click()
    await lista.getByLabel('Lo que pagaste por Leche demo').fill('2,50')
    await expect(lista).toContainText('Tu vuelto es $1,10')
    await expect(lista).toContainText('En caja llevas $0,20 más de lo previsto')
    await cabe(page, lista)
  })
}
