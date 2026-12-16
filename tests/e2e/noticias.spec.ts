import { expect, test } from '@playwright/test'

/** Boletín por RSS (titulares ficticios para la prueba): se ve como noticia con medio, fecha y enlace. */
const BOLETIN = {
  generado: new Date().toISOString(),
  origen: 'rss',
  notas: [{
    id: 'r1', tema: 'precios', titulo: 'Titular de prueba sobre el precio del arroz',
    resumen: 'Entradilla ficticia del medio para la prueba.', fecha: new Date().toISOString().slice(0, 10),
    fuente: { nombre: 'medio-de-prueba.ec', url: 'https://medio-de-prueba.ec/nota' },
  }],
}

test('el Radar muestra las noticias del boletín RSS con su medio y enlace', async ({ page }) => {
  await page.route('**/api/gemini/boletin', (r) => r.fulfill({ json: BOLETIN }))
  await page.goto('/app/')
  await page.getByRole('navigation', { name: 'Secciones de Rinde' }).getByRole('button', { name: 'Radar', exact: true }).click()
  const nota = page.getByRole('article').filter({ hasText: 'Titular de prueba sobre el precio del arroz' })
  await expect(nota.getByText('Noticia con fuente')).toBeVisible()
  await expect(nota.getByRole('link', { name: /medio-de-prueba\.ec/ })).toHaveAttribute('href', 'https://medio-de-prueba.ec/nota')
})

test('si el boletín falla, el Radar muestra consejos y no noticias', async ({ page }) => {
  await page.route('**/api/gemini/boletin', (r) => r.fulfill({ status: 502, json: { error: 'Boletín no disponible.' } }))
  await page.goto('/app/')
  await page.getByRole('navigation', { name: 'Secciones de Rinde' }).getByRole('button', { name: 'Radar', exact: true }).click()
  await expect(page.getByText('Consejo').first()).toBeVisible()
  await expect(page.getByText('Noticia con fuente')).toHaveCount(0)
})
