import { expect, test, type Page } from '@playwright/test'

/** Contrato del boletín: rss (Worker nuevo), ia (Worker anterior) y respaldo local. Titulares ficticios. */
const nota = (titulo: string) => ({
  id: 'n1', tema: 'precios', titulo, resumen: 'Entradilla ficticia del medio para la prueba.',
  fecha: new Date().toISOString().slice(0, 10), fuente: { nombre: 'medio-de-prueba.ec', url: 'https://medio-de-prueba.ec/nota' },
})
const boletin = (origen: string, titulo: string) => ({ generado: new Date().toISOString(), origen, notas: [nota(titulo)] })

async function abrirRadar(page: Page, responder: Parameters<Page['route']>[1]) {
  await page.route('**/api/gemini/boletin', responder)
  await page.goto('/app/')
  await page.getByRole('navigation', { name: 'Secciones de Rinde' }).getByRole('button', { name: 'Radar', exact: true }).click()
}

test('origen rss: noticia con fuente, medio y enlace', async ({ page }) => {
  await abrirRadar(page, (r) => r.fulfill({ json: boletin('rss', 'Titular RSS de prueba') }))
  const tarjeta = page.getByRole('article').filter({ hasText: 'Titular RSS de prueba' })
  await expect(tarjeta.getByText('Noticia con fuente')).toBeVisible()
  await expect(tarjeta.getByText('Resumen IA')).toHaveCount(0)
  await expect(tarjeta.getByRole('link', { name: /medio-de-prueba\.ec/ })).toHaveAttribute('href', 'https://medio-de-prueba.ec/nota')
})

test.describe('de noche en Ecuador', () => {
  test.use({ timezoneId: 'America/Guayaquil' })
  for (const [worker, extra] of [['nuevo', { fecha: '2026-12-23', publicada: '2026-12-24T03:30:00.000Z' }], ['anterior', { fecha: '2026-12-24' }]] as const) {
    test(`a las 22:57 del 23 no aparece una noticia del 24 (Worker ${worker})`, async ({ page }) => {
      await page.clock.setFixedTime('2026-12-24T03:57:00Z')
      const b = boletin('rss', 'Titular de la noche')
      await abrirRadar(page, (r) => r.fulfill({ json: { ...b, notas: b.notas.map((n) => ({ ...n, ...extra })) } }))
      const tarjeta = page.getByRole('article').filter({ hasText: 'Titular de la noche' })
      await expect(tarjeta).toContainText('23 dic 2026')
      await expect(tarjeta).not.toContainText('24 dic')
    })
  }
})

test('origen ia (Worker anterior): se sigue mostrando como resumen IA', async ({ page }) => {
  await abrirRadar(page, (r) => r.fulfill({ json: boletin('ia', 'Titular IA de prueba') }))
  await expect(page.getByRole('article').filter({ hasText: 'Titular IA de prueba' }).getByText('Resumen IA')).toBeVisible()
})

test('Worker caído: consejos locales y ninguna noticia', async ({ page }) => {
  await abrirRadar(page, (r) => r.fulfill({ status: 502, json: { error: 'Boletín no disponible.' } }))
  await expect(page.getByText('Consejo').first()).toBeVisible()
  await expect(page.getByText('Noticia con fuente')).toHaveCount(0)
})
