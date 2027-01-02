import { expect, type CDPSession, type Page } from '@playwright/test'

/** Perfil de teléfono simulado: CPU más lenta (veces) y red limitada (ms, kbit/s). null = sin límite. */
export interface Perfil { nombre: string; cpu: number; red: { latencia: number; bajada: number; subida: number } | null }

/** Antes de que corra la app: anota pintados, tareas largas, toques y cuándo aparece cada título. */
export function sensores() {
  const w = window as unknown as { __rinde: { largas: number[]; eventos: Record<string, number>; titulos: Record<string, number> } }
  w.__rinde = { largas: [], eventos: {}, titulos: {} }
  const r = w.__rinde
  new PerformanceObserver(l => { for (const e of l.getEntries()) r.largas.push(e.duration) }).observe({ type: 'longtask', buffered: true })
  new PerformanceObserver(l => {
    for (const e of l.getEntries()) r.eventos[e.name] = Math.max(r.eventos[e.name] ?? 0, e.duration)
  }).observe({ type: 'event', durationThreshold: 16, buffered: true } as PerformanceObserverInit)
  new PerformanceObserver(() => undefined).observe({ type: 'largest-contentful-paint', buffered: true })
  const buscar = () => {
    for (const h of document.querySelectorAll('h1, h2, h3')) {
      const t = h.textContent?.trim() ?? ''
      if (t && r.titulos[t] === undefined) r.titulos[t] = performance.now()
    }
  }
  new MutationObserver(buscar).observe(document, { childList: true, subtree: true })
}

/** Entrada: página y perfil · Proceso: CDP de Chromium · Salida: la página ya limitada. */
export async function limitar(page: Page, perfil: Perfil): Promise<CDPSession> {
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: perfil.cpu })
  if (perfil.red) {
    await cdp.send('Network.enable')
    await cdp.send('Network.emulateNetworkConditions', {
      offline: false,
      latency: perfil.red.latencia,
      downloadThroughput: (perfil.red.bajada * 1024) / 8,
      uploadThroughput: (perfil.red.subida * 1024) / 8,
    })
  }
  return cdp
}

/** Entrada: título que indica que la pantalla sirve · Salida: tiempos (ms desde la navegación) y bytes. */
export async function leerCarga(page: Page, titulo: string) {
  try {
    await expect(page.getByRole('heading', { name: titulo, exact: true })).toBeVisible({ timeout: 120_000 })
  } catch (error) {
    const texto = await page.evaluate(() => document.body?.innerText.slice(0, 300) ?? '(sin body)').catch(String)
    console.log(`RINDE-MEDIDA diagnostico url=${page.url()} texto=${JSON.stringify(texto)}`)
    throw error
  }
  return page.evaluate((titulo) => {
    const r = (window as unknown as { __rinde: { largas: number[]; titulos: Record<string, number> } }).__rinde
    const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming
    const recursos = performance.getEntriesByType('resource') as PerformanceResourceTiming[]
    const js = recursos.filter(e => e.name.split('?')[0]!.endsWith('.js'))
    const suma = (l: PerformanceResourceTiming[], k: 'transferSize' | 'decodedBodySize') => l.reduce((s, e) => s + e[k], 0)
    const lcp = performance.getEntriesByType('largest-contentful-paint').at(-1)
    const usable = r.titulos[titulo] ?? NaN
    return {
      ttfb: Math.round(nav.responseStart),
      fcp: Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? NaN),
      lcp: Math.round(lcp?.startTime ?? NaN),
      usable: Math.round(usable),
      bloqueo: Math.round(r.largas.reduce((s, d) => s + Math.max(0, d - 50), 0)),
      tareasLargas: r.largas.length,
      peticiones: recursos.length + 1,
      kbTransferidos: Math.round((nav.transferSize + suma(recursos, 'transferSize')) / 1024),
      kbJs: Math.round(suma(js, 'decodedBodySize') / 1024),
    }
  }, titulo)
}

export const mediana = (l: number[]) => {
  const o = [...l].sort((a, b) => a - b)
  const m = Math.floor(o.length / 2)
  return o.length % 2 ? o[m]! : Math.round((o[m - 1]! + o[m]!) / 2)
}
