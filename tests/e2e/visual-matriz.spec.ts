import { expect, test } from '@playwright/test'
import { comprobar } from './revisarPantalla.js'

/**
 * Punto 37 del plan v2: cinco secciones de 320 a 1440 px, claro y oscuro, texto normal y grande.
 * Complementa tema-accesibilidad (oscuro + grande a 375 y 1440) y responsive (claro, solo distribución).
 * revisarPantalla mide contraste WCAG, tamaño de los toques, nombres y superposiciones.
 */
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
