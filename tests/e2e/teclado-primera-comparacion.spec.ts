import { expect, test, type Page } from '@playwright/test'

/**
 * Punto 37 del plan v2: llegar a la primera comparación solo con el teclado, desde cero,
 * con foco siempre visible. Productos ficticios.
 */
test.use({ storageState: { cookies: [], origins: [] }, viewport: { width: 1280, height: 800 }, isMobile: false, hasTouch: false })

interface Foco { nombre: string; visible: boolean }
const recorrido: Foco[] = []
test.beforeEach(() => { recorrido.length = 0 })

/** Entrada: nombre buscado · Proceso: Tab hasta el control, anotando cada parada · Salida: el foco en ese control. */
async function tabHasta(page: Page, buscado: RegExp, maximo = 60) {
  for (let i = 0; i < maximo; i++) {
    await page.keyboard.press('Tab')
    const foco = await page.evaluate((): Foco | null => {
      const el = document.activeElement as HTMLElement | null
      if (!el || el === document.body) return null
      const estilo = getComputedStyle(el)
      const visible = (estilo.outlineStyle !== 'none' && parseFloat(estilo.outlineWidth) > 0) || estilo.boxShadow !== 'none'
      const etiqueta = el.getAttribute('aria-label') ?? (el as HTMLInputElement).labels?.[0]?.innerText ?? el.innerText
      return { nombre: (etiqueta || el.tagName).trim().replace(/\s+/g, ' '), visible }
    })
    if (!foco) continue
    recorrido.push(foco)
    if (buscado.test(foco.nombre)) return
  }
  throw new Error(`Con Tab no se llegó a ${buscado}. Paradas: ${recorrido.map(f => f.nombre).join(' | ')}`)
}

test('desde la primera apertura hasta guardar la primera comparación solo con el teclado', async ({ page }) => {
  await page.goto('/app/')
  await tabHasta(page, /^He leído y estoy de acuerdo/)
  await page.keyboard.press('Space')
  await tabHasta(page, /^Continuar$/)
  await page.keyboard.press('Enter')

  const guia = page.getByRole('dialog')
  await expect(guia.getByRole('heading', { name: 'Compara a mano' })).toBeFocused()
  await tabHasta(page, /^Empezar$/)
  await page.keyboard.press('Enter')
  await expect(guia).toHaveCount(0)

  await tabHasta(page, /Escribir los precios a mano/)
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { name: 'Comparar productos' })).toBeVisible()
  for (const [lado, precio, atajo] of [['A', '2,40', '500 g'], ['B', '1,50', '250 g']] as const) {
    await tabHasta(page, /^Precio del cartel/)
    await page.keyboard.type(precio)
    await tabHasta(page, new RegExp(`^${atajo} para el producto ${lado}$`))
    await page.keyboard.press('Enter')
  }
  await expect(page.getByRole('region', { name: 'Resultado', exact: true })).toContainText('Conviene A')
  await tabHasta(page, /^Guardar comparación$/)
  await page.keyboard.press('Enter')
  await expect(page.getByText('Comparación guardada.')).toBeVisible()

  const sinFoco = recorrido.filter(f => !f.visible).map(f => f.nombre)
  console.log(`RINDE-MEDIDA teclado paradas_tab=${recorrido.length} sin_foco_visible=${sinFoco.length}`)
  expect(sinFoco, 'Controles sin foco visible').toEqual([])
})

test('Escape cierra la guía y el foco no queda perdido fuera de la app', async ({ page }) => {
  await page.goto('/app/')
  await page.getByRole('checkbox', { name: /He leído y estoy de acuerdo/ }).check()
  await page.getByRole('button', { name: 'Continuar' }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await tabHasta(page, /Escribir los precios a mano/)
})
