import { expect, test, type Page } from '@playwright/test'

// Fotos reales de Open Prices con respuestas simuladas. Véase tests/fotos/README.md.
async function simularLectura(page: Page, products: object[]) {
  await page.route('**/api/gemini/scan', (route) => {
    const imagenes = route.request().postDataJSON().images
    expect(imagenes).toHaveLength(1)
    expect(imagenes[0].mimeType).toBe('image/jpeg')
    return route.fulfill({ json: { text: JSON.stringify({ products }) } })
  })
}

const datos = { unit: 'g', is_fake_offer_suspect: false, ai_notes: '' }

test('galería conserva la foto al reconectar y una lectura sin precio no da ganador', async ({ page, context }) => {
  await simularLectura(page, [{ ...datos, product_name: 'Nesquik', price: null, quantity: 375 }])
  await page.goto('/app/')
  await context.setOffline(true)
  await page.getByLabel(/Elegir de la galería la foto de los dos productos juntos/).setInputFiles('tests/fotos/3_before.jpg')
  const aviso = page.getByText('Sin internet no se pueden leer las etiquetas.')
  await expect(aviso).toBeVisible()
  await context.setOffline(false)
  await expect(aviso).toBeHidden()
  await page.getByRole('button', { name: 'Comparar', exact: true }).click()
  await expect(page.getByText('Producto A: revisa precio.')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Repetir foto conjunta' })).toHaveCount(1)
  await expect(page.getByRole('button', { name: 'Sumar ganador a la lista' })).toHaveCount(0)
  await expect(page.getByRole('region', { name: 'Resultado', exact: true })).toHaveCount(0)
})

test('dos productos en una foto permiten sumar el ganador y conservarlo al recargar', async ({ page }) => {
  await simularLectura(page, [
    { ...datos, product_name: 'Porcini mushrooms', price: 5.99, quantity: 14 },
    { ...datos, product_name: 'Mushroom medley', price: 4.99, quantity: 14 },
  ])
  await page.goto('/app/')
  await page.getByLabel(/Elegir de la galería la foto de los dos productos juntos/).setInputFiles('tests/fotos/2_before.jpg')
  await page.getByRole('button', { name: 'Comparar', exact: true }).click()
  await page.getByRole('button', { name: 'Sumar ganador a la lista' }).click()
  await expect(page.getByRole('button', { name: 'Ganador en tu lista' })).toBeDisabled()
  await page.reload()
  const lista = page.getByRole('region', { name: 'Lista y presupuesto' })
  await expect(lista.getByLabel('Precio previsto de Mushroom medley')).toHaveValue('4.99')
  await expect(lista.getByText('Porcini mushrooms')).toHaveCount(0)
})
