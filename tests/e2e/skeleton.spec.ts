import { expect, test, type Locator } from '@playwright/test'

/** Mide alto y ancho de un bloque de <main> (la silueta o el formulario real). */
async function medir(bloque: Locator) {
  return bloque.evaluate((el) => {
    const r = el.getBoundingClientRect()
    return { alto: Math.round(r.height), ancho: Math.round(r.width) }
  })
}

const VISTAS = [
  { nombre: 'móvil', width: 375, height: 812 },
  { nombre: 'escritorio', width: 1440, height: 900 },
]

for (const vista of VISTAS) {
  test(`el skeleton de Manual tiene la forma de la pantalla real (${vista.nombre})`, async ({ page }) => {
    await page.setViewportSize({ width: vista.width, height: vista.height })
    // Retrasa el chunk diferido para ver la silueta antes de la pantalla.
    await page.route('**/ManualComparisonPage-*.js', async (route) => {
      await new Promise((r) => setTimeout(r, 1500))
      await route.continue()
    })
    await page.goto('/app/')
    await page.getByRole('button', { name: 'Escribir los precios a mano' }).click()
    const cargando = page.getByRole('status').filter({ hasText: 'Cargando la comparación manual' })
    await expect(cargando).toBeAttached()
    const silueta = await medir(cargando)
    await expect(page.getByRole('heading', { name: 'Comparar productos' })).toBeVisible()
    const real = await medir(page.locator('main form').first())
    console.log(`[medida ${vista.nombre}] skeleton ${silueta.ancho}x${silueta.alto} · real ${real.ancho}x${real.alto}`)
    expect(silueta.ancho).toBe(real.ancho)
    expect(silueta.alto / real.alto).toBeGreaterThan(0.85)
    expect(silueta.alto / real.alto).toBeLessThan(1.15)
  })
}
