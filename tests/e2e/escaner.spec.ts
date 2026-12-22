import { expect, test, type Page } from '@playwright/test'

/** Etiquetas y respuestas 100 % ficticias; Gemini se simula interceptando el endpoint local. */
const producto = (product_name: string, price: number | null, quantity: number, unit: string) => ({
  product_name,
  price,
  quantity,
  unit,
  is_fake_offer_suspect: false,
  ai_notes: '',
})

async function fotoFicticia(page: Page) {
  await page.setContent('<h1>Etiqueta ficticia</h1>')
  return page.locator('h1').screenshot()
}

async function simularGemini(page: Page, products: object[]) {
  await page.route('**/api/gemini/scan', (route) => route.fulfill({ json: { text: JSON.stringify({ products }) } }))
}

test('una foto solo en B sigue siendo B al corregir a mano', async ({ page }) => {
  await simularGemini(page, [producto('Arroz Prueba 2 kg', 2.3, 2000, 'g')])
  const imagen = await fotoFicticia(page)
  await page.goto('/app/')
  await page.getByRole('button', { name: /Usar dos fotos/ }).click()
  await page.getByLabel('Tomar foto del producto B').setInputFiles({ name: 'b.png', mimeType: 'image/png', buffer: imagen })
  await page.getByRole('button', { name: 'Comparar', exact: true }).click()

  await expect(page.getByText('Producto A: no se pudo leer. Repite la foto o escribe sus datos.')).toBeVisible()
  await page.getByRole('button', { name: 'Corregir a mano' }).click()
  await expect(page.getByRole('group', { name: 'Producto B' }).getByLabel('Nombre')).toHaveValue('Arroz Prueba 2 kg')
  await expect(page.getByRole('group', { name: 'Producto A' }).getByLabel('Nombre')).toHaveValue('')
})

test('respuesta parcial: dice qué revisar, ofrece repetir la foto y conserva lo válido', async ({ page }) => {
  await simularGemini(page, [producto('Aceite Prueba 1 L', 3.2, 1000, 'ml'), producto('Aceite Prueba 900 ml', null, 900, 'ml')])
  const imagen = await fotoFicticia(page)
  await page.goto('/app/')
  await page.getByRole('button', { name: /Usar dos fotos/ }).click()
  await page.getByLabel('Tomar foto del producto A').setInputFiles({ name: 'a.png', mimeType: 'image/png', buffer: imagen })
  await page.getByLabel('Tomar foto del producto B').setInputFiles({ name: 'b.png', mimeType: 'image/png', buffer: imagen })
  await page.getByRole('button', { name: 'Comparar', exact: true }).click()

  await expect(page.getByText('Producto B: revisa precio.')).toBeVisible()
  const duelo = page.locator('section').filter({ has: page.getByRole('heading', { name: 'Comparar con fotos' }) })
  await expect(duelo.getByText(/te ahorras/)).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Repetir foto B' })).toBeVisible()

  await page.getByRole('button', { name: 'Corregir a mano' }).click()
  const b = page.getByRole('group', { name: 'Producto B' })
  await expect(b.getByLabel('Nombre')).toHaveValue('Aceite Prueba 900 ml')
  await expect(b.getByLabel('Cantidad')).toHaveValue('900')
})

test('volver de la cámara sin foto no cambia nada', async ({ page }) => {
  await page.goto('/app/')
  await page.getByRole('button', { name: /Usar dos fotos/ }).click()
  const comparar = page.getByRole('button', { name: 'Comparar', exact: true })
  await expect(comparar).toBeDisabled()
  await page.getByLabel('Tomar foto del producto A').setInputFiles([])
  await expect(comparar).toBeDisabled()
  await expect(page.getByText('Toma al menos una foto', { exact: true })).toBeVisible()
  await expect(page.getByRole('alert')).toHaveCount(0)
})

