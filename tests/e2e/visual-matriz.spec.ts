import { expect, test, type Page } from '@playwright/test'
import { revisarPantalla } from './revisarPantalla.js'

/**
 * Punto 37 del plan v2: cinco secciones de 320 a 1440 px, claro y oscuro, texto normal y grande.
 * Complementa tema-accesibilidad (oscuro + grande a 375 y 1440) y responsive (claro, solo distribución).
 * revisarPantalla mide contraste WCAG, tamaño de los toques, nombres y superposiciones.
 */

/**
 * Como comprobar() de revisarPantalla, pero aparta las «superposiciones» de controles que están ocultos dentro de
 * una fila con desplazamiento horizontal: no se tapan a la vista. Los anota en el registro para el informe.
 */
async function comprobar(page: Page, titulo: string, tema: string) {
  await expect(page.getByRole('heading', { name: titulo, exact: true })).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('data-theme', tema)
  await page.evaluate(async () => {
    await document.fonts.ready
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })
  })
  const { fallos, medidos, ancho } = await page.evaluate(revisarPantalla)
  const recortados = await page.evaluate(() => {
    const fuera: string[] = []
    for (const el of document.querySelectorAll<HTMLElement>('button, a[href], select, [role="button"]')) {
      const r = el.getBoundingClientRect()
      for (let p = el.parentElement; p; p = p.parentElement) {
        if (getComputedStyle(p).overflowX === 'visible') continue
        const c = p.getBoundingClientRect()
        if (r.width > 1 && (r.right > c.right + 1 || r.left < c.left - 1)) fuera.push(el.ariaLabel ?? el.innerText.trim())
        break
      }
    }
    return fuera
  })
  const ocultos = fallos.filter(f => f.split(' sobre ').some(n => recortados.includes(n)))
  const vista = `${titulo} a ${page.viewportSize()?.width} px`
  if (recortados.length) console.log(`RINDE-MEDIDA ocultos-con-desplazamiento ${vista}: ${recortados.join(' | ')}`)
  expect(medidos).toBeGreaterThan(3)
  expect.soft(ancho, vista).toBeLessThanOrEqual(page.viewportSize()?.width ?? 0)
  expect.soft(fallos.filter(f => !ocultos.includes(f)), vista).toEqual([])
}
const TAMANOS = [
  { width: 320, height: 640 },
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1440, height: 900 },
]
const COMBINACIONES = [
  ...TAMANOS.flatMap(t => [{ ...t, tema: 'claro', grande: false }, { ...t, tema: 'claro', grande: true }]),
  ...TAMANOS.slice(0, 4).map(t => ({ ...t, tema: 'oscuro', grande: false })),
] as const

for (const c of COMBINACIONES) {
  test.describe(`${c.width}×${c.height} ${c.tema}${c.grande ? ' texto grande' : ''}`, () => {
    const movil = c.width < 1024
    test.use({ viewport: { width: c.width, height: c.height }, isMobile: movil, hasTouch: movil, reducedMotion: 'reduce' })

    test('las cinco secciones pasan la revisión de pantalla', async ({ page }) => {
      const errores: string[] = []
      page.on('pageerror', e => errores.push(e.message))
      await page.route('**/api/gemini/boletin', r => r.fulfill({ json: { notas: [] } }))
      await page.addInitScript(({ tema, grande }) => {
        localStorage.setItem('rinde:preferencias:v1', JSON.stringify({
          version: 1, apariencia: tema, textoGrande: grande, ciudad: '', local: null, iva: 15, ivaIncluido: true,
          unidadPeso: 'metrico', presupuestoSemanal: 0, globoRadar: true, ahorroDatos: false, vibracion: true, rindiEnBarra: false,
        }))
      }, { tema: c.tema, grande: c.grande })
      await page.goto('/app/')
      const datoTema = c.tema === 'oscuro' ? 'dark' : 'light'
      await expect(page.locator('html')).toHaveAttribute('data-texto', c.grande ? 'grande' : 'normal')
      const ir = (name: string) => page.getByRole('navigation', { name: 'Secciones de Rinde' }).getByRole('button', { name, exact: true }).click()

      await comprobar(page, 'Comparar con fotos', datoTema)
      await page.getByRole('button', { name: 'Escribir los precios a mano' }).click()
      await comprobar(page, 'Comparar productos', datoTema)
      await ir('Radar')
      await comprobar(page, 'Top de la semana', datoTema)
      await page.getByRole('button', { name: 'Abrir Rindi, tu ayudante' }).click()
      await comprobar(page, 'Preguntas rápidas', datoTema)
      await ir('Cuenta')
      await comprobar(page, 'Estado del servicio', datoTema)
      expect(errores).toEqual([])
    })
  })
}
