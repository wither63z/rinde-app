import { expect, test } from '@playwright/test'

/** Contraste WCAG de los textos de la landing en cada versión de color. */
function medirContraste() {
  const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  if (!ctx) throw new Error('Falta el contexto de color')
  const luz = () => {
    const [r = 0, g = 0, b = 0] = [...ctx.getImageData(0, 0, 1, 1).data].map((n) => (n / 255 <= 0.04045 ? n / 255 / 12.92 : ((n / 255 + 0.055) / 1.055) ** 2.4))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }
  const pintar = (c: string) => { ctx.fillStyle = c; ctx.fillRect(0, 0, 1, 1) }
  const fallos: string[] = []
  let medidos = 0
  for (const el of document.querySelectorAll<HTMLElement>('#root *')) {
    if (el.closest('svg, dialog, .sr-only, :disabled') || !el.checkVisibility()) continue
    const texto = [...el.childNodes].find((n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim())
    if (!texto) continue
    pintar('white')
    const fondos: string[] = []
    for (let n: HTMLElement | null = el; n; n = n.parentElement) fondos.unshift(getComputedStyle(n).backgroundColor)
    fondos.forEach(pintar)
    const fondo = luz()
    const { color, fontSize, fontWeight } = getComputedStyle(el)
    pintar(color)
    const letra = luz()
    const razon = (Math.max(letra, fondo) + 0.05) / (Math.min(letra, fondo) + 0.05)
    const px = parseFloat(fontSize)
    if (razon < (px >= 24 || (px >= 18.67 && Number(fontWeight) >= 700) ? 3 : 4.5)) fallos.push(`${texto.textContent}: ${razon.toFixed(2)}`)
    medidos++
  }
  return { fallos, medidos }
}

for (const tema of ['cielo', 'blanco', 'turquesa', 'mandarina']) {
  test(`landing ${tema}: contraste suficiente en todos los textos`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(`/?tema=${tema}`)
    await expect(page.locator('html')).toHaveAttribute('data-tema', tema)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    const { fallos, medidos } = await page.evaluate(medirContraste)
    expect(medidos).toBeGreaterThan(60)
    expect(fallos).toEqual([])
  })
}

test('el tema sorteado se mantiene al volver a entrar', async ({ page }) => {
  await page.goto('/')
  const html = page.locator('html')
  await expect(html).toHaveAttribute('data-tema', /^(cielo|blanco|turquesa|mandarina)$/)
  const tema = await html.getAttribute('data-tema')
  for (let i = 0; i < 3; i++) {
    await page.reload()
    await expect(html).toHaveAttribute('data-tema', tema ?? '')
  }
})
