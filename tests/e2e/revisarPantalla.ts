import { expect, type Page } from '@playwright/test'

// Entrada: texto y fondos CSS. Componer las capas de fuera hacia dentro y medir el contraste WCAG.
export function revisarPantalla() {
  const fallos: string[] = []
  const lienzo = document.createElement('canvas')
  lienzo.width = lienzo.height = 1
  const ctx = lienzo.getContext('2d', { willReadFrequently: true })
  if (!ctx) throw new Error('Falta el contexto de color')
  function luminancia(datos: Uint8ClampedArray) {
    const canal = (n: number) => {
      const valor = n / 255
      return valor <= 0.04045 ? valor / 12.92 : ((valor + 0.055) / 1.055) ** 2.4
    }
    return 0.2126 * canal(datos[0]!) + 0.7152 * canal(datos[1]!) + 0.0722 * canal(datos[2]!)
  }
  const pintar = (color: string) => {
    ctx.fillStyle = color
    ctx.fillRect(0, 0, 1, 1)
  }
  const luz = () => luminancia(ctx.getImageData(0, 0, 1, 1).data)
  const textos = document.querySelectorAll<HTMLElement>('main *, header *, footer *, nav button, [role="status"]')
  let medidos = 0
  for (const el of textos) {
    if (el.getBoundingClientRect().width <= 1 || el.closest('.sr-only, :disabled, svg')) continue
    const texto = Array.from(el.childNodes).find(n => n.nodeType === Node.TEXT_NODE && n.textContent?.trim())
    if (!texto || !el.checkVisibility()) continue
    const fondos: string[] = []
    for (let nodo: HTMLElement | null = el; nodo; nodo = nodo.parentElement) {
      fondos.unshift(getComputedStyle(nodo).backgroundColor)
    }
    pintar('white')
    fondos.forEach(pintar)
    const fondo = luz()
    const estilo = getComputedStyle(el)
    pintar(estilo.color)
    const tinta = luz()
    const contraste = (Math.max(tinta, fondo) + 0.05) / (Math.min(tinta, fondo) + 0.05)
    if (contraste < 4.5) fallos.push(`${texto.textContent}: ${contraste.toFixed(2)}:1`)
    medidos++
  }
  for (const campo of document.querySelectorAll<HTMLElement>('main input, main textarea, main select')) {
    if (!campo.checkVisibility() || campo.getBoundingClientRect().width <= 1) continue
    const estilo = getComputedStyle(campo)
    if (!parseFloat(estilo.borderTopWidth)) continue
    const fondos: string[] = []
    for (let padre = campo.parentElement; padre; padre = padre.parentElement) {
      fondos.unshift(getComputedStyle(padre).backgroundColor)
    }
    pintar('white')
    fondos.forEach(pintar)
    const exterior = luz()
    pintar(estilo.borderTopColor)
    const borde = luz()
    const ratio = (Math.max(borde, exterior) + 0.05) / (Math.min(borde, exterior) + 0.05)
    if (ratio < 3) fallos.push(`Borde de ${campo.getAttribute('name') ?? campo.tagName}: ${ratio.toFixed(2)}:1`)
  }
  const controles = Array.from(document.querySelectorAll<HTMLElement>('button, a[href], select, [role="button"]'))
    .filter(el => el.checkVisibility() && el.getBoundingClientRect().width > 1)
  function nombre(el: HTMLElement) {
    const id = el.getAttribute('aria-labelledby')
    if (id) return document.getElementById(id)?.innerText.trim()
    if (el.ariaLabel) return el.ariaLabel
    if (el instanceof HTMLSelectElement) return el.labels[0]?.firstChild?.textContent?.trim()
    return el.innerText.trim()
  }
  const nombres = new Set<string>()
  for (const [i, el] of controles.entries()) {
    const etiqueta = nombre(el)
    if (!etiqueta) fallos.push('Control sin nombre: ' + el.tagName)
    else if (nombres.has(etiqueta)) fallos.push('Nombre repetido: ' + etiqueta)
    else nombres.add(etiqueta)
    const a = el.getBoundingClientRect()
    if (a.height < 44 || a.width < 44) fallos.push(`${nombre(el)} mide ${a.width} x ${a.height}px`)
    for (const otro of controles.slice(i + 1)) {
      const b = otro.getBoundingClientRect()
      const ancho = Math.min(a.right, b.right, innerWidth) - Math.max(a.left, b.left, 0)
      const alto = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)
      if (ancho > 1 && alto > 1) fallos.push(`${nombre(el)} sobre ${nombre(otro)}`)
    }
  }
  return { fallos, medidos, ancho: document.documentElement.scrollWidth }
}

export async function comprobar(page: Page, titulo: string, tema = 'dark') {
  await expect(page.getByRole('heading', { name: titulo, exact: true })).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('data-theme', tema)
  await expect(page.locator('main .text-gris').first()).toBeVisible()
  await page.evaluate(async () => {
    await document.fonts.ready
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })
  })
  const resultado = await page.evaluate(revisarPantalla)
  expect(resultado.medidos).toBeGreaterThan(3)
  expect.soft(resultado.ancho, titulo).toBeLessThanOrEqual(await page.evaluate(() => innerWidth))
  expect.soft(resultado.fallos, titulo).toEqual([])
}
