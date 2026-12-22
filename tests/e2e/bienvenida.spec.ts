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
  await dialogo.getByRole('button', { name: 'Siguiente' }).click()
  await expect(dialogo.getByRole('heading', { name: 'Compara el precio por la misma cantidad' })).toBeVisible()
  await dialogo.getByRole('button', { name: 'Siguiente' }).click()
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
