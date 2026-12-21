import { expect, test } from '@playwright/test'

test('landing: los tres botones y la guía de iPhone en los dos bloques de descarga', async ({ page }) => {
  await page.goto('/')
  const botones = page.getByRole('button', { name: 'Instalar en iPhone' })
  await expect(botones).toHaveCount(2)
  await expect(page.getByRole('link', { name: 'Probar en el navegador' })).toHaveCount(2)
  await botones.first().click()
  const guia = page.getByRole('dialog', { name: 'Rinde en tu iPhone' })
  await expect(guia).toBeVisible()
  await expect(guia.getByRole('listitem')).toHaveCount(5)
  await expect(guia.getByText('Añadir a pantalla de inicio')).toBeVisible()
  await expect(guia.getByRole('link', { name: 'Abrir Rinde' })).toHaveAttribute('href', '/app/')
  await guia.getByRole('button', { name: 'Cerrar' }).click()
  await expect(guia).toBeHidden()
})
