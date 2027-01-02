import { expect, test, type Page } from '@playwright/test'

const nav = (page: Page) => page.getByRole('navigation', { name: 'Secciones de Rinde' })
const ir = (page: Page, nombre: string) => nav(page).getByRole('button', { name: nombre, exact: true }).click()

async function guardarDuelo(page: Page) {
  await page.goto('/app/')
  await page.getByRole('button', { name: 'Escribir los precios a mano' }).click()
  for (const [lado, nombre, precio, cantidad] of [
    ['A', 'Jabón ficticio', '4,50', '20'], ['B', 'Recarga ficticia', '8,75', '35'],
  ]) {
    const producto = page.getByRole('group', { name: `Producto ${lado}`, exact: true })
    await producto.getByLabel('Nombre (opcional)').fill(nombre)
    await producto.getByLabel('Precio del cartel').fill(precio)
    await producto.getByLabel('Cantidad').fill(cantidad)
    const unidad = producto.locator('select').first()
    await unidad.selectOption({ label: 'usos o lavadas' })
  }
  const resultado = page.getByRole('region', { name: 'Resultado' })
  await expect(resultado.getByText('$0,225', { exact: true })).toBeVisible()
  await expect(resultado.getByText('$0,23', { exact: true })).toHaveCount(0)
  await page.getByRole('button', { name: 'Guardar comparación' }).click()
  await expect(page.getByText('Comparación guardada.')).toBeVisible()
}

test('precisión por uso y aviso antes de guardar otro precio', async ({ page }) => {
  await guardarDuelo(page)
  await page.getByRole('group', { name: 'Producto A', exact: true }).getByLabel('Precio del cartel').fill('4,00')
  await expect(page.getByText('Precio más bajo que has registrado')).toBeVisible()
})

test('ahorro de la semana y un precio recordado se agrega a la lista', async ({ page }) => {
  await guardarDuelo(page)
  await ir(page, 'Radar')
  const resumen = page.getByRole('region', { name: 'Ahorro de los últimos 7 días' })
  await expect(resumen).toContainText('Jabón ficticio')
  await expect(resumen).toContainText('10 %')
  await expect(resumen).toContainText(/\$[0-9],[0-9]{2}/)
  const memoria = page.getByRole('region', { name: 'Precios recordados' })
  const jabon = memoria.getByRole('listitem').filter({ hasText: 'Jabón ficticio' })
  await expect(jabon).toContainText('$0,225')
  const agregar = jabon.getByRole('button', { name: 'Agregar a mi lista' })
  await expect(agregar).toBeVisible()
  expect((await agregar.boundingBox())?.height).toBeGreaterThanOrEqual(44)
  await agregar.click()
  await ir(page, 'Escáner')
  const lista = page.getByRole('region', { name: 'Lista y presupuesto' })
  await expect(lista).toContainText('Jabón ficticio')
  await page.evaluate(() => Object.defineProperty(navigator, 'canShare', { value: () => false }))
  const descarga = page.waitForEvent('download')
  await lista.getByRole('button', { name: 'Compartir como imagen' }).click()
  expect((await descarga).suggestedFilename()).toBe('rinde-tarjeta.png')
})

test('Atrás y Adelante recorren las secciones dentro de la app', async ({ page }) => {
  await page.goto('/app/')
  await ir(page, 'Radar')
  await ir(page, 'Cuenta')
  await expect(page).toHaveURL(/\/app\/#cuenta$/)
  await page.goBack()
  await expect(page).toHaveURL(/\/app\/#radar$/)
  await expect(page.getByRole('heading', { name: 'Radar', exact: true })).toBeVisible()
  await page.goBack()
  await expect(nav(page).getByRole('button', { name: 'Escáner' })).toHaveAttribute('aria-current', 'page')
  await page.goForward()
  await expect(page.getByRole('heading', { name: 'Radar', exact: true })).toBeVisible()
})

test('los pasos del inicio de sesión no sacan a la persona de Cuenta', async ({ page }) => {
  await page.goto('/app/')
  await ir(page, 'Cuenta')
  // Clerk guarda sus pasos en la dirección: #/factor-one, #/sso-callback…
  await page.evaluate(() => { window.location.hash = '#/factor-one' })
  await expect(page).toHaveURL(/#\/factor-one$/)
  await page.waitForTimeout(300)
  await expect(nav(page).getByRole('button', { name: 'Cuenta' })).toHaveAttribute('aria-current', 'page')
})

test('código en vivo simulado se rellena y libera la cámara', async ({ page }) => {
  await page.addInitScript(() => {
    const stream = new MediaStream()
    Object.defineProperty(stream, 'getTracks', { value: () => [{ stop: () => { document.documentElement.dataset.camara = 'cerrada' } }] })
    Object.defineProperty(navigator.mediaDevices, 'getUserMedia', { value: async () => stream })
    Object.defineProperty(HTMLVideoElement.prototype, 'play', { value: async function (this: HTMLVideoElement) {
      Object.defineProperty(this, 'readyState', { value: 2 })
    } })
    // EAN-13 sintético con dígito de control válido.
    Object.defineProperty(window, 'BarcodeDetector', { value: class {
      async detect() { return [{ rawValue: '2000000000015' }] }
    } })
  })
  await page.goto('/app/')
  await page.getByRole('button', { name: /Leer código de barras/ }).click()
  await page.getByRole('button', { name: 'Escanear en vivo' }).click()
  await expect(page.getByLabel('Números del código')).toHaveValue('2000000000015')
  await expect(page.getByLabel('Vista previa de la cámara')).toHaveCount(0)
  await expect(page.locator('html')).toHaveAttribute('data-camara', 'cerrada')
})

test('el reporte de texto sigue disponible cuando la foto no se puede subir', async ({ page }) => {
  // Un archivo dañado falla al prepararlo, igual que una subida rechazada.
  const buffer = Buffer.from('esto no es una imagen')
  await page.goto('/app/')
  await ir(page, 'Radar')
  await page.getByLabel('Producto', { exact: true }).fill('Harina ficticia')
  await page.getByLabel('Descripción').fill('El precio final de prueba quedó por debajo del cartel anterior.')
  await expect(page.getByText(/La foto se guarda en línea/)).toBeVisible()
  await page.getByLabel('Adjuntar foto del cartel (opcional)').setInputFiles({ name: 'cartel.png', mimeType: 'image/png', buffer })
  await page.getByRole('button', { name: 'Enviar reporte' }).click()
  await expect(page.getByText(/No pudimos adjuntar la foto/)).toBeVisible()
  await expect(page.getByText(/Reporte recibido/)).toBeVisible()
})
