import { expect, test } from '@playwright/test'

// Primera visita: sin estado guardado, la bienvenida aparece, se recorre y no vuelve a salir.
test.use({ storageState: { cookies: [], origins: [] } })

test.beforeEach(async ({ page }) => {
  await page.goto('/app/')
  await page.getByRole('checkbox', { name: /He leído y estoy de acuerdo/ }).check()
  await page.getByRole('button', { name: 'Continuar' }).click()
})

test('bienvenida de 3 pasos descartable y entrada directa al Escáner sin cuenta', async ({ page }) => {
  const dialogo = page.getByRole('dialog')
  await expect(dialogo.getByRole('heading', { name: 'Compara a mano' })).toBeVisible()
  await expect(dialogo.getByText('Escribe el precio y la cantidad. Si ya abriste Rinde, puedes comparar sin internet.')).toBeVisible()
  await expect(dialogo.getByRole('button', { name: 'Empezar' })).toBeVisible()
  await dialogo.getByRole('button', { name: 'Siguiente' }).click()
  await expect(dialogo.getByRole('heading', { name: 'Mira cuál te conviene' })).toBeVisible()
  await expect(dialogo.getByText('Mira cuál cuesta menos por la misma cantidad. Si las medidas son distintas, compara cuánto te dura cada uno.')).toBeVisible()
  await dialogo.getByRole('button', { name: 'Siguiente' }).click()
  await expect(dialogo.getByRole('heading', { name: 'Si comparas con fotos' })).toBeVisible()
  await expect(dialogo.getByText('Que se vean los precios y las cantidades. Si no caben los dos, toma una foto de cada uno.')).toBeVisible()
  await dialogo.getByRole('button', { name: 'Empezar' }).click()
  await expect(dialogo).toBeHidden()
  await expect(page.getByRole('button', { name: 'Elegir de la galería' }).first()).toBeVisible()
  await page.reload()
  await expect(page.getByRole('dialog')).toBeHidden()
})

test('primera visita: Empezar cierra la guía y permite comparar a mano sin recorrerla', async ({ page }) => {
  const dialogo = page.getByRole('dialog')
  await expect(dialogo.getByRole('heading', { name: 'Compara a mano' })).toBeFocused()
  await dialogo.getByRole('button', { name: 'Empezar' }).click()
  await expect(dialogo).toBeHidden()
  await page.getByRole('button', { name: 'Escribir los precios a mano' }).click()
  const a = page.getByRole('group', { name: 'Producto A', exact: true })
  const b = page.getByRole('group', { name: 'Producto B', exact: true })
  await a.getByLabel(/Precio/).fill('1,20')
  await a.getByLabel('Cantidad').fill('200')
  await b.getByLabel(/Precio/).fill('2,70')
  await b.getByLabel('Cantidad').fill('500')
  await expect(page.getByText(/Conviene B/).first()).toBeVisible()
  await page.reload()
  await expect(dialogo).toBeHidden()
})

test('Escape conserva la opción de cerrar y recuerda que la guía se vio', async ({ page }) => {
  await expect(page.getByRole('dialog').getByRole('heading', { name: 'Compara a mano' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()
  await page.reload()
  await expect(page.getByRole('dialog')).toBeHidden()
})

test('la guía deja empezar sin desplazamiento horizontal a 320 px y texto grande', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 600 })
  await page.locator('html').evaluate(el => { el.setAttribute('data-texto', 'grande') })
  const dialogo = page.getByRole('dialog')
  const empezar = dialogo.getByRole('button', { name: 'Empezar' })
  await expect(empezar).toBeInViewport()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await empezar.click()
  await expect(dialogo).toBeHidden()
})
