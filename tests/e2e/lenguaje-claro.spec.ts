import { expect, test } from '@playwright/test'

test('el escáner explica qué fotografiar y qué hacer sin conexión', async ({ page }) => {
  await page.goto('/app/')
  await expect(page.getByRole('heading', { name: 'Comparar con fotos', exact: true })).toBeVisible()
  await expect(page.getByText('Toma una foto donde se vean los dos productos y sus precios.', { exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Comparar', exact: true })).toBeDisabled()
  await page.getByRole('button', { name: 'Usar dos fotos', exact: true }).click()
  await expect(page.getByText('Toma una foto de cada producto con su precio.', { exact: true })).toBeVisible()
  await expect(page.getByLabel('Tomar foto del producto A', { exact: true })).toBeAttached()
  await expect(page.getByLabel('Tomar foto del producto B', { exact: true })).toBeAttached()
  await page.getByRole('button', { name: 'Usar una sola foto', exact: true }).click()
  await page.getByLabel('Tomar foto de los dos productos juntos').setInputFiles('tests/fotos/2_before.jpg')
  await page.context().setOffline(true)
  try {
    await expect(page.getByText('Sin internet no se pueden leer las etiquetas.', { exact: true })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Escribir los precios', exact: true })).toBeVisible()
  } finally { await page.context().setOffline(false) }
})
