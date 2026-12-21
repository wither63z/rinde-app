import { expect, test, type Page } from '@playwright/test'

test.use({ viewport: { width: 375, height: 812 }, reducedMotion: 'reduce' })

// Entrada: texto y fondos CSS. Componer las capas de fuera hacia dentro y medir el contraste WCAG.
function revisarPantalla() {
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
    const px = parseFloat(estilo.fontSize)
    const grande = px >= 24 || (px >= 18.67 && Number(estilo.fontWeight) >= 700)
    if (contraste < (grande ? 3 : 4.5)) fallos.push(`${texto.textContent}: ${contraste.toFixed(2)}:1`)
    medidos++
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
    if (a.height < 44) fallos.push(`${nombre(el)} mide ${a.height}px`)
    for (const otro of controles.slice(i + 1)) {
      const b = otro.getBoundingClientRect()
      const ancho = Math.min(a.right, b.right, innerWidth) - Math.max(a.left, b.left, 0)
      const alto = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)
      if (ancho > 1 && alto > 1) fallos.push(`${nombre(el)} sobre ${nombre(otro)}`)
    }
  }
  return { fallos, medidos, ancho: document.documentElement.scrollWidth }
}

async function comprobar(page: Page, titulo: string, tema = 'dark') {
  await expect(page.getByRole('heading', { name: titulo, exact: true })).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('data-theme', tema)
  await expect(page.locator('main .text-gris').first()).toBeVisible()
  await page.evaluate(async () => {
    await document.fonts.ready
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })
  })
  const resultado = await page.evaluate(revisarPantalla)
  expect(resultado.medidos).toBeGreaterThan(3)
  expect.soft(resultado.ancho, titulo).toBeLessThanOrEqual(375)
  expect.soft(resultado.fallos, titulo).toEqual([])
}

test('tema oscuro en las cinco secciones: contraste, avisos y controles móviles', async ({ page }) => {
  await page.goto('/app/')
  const nav = page.getByRole('navigation', { name: 'Secciones de Rinde' })
  const ir = (name: string) => nav.getByRole('button', { name, exact: true }).click()
  await ir('Cuenta')
  await page.getByRole('group', { name: 'Tema' }).getByText('Oscuro', { exact: true }).click()
  await page.getByRole('button', { name: 'Limpiar caché local' }).click()
  await expect(page.getByRole('alertdialog')).toBeVisible()
  await comprobar(page, 'Estado del servicio')
  await page.getByRole('button', { name: 'Cancelar', exact: true }).click()
  await ir('Escáner')
  await comprobar(page, 'Duelo en pasillo')
  await page.getByRole('button', { name: 'Escribir los precios a mano' }).click()
  for (const lado of ['A', 'B']) {
    await page.locator(`input[name="product${lado}.price"]`).fill('3')
    await page.locator(`input[name="product${lado}.quantity"]`).fill('500')
    await page.getByRole('combobox', { name: `¿En qué viene? Producto ${lado}` }).selectOption(lado === 'A' ? 'g' : 'ml')
  }
  await expect(page.locator('main .text-aviso').filter({ hasText: 'misma unidad' })).toBeVisible()
  await comprobar(page, 'Comparar productos')
  await ir('Radar')
  await comprobar(page, 'Top de la semana')
  await page.getByRole('button', { name: 'Abrir Rindi, tu ayudante' }).click()
  await comprobar(page, 'Preguntas rápidas')
})

test('portada y controles del pasillo en tema claro', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Cómo funciona' })).toBeVisible()
  await page.evaluate(() => document.fonts.ready.then(() => undefined))
  const portada = await page.evaluate(revisarPantalla)
  expect(portada.medidos).toBeGreaterThan(10)
  expect(portada.ancho).toBeLessThanOrEqual(375)
  expect.soft(portada.fallos).toEqual([])

  await page.goto('/app/')
  await page.getByRole('button', { name: 'Escribir los precios a mano' }).click()
  await comprobar(page, 'Comparar productos', 'light')
  await page.getByRole('navigation').getByRole('button', { name: 'Radar', exact: true }).click()
  await comprobar(page, 'Top de la semana', 'light')
})
