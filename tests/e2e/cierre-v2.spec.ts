import { expect, test, type Page } from '@playwright/test'

const radar = (page: Page) => page.getByRole('navigation', { name: 'Secciones de Rinde' })
  .getByRole('button', { name: 'Radar', exact: true }).click()

async function prepararDuelo(page: Page) {
  await page.getByRole('button', { name: 'Escribir los precios a mano' }).click()
  for (const lado of ['A', 'B']) {
    const grupo = page.getByRole('group', { name: 'Producto ' + lado, exact: true })
    await grupo.getByLabel('Nombre').fill('Clavos ficticios ' + lado)
    await grupo.getByLabel('Precio del cartel').fill(lado === 'A' ? '2' : '3')
    await grupo.getByLabel('Cantidad').fill('500')
  }
  await page.getByLabel('Categoría de la comparación').selectOption('ferreteria')
}

test('la cola reenvía una sola comparación al recuperar la red', async ({ page, context }) => {
  await page.addInitScript(() => localStorage.setItem('rinde:onboarding:v1', '{"visto":true}'))
  await page.route('**/rest/v1/price_alerts*', r => r.fulfill({ json: [] }))
  await page.goto('http://127.0.0.1:4176/app/')
  await prepararDuelo(page)
  await context.setOffline(true)
  await page.getByRole('button', { name: 'Guardar comparación' }).click()
  await expect(page.getByText('Pendiente de red (1)', { exact: true })).toBeVisible()
  const envios: unknown[] = []
  await page.route('**/rest/v1/profiles*', r => r.fulfill({ status: 201, body: '' }))
  await page.route('**/rest/v1/scans*', r => {
    const datos: unknown = r.request().postDataJSON()
    if (!datos || typeof datos !== 'object') throw new Error('Falta el duelo')
    envios.push(datos)
    return r.fulfill({ status: 201, json: { id: 'duelo-demo', created_at: new Date().toISOString(), ...datos } })
  })
  await context.setOffline(false)
  await expect(page.getByText('Sincronizado', { exact: true })).toBeVisible()
  await expect(page.getByText(/Pendiente de red/)).toHaveCount(0)
  expect(envios).toEqual([expect.objectContaining({
    category: 'ferreteria', product_a: expect.objectContaining({ product_name: 'Clavos ficticios A' }),
  })])
  expect(await page.evaluate(() => localStorage.getItem('rinde:cola:v1'))).toBeNull()
})

test('Radar advierte que un precio verificado de hace 17 días está vencido', async ({ page }) => {
  await page.addInitScript(() => {
    const fecha = new Date(Date.now() - 17 * 86_400_000).toISOString()
    const alerta = {
      id: 'aviso-ficticio', product_name: 'Fideos ficticios', category: 'despensa', alert_type: 'oferta_real',
      description: 'Oferta de prueba.', status: 'verificado', created_at: fecha, verified_at: fecha,
    }
    localStorage.setItem('rinde:mock:v1', JSON.stringify({ scans: [], alerts: [alerta] }))
  })
  await page.goto('/app/')
  await radar(page)
  const tarjeta = page.getByRole('article').filter({ hasText: 'Fideos ficticios' })
  await expect(tarjeta.getByText('Precio de hace más de 15 días, verifica en percha')).toBeVisible()
})

test('Radar rota seis noticias en memoria sin repetir la petición', async ({ page }) => {
  let peticiones = 0
  const generado = new Date().toISOString()
  const notas = Array.from({ length: 6 }, (_, i) => ({
    id: 'nota-' + i, titulo: 'Noticia ficticia ' + (i + 1), resumen: 'Resumen de prueba para Radar.',
    fecha: generado.slice(0, 10), tema: 'precios', fuente: { nombre: 'Medio ficticio', url: 'https://medio.example/' + i },
  }))
  await page.route('**/api/gemini/boletin', r => {
    peticiones++
    return r.fulfill({ json: { origen: 'rss', generado, notas } })
  })
  await page.goto('/app/')
  await radar(page)
  const muro = page.getByRole('region', { name: 'Muro del Radar' })
  await muro.getByRole('button', { name: 'Boletín', exact: true }).click()
  const titulares = muro.getByRole('heading', { name: /Noticia ficticia/ })
  await expect(titulares).toHaveText(notas.slice(0, 4).map(n => n.titulo))
  await muro.getByRole('button', { name: 'Ver otras noticias' }).click()
  await expect(titulares).toHaveText([...notas.slice(4), ...notas.slice(0, 2)].map(n => n.titulo))
  expect(peticiones).toBe(1)
})

test('cancelar conserva la comparación y confirmar la quita del historial y del ranking', async ({ page }) => {
  await page.goto('/app/')
  await prepararDuelo(page)
  await page.getByRole('button', { name: 'Guardar comparación' }).click()
  await expect(page.getByText('Comparación guardada.')).toBeVisible()
  await radar(page)
  const historial = page.getByRole('region', { name: 'Historial de comparaciones' })
  const ranking = page.getByRole('region', { name: 'Ranking de ahorro por categoría' })
  const borrar = historial.getByRole('button', { name: /Borrar comparación de Clavos ficticios A/ })
  await expect(historial.getByRole('article').getByText('Ferretería')).toBeVisible()
  await borrar.click()
  await page.getByRole('button', { name: 'Cancelar', exact: true }).click()
  await expect(ranking.getByText('Ferretería')).toBeVisible()
  await borrar.click()
  await page.getByRole('button', { name: 'Sí, borrar' }).click()
  await expect(page.getByText('Comparación borrada del historial.')).toBeVisible()
  await expect(ranking.getByText('Ferretería')).toHaveCount(0)
  await expect(historial.getByRole('article')).toHaveCount(0)
  await page.reload()
  await radar(page)
  await expect(historial.getByText('Aquí verás las comparaciones que guardes.')).toBeVisible()
})