test('una foto con ambos productos compara A y B, y la misma foto no vuelve a gastar lectura', async ({ page }) => {
  let llamadas = 0
  await page.route('**/api/gemini/scan', (route) => {
    llamadas++
    return route.fulfill({ json: { text: JSON.stringify({ products: [producto('Leche Prueba 1 L', 1.1, 1000, 'ml'), producto('Leche Prueba 2 L', 2.0, 2000, 'ml')] }) } })
  })
  const imagen = await fotoFicticia(page)
  await page.goto('/app/')
  await page.getByLabel('Tomar foto de los dos productos juntos').setInputFiles({ name: 'ab.png', mimeType: 'image/png', buffer: imagen })
  await page.getByRole('button', { name: 'Comparar', exact: true }).click()
  const duelo = page.locator('section').filter({ has: page.getByRole('heading', { name: 'Comparar con fotos' }) })
  await expect(duelo.getByText(/te ahorras/).first()).toBeVisible()
  await page.getByRole('button', { name: 'Nueva comparación' }).click()
  await page.getByLabel('Tomar foto de los dos productos juntos').setInputFiles({ name: 'ab.png', mimeType: 'image/png', buffer: imagen })
  await page.getByRole('button', { name: 'Comparar', exact: true }).click()
  await expect(duelo.getByText(/te ahorras/).first()).toBeVisible()
  expect(llamadas).toBe(1)
})

test('código de barras: primera vez guarda y la segunda compara sin IA', async ({ page }) => {
  let llamadas = 0
  const zona = () => page.getByRole('region', { name: 'Código de barras' })
  await page.route('**/api/gemini/scan', (route) => { llamadas++; return route.abort() })
  await page.goto('/app/')
  await page.getByRole('button', { name: 'Leer código de barras' }).click()
  await zona().getByLabel('Números del código').fill('7861234567890')
  await zona().getByRole('button', { name: 'Buscar', exact: true }).click()
  await expect(page.getByRole('alert').filter({ hasText: 'Revisa el código' })).toBeVisible()
  await zona().getByLabel('Números del código').fill('7861234567898')
  await zona().getByRole('button', { name: 'Buscar', exact: true }).click()
  await zona().getByLabel('Producto', { exact: true }).fill('Galletas Prueba 400 g')
  await zona().getByLabel('Precio en percha hoy (USD)').fill('2')
  await zona().getByLabel('Cantidad').fill('400')
  await zona().getByRole('button', { name: 'Guardar precio' }).click()
  await expect(page.getByText('Guardado. La próxima vez')).toBeVisible()

  await zona().getByRole('button', { name: 'Buscar', exact: true }).click()
  await expect(page.getByText('Último precio guardado · hoy')).toBeVisible()
  await zona().getByLabel('Precio en percha hoy (USD)').fill('2.20')
  await zona().getByRole('button', { name: 'Comparar y guardar' }).click()
  await expect(page.getByText(/Subió 10 %/)).toBeVisible()
  expect(llamadas).toBe(0)
})

test('con 3x2 el titular y el ganador del Escáner cambian: no quedan dos veredictos', async ({ page }) => {
  await simularGemini(page, [producto('Galletas Prueba 200 g', 1.2, 200, 'g'), producto('Galletas Prueba 500 g', 2.7, 500, 'g')])
  const imagen = await fotoFicticia(page)
  await page.goto('/app/')
  await page.getByLabel('Tomar foto de los dos productos juntos').setInputFiles({ name: 'f.png', mimeType: 'image/png', buffer: imagen })
  await page.getByRole('button', { name: 'Comparar', exact: true }).click()
  const resultado = page.getByRole('region', { name: 'Resultado' })
  await expect(resultado.getByText('Conviene B', { exact: true })).toBeVisible()

  await page.getByRole('button', { name: /Hay promoción/ }).click()
  await page.getByRole('group', { name: 'Producto A' }).getByLabel('¿Tiene promoción?').selectOption('3x2')
  await expect(resultado.getByText('Conviene A', { exact: true })).toBeVisible()
  await expect(resultado.getByText('Te ahorras 26 % en cada 100 g.')).toBeVisible()
  await expect(resultado.getByText(/lleva 3 unidades de A y paga/)).toBeVisible()
  await expect(resultado.getByText('Conviene B', { exact: true })).toHaveCount(0)
})

test('si solo se lee A en la foto conjunta se puede repetir la foto de ambos', async ({ page }) => {
  await simularGemini(page, [producto('Arroz Prueba', 2, 500, 'g')])
  const imagen = await fotoFicticia(page)
  await page.goto('/app/')
  const foto = page.getByLabel('Tomar foto de los dos productos juntos')
  await foto.setInputFiles({ name: 'ab.png', mimeType: 'image/png', buffer: imagen })
  const comparar = page.getByRole('button', { name: 'Comparar', exact: true })
  await comparar.click()
  await expect(page.getByText(/Producto B: no se pudo leer/)).toBeVisible()
  await page.getByRole('button', { name: 'Repetir foto conjunta' }).click()
  await expect(comparar).toBeDisabled()
  await expect(foto).toBeFocused()
})
