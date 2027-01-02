import { devices, expect, test } from '@playwright/test'
import { leerCarga, limitar, mediana, sensores, type Perfil } from '../apoyo/medirCarga'

/**
 * Punto 39 del plan v2: tiempos de carga y respuesta con CPU y red limitadas (Chromium, CDP).
 * Mide y anota en el registro (líneas RINDE-MEDIDA); no fija umbrales. Los números dependen de la máquina
 * que corre la prueba: la CPU se frena «N veces» respecto a ella. No sustituye un teléfono real.
 * Red: «4G lento» con los parámetros de Lighthouse (150 ms, 1638 kbit/s) y «3G» con los de DevTools
 * (562,5 ms, 1440/675 kbit/s). Sin service worker y con caché vacía en cada repetición.
 */
const PERFILES: (Perfil & { veces: number })[] = [
  { nombre: 'sin-limites', cpu: 1, red: null, veces: 3 },
  { nombre: 'gama-baja-4g-lento', cpu: 4, red: { latencia: 150, bajada: 1638.4, subida: 750 }, veces: 3 },
  { nombre: 'gama-muy-baja-3g', cpu: 6, red: { latencia: 562.5, bajada: 1440, subida: 675 }, veces: 2 },
]

test.describe.configure({ mode: 'serial' })

for (const perfil of PERFILES) {
  test(`carga y primera comparación: ${perfil.nombre}`, async ({ browser }) => {
    test.setTimeout(420_000)
    const filas: Record<string, number>[] = []
    for (let i = 0; i < perfil.veces; i++) {
      const contexto = await browser.newContext({ ...devices['Pixel 7'], baseURL: 'http://127.0.0.1:4175', serviceWorkers: 'block',
        storageState: { cookies: [], origins: [] } })
      const page = await contexto.newPage()
      await page.route('**/api/gemini/boletin', r => r.fulfill({ json: { notas: [] } }))
      page.on('pageerror', e => console.log(`RINDE-MEDIDA error-de-pagina ${e.message}`))
      await page.addInitScript(sensores)
      await limitar(page, perfil)

      // Primera visita (sin el estado inicial que la configuración pone a cada contexto): hasta ver los términos.
      await page.goto('/app/', { waitUntil: 'commit' })
      const primera = await leerCarga(page, 'Términos y Condiciones de Rinde')
      // Quien ya aceptó: la app lista para comparar, con caché vacía.
      await page.evaluate(() => {
        localStorage.setItem('rinde:terminos', '1.0')
        localStorage.setItem('rinde:onboarding:v1', '{"visto":true}')
      })
      await contexto.clearCookies()
      const cdp = await contexto.newCDPSession(page)
      await cdp.send('Network.clearBrowserCache')
      await page.reload({ waitUntil: 'commit' })
      const fria = await leerCarga(page, 'Comparar con fotos')
      await page.reload({ waitUntil: 'commit' })
      const caliente = await leerCarga(page, 'Comparar con fotos')

      // Respuesta al usar Manual: abrir la pestaña y escribir dos precios con el teclado.
      const antes = await page.evaluate(() => performance.now())
      await page.getByRole('button', { name: 'Escribir los precios a mano' }).click()
      await expect(page.getByRole('heading', { name: 'Comparar productos' })).toBeVisible({ timeout: 60_000 })
      for (const [lado, precio, atajo] of [['A', '2,40', '500 g'], ['B', '1,50', '250 g']] as const) {
        const grupo = page.getByRole('group', { name: 'Producto ' + lado, exact: true })
        await grupo.getByLabel('Precio del cartel').click()
        await page.keyboard.type(precio)
        await grupo.getByRole('button', { name: `${atajo} para el producto ${lado}`, exact: true }).click()
      }
      await expect(page.getByRole('region', { name: 'Resultado', exact: true })).toContainText('Conviene A', { timeout: 60_000 })
      const uso = await page.evaluate((antes) => {
        const r = (window as unknown as { __rinde: { eventos: Record<string, number>; titulos: Record<string, number> } }).__rinde
        return {
          abrirManual: Math.round((r.titulos['Comparar productos'] ?? NaN) - antes),
          toqueMasLento: Math.round(Math.max(0, ...Object.values(r.eventos))),
          teclaMasLenta: Math.round(Math.max(r.eventos['keydown'] ?? 0, r.eventos['keyup'] ?? 0, r.eventos['keypress'] ?? 0)),
        }
      }, antes)
      const fila = {
        primeraVisitaUsable: primera.usable, fcp: fria.fcp, lcp: fria.lcp, ttfb: fria.ttfb, usableFria: fria.usable,
        usableCaliente: caliente.usable, bloqueoFria: fria.bloqueo, tareasLargasFria: fria.tareasLargas,
        peticiones: fria.peticiones, kbTransferidos: fria.kbTransferidos, kbCalienteTransferidos: caliente.kbTransferidos,
        kbJs: fria.kbJs, ...uso,
      }
      filas.push(fila)
      console.log(`RINDE-MEDIDA ${perfil.nombre} vuelta=${i + 1} ${JSON.stringify(fila)}`)
      await contexto.close()
    }
    const claves = Object.keys(filas[0] ?? {})
    const resumen = Object.fromEntries(claves.map(k => [k, mediana(filas.map(f => f[k]!))]))
    console.log(`RINDE-MEDIDA ${perfil.nombre} mediana(${filas.length}) ${JSON.stringify(resumen)}`)
    expect(Number.isFinite(resumen['usableFria'])).toBe(true)
  })
}
