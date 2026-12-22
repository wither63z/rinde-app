import { expect, test, type Page } from '@playwright/test'

const CLAVE = 'rinde:lista:v1'
const item = (i: number) => ({ id: String(i), nombre: `Producto de prueba ${i}`, precio: 1, ahorro: 0 })

async function iniciar(page: Page, cantidad: number) {
  await page.addInitScript(({ clave, lista }) => {
    if (!localStorage.getItem(clave)) localStorage.setItem(clave, JSON.stringify(lista))
  }, { clave: CLAVE, lista: { version: 1, presupuesto: 0, items: Array.from({ length: cantidad }, (_, i) => item(i)) } })
  await page.goto('/app/')
  return page.getByRole('region', { name: 'Lista y presupuesto' })
}

test('un nombre solo con emojis no crea un total fantasma ni borra el formulario', async ({ page }) => {
  const lista = await iniciar(page, 1)
  const nombre = lista.getByLabel('Producto', { exact: true })
  const precio = lista.getByLabel('Precio (USD)', { exact: true })
  const guardar = lista.getByRole('button', { name: 'Agregar a la lista' })
  await nombre.fill(String.fromCodePoint(0x1F34E))
  await precio.fill('2,50')
  await guardar.click()
  await expect(lista.getByRole('alert')).toContainText('Escribe el nombre del producto')
  await expect(nombre).toHaveValue(String.fromCodePoint(0x1F34E))
  await expect(precio).toHaveValue('2,50')
  await expect(lista.getByText('$3,50', { exact: true })).toHaveCount(0)
  await expect(lista.getByRole('list', { name: 'Productos de la lista' }).getByRole('listitem')).toHaveCount(1)
  await nombre.fill('Manzana')
  await guardar.click()
  await expect(nombre).toHaveValue('')
  await expect(lista.getByRole('alert')).toHaveCount(0)
  await page.reload()
  await expect(lista.getByText('Manzana', { exact: true })).toBeVisible()
  await expect(lista.getByText('$3,50', { exact: true })).toBeVisible()
})

test('la lista llena conserva el formulario y el total antes y después de recargar', async ({ page }) => {
  const lista = await iniciar(page, 200)
  const nombre = lista.getByLabel('Producto', { exact: true })
  const precio = lista.getByLabel('Precio (USD)', { exact: true })
  await nombre.fill('No cabe todavía')
  await precio.fill('2.50')
  await lista.getByRole('button', { name: 'Agregar a la lista' }).click()
  await expect(lista.getByRole('alert')).toContainText('hasta 200 productos')
  await expect(nombre).toHaveValue('No cabe todavía')
  await expect(precio).toHaveValue('2.50')
  await expect(lista.getByText('$200,00', { exact: true })).toBeVisible()
  await expect(lista.getByText('$202,50', { exact: true })).toHaveCount(0)
  await page.reload()
  await expect(lista.getByText('$200,00', { exact: true })).toBeVisible()
  await expect(lista.getByRole('list', { name: 'Productos de la lista' }).getByRole('listitem')).toHaveCount(200)
})

test('el escáner no anuncia que guardó si no pudo escribir en el almacenamiento', async ({ page }) => {
  const products = [
    { product_name: 'Harina A', price: 2.5, quantity: 500, unit: 'g' },
    { product_name: 'Harina B', price: 4, quantity: 500, unit: 'g' },
  ].map(p => ({ ...p, is_fake_offer_suspect: false, ai_notes: '' }))
  await page.route('**/api/gemini/scan', route => route.fulfill({ json: { text: JSON.stringify({ products }) } }))
  const lista = await iniciar(page, 1)
  await page.getByLabel('Tomar foto de los dos productos juntos').setInputFiles('tests/fotos/2_before.jpg')
  await page.getByRole('button', { name: 'Comparar', exact: true }).click()
  const sumar = page.getByRole('button', { name: 'Agregar a mi lista' })
  await expect(sumar).toBeEnabled()
  await page.evaluate(clave => {
    const guardar = Storage.prototype.setItem
    Storage.prototype.setItem = function (k, v) {
      if (k === clave) throw new DOMException('Espacio agotado en pruebas', 'QuotaExceededError')
      guardar.call(this, k, v)
    }
  }, CLAVE)
  await sumar.click()
  await expect(page.getByRole('alert').filter({ hasText: 'No se pudo guardar la lista' })).toBeVisible()
  await expect(sumar).toBeEnabled()
  await expect(page.getByRole('button', { name: 'Producto agregado a tu lista' })).toHaveCount(0)
  await expect(lista.getByText('$1,00', { exact: true }).first()).toBeVisible()
  await expect(lista.getByText('$3,50', { exact: true })).toHaveCount(0)
  await page.reload()
  await expect(lista.getByRole('list', { name: 'Productos de la lista' }).getByRole('listitem')).toHaveCount(1)
})
