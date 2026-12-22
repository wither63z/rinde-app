import { expect, test, type Page } from '@playwright/test'

/** Entrada: página visible · Proceso: contraste WCAG de cada texto y borde de campo · Salida: los que no llegan al mínimo. */
const fallos = (page: Page) => page.evaluate(() => {
  type Color = [number, number, number, number]
  const lienzo = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  const leer = (css: string): Color => {
    if (!lienzo) throw new Error('Sin canvas')
    lienzo.clearRect(0, 0, 1, 1)
    lienzo.fillStyle = css
    lienzo.fillRect(0, 0, 1, 1)
    const [r = 0, g = 0, b = 0, a = 0] = lienzo.getImageData(0, 0, 1, 1).data
    return [r, g, b, a / 255]
  }
  const sobre = (c: Color, f: Color): Color => [0, 1, 2].map((i) => (c[i] ?? 0) * c[3] + (f[i] ?? 0) * (1 - c[3])).concat(1) as Color
  const luz = (c: Color) => {
    const [r = 0, g = 0, b = 0] = c.slice(0, 3).map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }
  const ratio = (a: Color, b: Color) => (Math.max(luz(a), luz(b)) + 0.05) / (Math.min(luz(a), luz(b)) + 0.05)
  const fondo = (el: Element | null): Color => {
    if (!el) return [255, 255, 255, 1]
    const c = leer(getComputedStyle(el).backgroundColor)
    return c[3] >= 0.99 ? c : sobre(c, fondo(el.parentElement))
  }
  const malos: string[] = []
  for (const el of document.querySelectorAll<HTMLElement>('.marco-rinde *')) {
    if (!el.checkVisibility() || el.closest('.sr-only, :disabled, svg')) continue
    const estilo = getComputedStyle(el)
    const texto = [...el.childNodes].filter((n) => n.nodeType === Node.TEXT_NODE).map((n) => n.textContent?.trim()).join('')
    const f = fondo(el)
    if (texto) {
      const r = ratio(sobre(leer(estilo.color), f), f)
      if (r < 4.5) malos.push(`texto ${r.toFixed(2)} «${texto.slice(0, 40)}»`)
    }
    if (el.matches('input:not([type=file], [type=radio], [type=checkbox]), select, textarea') && parseFloat(estilo.borderTopWidth) > 0) {
      const r = ratio(leer(estilo.borderTopColor), fondo(el.parentElement))
      if (r < 3) malos.push(`borde ${r.toFixed(2)} ${el.id || el.getAttribute('name') || el.tagName}`)
    }
  }
  return malos
})

for (const apariencia of ['oscuro', 'claro'] as const) {
  test(`textos con 4,5:1 y campos con 3:1 en tema ${apariencia}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: apariencia === 'oscuro' ? 'dark' : 'light' })
    await page.goto('/app/')
    const nav = page.getByRole('navigation', { name: 'Secciones de Rinde' })
    await expect(page.locator('html')).toHaveAttribute('data-theme', apariencia === 'oscuro' ? 'dark' : 'light')
    await expect(page.getByRole('heading', { name: 'Comparar con fotos' })).toBeVisible()
    expect.soft(await fallos(page), 'Escáner').toEqual([])
    await page.getByRole('button', { name: /Usar dos fotos/ }).click()
    expect.soft(await fallos(page), 'Dos fotos').toEqual([])
    await page.getByRole('button', { name: 'Comparar precios', exact: true }).click()
    for (const [lado, precio] of [['A', '4.50'], ['B', '8.75']] as const) {
      await page.locator(`input[name="product${lado}.price"]`).fill(precio)
      await page.locator(`input[name="product${lado}.quantity"]`).fill(lado === 'A' ? '20' : '35')
    }
    await expect(page.getByRole('region', { name: 'Resultado' })).toBeVisible()
    expect.soft(await fallos(page), 'Manual con veredicto').toEqual([])
    await page.getByRole('button', { name: 'Limpiar' }).click()
    expect.soft(await fallos(page), 'Manual vacío').toEqual([])
    await nav.getByRole('button', { name: 'Radar', exact: true }).click()
    await expect(page.getByRole('heading', { name: 'Top de la semana' })).toBeVisible()
    expect.soft(await fallos(page), 'Radar').toEqual([])
    await page.getByRole('button', { name: 'Abrir Rindi, tu ayudante' }).click()
    await page.getByRole('button', { name: 'Empezar el recorrido' }).click()
    expect.soft(await fallos(page), 'Rindi').toEqual([])
    await nav.getByRole('button', { name: 'Cuenta', exact: true }).click()
    await expect(page.getByRole('region', { name: 'Estado del servicio' })).toBeVisible()
    expect.soft(await fallos(page), 'Cuenta').toEqual([])
  })
}
