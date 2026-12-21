import { readFile } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'

async function escanear(page: Page) {
  const products = ['Norte', 'Sur'].map((nombre, i) => ({
    product_name: 'Avena ficticia ' + nombre, price: 2 + i, quantity: 500, unit: 'g',
    is_fake_offer_suspect: false, ai_notes: '',
  }))
  await page.route('**/api/gemini/scan', route => route.fulfill({ json: { text: JSON.stringify({ products }) } }))
  await page.setContent('<h1>Dos etiquetas ficticias de avena</h1>')
  const buffer = await page.locator('h1').screenshot()
  await page.goto('/app/')
  await page.getByLabel('Tomar foto de los dos productos juntos').setInputFiles({ name: 'avena.png', mimeType: 'image/png', buffer })
  await page.getByRole('button', { name: 'Comparar', exact: true }).click()
  await expect(page.getByText('Conviene A', { exact: true }).first()).toBeVisible()
}

async function abrirRadar(page: Page) {
  await page.addInitScript(() => {
    const ahora = new Date().toISOString()
    const alerta = {
      id: 'avena-demo', product_name: 'Avena ficticia', store_name: 'Mercado ficticio',
      category: 'despensa', alert_type: 'oferta_real', status: 'verificado',
      description: 'Precio de prueba.', created_at: ahora, verified_at: ahora,
    }
    localStorage.setItem('rinde:mock:v1', JSON.stringify({ scans: [], alerts: [alerta] }))
  })
  await page.goto('/app/')
  await page.getByRole('navigation').getByRole('button', { name: 'Radar', exact: true }).click()
}

for (const [pantalla, abrir, texto] of [
  ['Escáner', escanear, 'Conviene Avena ficticia Norte'],
  ['Radar', abrirRadar, 'Mercado ficticio'],
] as const) {
  const boton = pantalla === 'Radar' ? 'Compartir tarjeta de Avena ficticia' : 'Compartir tarjeta'
  test(`${pantalla} comparte el PNG y el texto del resultado`, async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperties(navigator, {
        canShare: { value: (data: ShareData) => data.files?.length === 1 },
        share: { value: async ({ files, text }: ShareData) => {
          const archivo = files?.[0]
          if (!archivo) throw new Error('Falta la tarjeta')
          const imagen = await createImageBitmap(archivo)
          document.body.dataset.tarjeta = [archivo.name, archivo.type, imagen.width, imagen.height, text].join('|')
          imagen.close()
        } },
      })
    })
    await abrir(page)
    await page.getByRole('button', { name: boton, exact: true }).click()
    await expect(page.getByText('Tarjeta compartida.', { exact: true })).toBeVisible()
    const tarjeta = await page.locator('body').getAttribute('data-tarjeta')
    expect(tarjeta).toContain('rinde-tarjeta.png|image/png|800|500|')
    expect(tarjeta).toContain(texto)
    expect(tarjeta).toContain('Calculado con Rinde.')
  })

  test(`${pantalla} descarga la tarjeta cuando no puede compartir archivos`, async ({ page }) => {
    await page.addInitScript(() => Object.defineProperty(navigator, 'canShare', { value: () => false }))
    await abrir(page)
    const descarga = page.waitForEvent('download')
    await page.getByRole('button', { name: boton, exact: true }).click()
    const archivo = await descarga
    expect(archivo.suggestedFilename()).toBe('rinde-tarjeta.png')
    const png = await readFile(await archivo.path())
    expect(png.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a')
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([800, 500])
    await expect(page.getByText('Tarjeta descargada como imagen.')).toBeVisible()
  })
}
