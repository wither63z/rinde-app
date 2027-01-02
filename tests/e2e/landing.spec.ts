import { expect, test } from '@playwright/test'

/** Landing: accesos en una fila, demo con el motor real y ecosistema usable con teclado. Datos ficticios. */
for (const [width, height, enFila] of [[320, 568, false], [375, 812, false], [768, 1024, true], [1024, 768, true], [1440, 900, true]] as const) {
  test(`landing a ${width} px: sin desborde y accesos ${enFila ? 'en una fila' : 'apilados'}`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    for (const tab of await page.getByRole('tab').all()) {
      await tab.click()
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0)
    }
    const accesos = page.locator('[data-accesos]')
    await expect(accesos).toHaveCount(2)
    for (const grupo of await accesos.all()) {
      // Todas en el mismo instante: medidas de una en una, un desplazamiento en curso las hace parecer desalineadas.
      const cajas = await grupo.locator(':scope > a, :scope > button').evaluateAll((botones) =>
        botones.map((b) => { const { x, y, width, height } = b.getBoundingClientRect(); return { x, y, width, height } }))
      expect(cajas).toHaveLength(3)
      expect(new Set(cajas.map((c) => Math.round(c.y))).size).toBe(enFila ? 1 : 3)
      for (const c of cajas) {
        expect(c.height).toBeGreaterThanOrEqual(44)
        expect(c.x + c.width).toBeLessThanOrEqual(width)
      }
    }
  })
}

test('la promesa y los tres accesos se ven sin desplazarse a 1440 × 900', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toBeInViewport({ ratio: 1 })
  await expect(page.locator('[data-accesos]').first()).toBeInViewport({ ratio: 1 })
})

test('el teléfono muestra el veredicto de cada caso', async ({ page }) => {
  await page.goto('/')
  const ejemplos = page.getByRole('group', { name: 'Elegir ejemplo' })
  const telefono = page.getByRole('figure')
  await expect(telefono.getByText('Conviene A')).toBeVisible()
  await ejemplos.getByRole('button', { name: 'Promo 3x2 + IVA' }).click()
  await expect(telefono.getByText('Conviene B')).toBeVisible()
  await expect(telefono.getByText(/sale a \$3,45/)).toBeVisible()
  await ejemplos.getByRole('button', { name: 'Trae menos que antes' }).click()
  await expect(telefono.getByText(/11 % menos galletas/)).toBeVisible()
})

test('ecosistema: cuatro pestañas con flechas, Inicio y Fin', async ({ page }) => {
  await page.goto('/')
  const activa = page.getByRole('tab', { selected: true })
  const panel = page.getByRole('tabpanel')
  await expect(page.getByRole('tab')).toHaveCount(4)
  await activa.focus()
  await page.keyboard.press('ArrowLeft')
  await expect(activa).toHaveText('Radar')
  await expect(activa).toBeFocused()
  await page.keyboard.press('Home')
  await page.keyboard.press('ArrowRight')
  await expect(activa).toHaveText('Código de barras')
  await expect(panel.getByRole('img')).toBeVisible()
  await expect(panel).toHaveAccessibleName('Código de barras')
})

test('Rindi contesta la pregunta que se toca', async ({ page }) => {
  await page.goto('/')
  const rindi = page.getByRole('region', { name: '¿Dudas? Pregúntale a Rindi' })
  await expect(rindi.getByText(/suele incluir el IVA del 15 %/)).toBeVisible()
  await rindi.getByRole('button', { name: '¿Puedo usar libras u onzas?' }).click()
  await expect(rindi.getByText(/Rinde las convierte a gramos/)).toBeVisible()
})

test('los videos no se descargan hasta que alguien los pide y se ve uno a la vez', async ({ page }) => {
  const pedidos: string[] = []
  page.on('request', (r) => { if (r.url().endsWith('.mp4')) pedidos.push(r.url()) })
  await page.goto('/')
  const videos = page.getByRole('region', { name: 'Míralo en video' })
  await videos.scrollIntoViewIfNeeded()
  await expect(videos.getByRole('button')).toHaveCount(5)
  expect(pedidos).toHaveLength(0)
  await videos.getByRole('button', { name: /El chocolate/ }).click()
  await expect(videos.locator('video')).toHaveAttribute('src', /^blob:/)
  expect(pedidos.map((u) => new URL(u).pathname)).toEqual(['/landing/videos/chocolate.mp4'])
  await expect.poll(() => videos.locator('video').evaluate((v: HTMLVideoElement) => v.duration)).toBeGreaterThan(20)
  await videos.getByRole('button', { name: /Otro ya cayó/ }).click()
  await expect(videos.locator('video')).toHaveCount(1)
})

test('si un video no carga, lo dice y deja intentar otra vez', async ({ page }) => {
  await page.route('**/radar.mp4', (r) => r.abort())
  await page.goto('/')
  const videos = page.getByRole('region', { name: 'Míralo en video' })
  await videos.getByRole('button', { name: /Otro ya cayó/ }).click()
  await expect(videos.getByText('No se pudo cargar el video.')).toBeVisible()
  await page.unroute('**/radar.mp4')
  await videos.getByRole('button', { name: 'Intentar otra vez' }).click()
  await expect(videos.locator('video')).toHaveAttribute('src', /^blob:/)
})

test('al bajar, cada bloque entra una vez y nada queda oculto', async ({ page }) => {
  await page.goto('/')
  const enEspera = page.locator('[data-espera]')
  await expect.poll(() => enEspera.count()).toBeGreaterThan(5)
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }))
  await expect(enEspera).toHaveCount(0)
})

test('con movimiento reducido todo se ve desde el inicio', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(page.locator('[data-espera]')).toHaveCount(0)
})
