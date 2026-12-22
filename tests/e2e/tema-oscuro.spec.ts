import { comprobar, revisarPantalla } from './revisarPantalla.js'
import { expect, test } from '@playwright/test'

test.use({ viewport: { width: 375, height: 812 }, reducedMotion: 'reduce' })

test('tema oscuro en las cinco secciones: contraste, avisos y controles móviles', async ({ page }) => {
  await page.goto('/app/')
  const nav = page.getByRole('navigation', { name: 'Secciones de Rinde' })
  const ir = (name: string) => nav.getByRole('button', { name, exact: true }).click()
  await ir('Cuenta')
  await page.getByRole('group', { name: 'Tema' }).getByText('Oscuro', { exact: true }).click()
  await page.getByRole('button', { name: 'Borrar datos de este dispositivo' }).click()
  await expect(page.getByRole('alertdialog')).toBeVisible()
  await comprobar(page, 'Estado del servicio')
  await page.getByRole('button', { name: 'Cancelar', exact: true }).click()
  await ir('Escáner')
  await comprobar(page, 'Comparar con fotos')
  await page.getByRole('button', { name: 'Escribir los precios a mano' }).click()
  for (const lado of ['A', 'B']) {
    await page.locator(`input[name="product${lado}.price"]`).fill('3')
    await page.locator(`input[name="product${lado}.quantity"]`).fill('500')
    await page.getByRole('combobox', { name: `¿En qué viene? Producto ${lado}` }).selectOption(lado === 'A' ? 'g' : 'ml')
  }
  await expect(page.getByRole('region', { name: 'Base de comparación' }).getByText('No comparable directo', { exact: true })).toBeVisible()
  await comprobar(page, 'Comparar productos')
  await ir('Radar')
  await comprobar(page, 'Top de la semana')
  await page.getByRole('button', { name: 'Abrir Rindi, tu ayudante' }).click()
  await comprobar(page, 'Preguntas rápidas')
})

test('portada y controles del pasillo en tema claro', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Cómo funciona' })).toBeVisible()
  await page.evaluate(() => document.fonts.ready.then(() => undefined))
  const portada = await page.evaluate(revisarPantalla)
  expect(portada.medidos).toBeGreaterThan(10)
  expect(portada.ancho).toBeLessThanOrEqual(375)
  expect.soft(portada.fallos).toEqual([])

  await page.goto('/app/')
  await page.getByRole('button', { name: 'Escribir los precios a mano' }).click()
  await comprobar(page, 'Comparar productos', 'light')
  await page.getByRole('navigation').getByRole('button', { name: 'Radar', exact: true }).click()
  await comprobar(page, 'Top de la semana', 'light')
})
