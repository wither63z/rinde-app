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
  await expect(dialogo.getByRole('heading', { name: 'Compara con fotos' })).toBeVisible()
  await expect(dialogo.getByText('Que se vean los precios y las cantidades. Si no caben los dos, toma una foto de cada uno.')).toBeVisible()
  await dialogo.getByRole('button', { name: 'Siguiente' }).click()
  await expect(dialogo.getByRole('heading', { name: 'Mira cuál te conviene' })).toBeVisible()
  await expect(dialogo.getByText('Mira cuál cuesta menos por la misma cantidad. Si las medidas son distintas, compara cuánto te dura cada uno.')).toBeVisible()
  await dialogo.getByRole('button', { name: 'Siguiente' }).click()
  await expect(dialogo.getByRole('heading', { name: 'Compara a mano' })).toBeVisible()
  await expect(dialogo.getByText('Escribe el precio y la cantidad. Si ya abriste Rinde, puedes comparar sin internet.')).toBeVisible()
  await dialogo.getByRole('button', { name: 'Empezar' }).click()
  await expect(dialogo).toBeHidden()
  await expect(page.getByRole('button', { name: 'Elegir de la galería' }).first()).toBeVisible()
  await page.reload()
  await expect(page.getByRole('dialog')).toBeHidden()
})

test('Saltar cierra la bienvenida desde el primer paso', async ({ page }) => {
  await page.getByRole('dialog').getByRole('button', { name: 'Saltar' }).click()
  await expect(page.getByRole('dialog')).toBeHidden()
})
