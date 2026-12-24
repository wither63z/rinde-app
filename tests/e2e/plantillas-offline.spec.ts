import { expect, test } from '@playwright/test'

test('las plantillas de Sin internet puedes abren Manual sin datos inventados', async ({ page }) => {
  const llamadas: string[] = []
  page.on('request', solicitud => {
    if (/\/api\/gemini\//.test(solicitud.url())) llamadas.push(solicitud.url())
  })
  await page.goto('/app/')
  const inicio = page.getByRole('region', { name: 'Sin internet puedes', exact: true })
  await expect(inicio.getByText(/Leer fotos sí requiere internet/)).toBeVisible()
  await expect(inicio.getByText(/Probar ejemplo|Detergente|Compra A|Compra B/)).toHaveCount(0)

  for (const [accion, foco] of [
    ['Comparar precios', 'Precio del cartel'],
    ['Revisar un 3×2', '¿Tiene promoción?'],
    ['Comparar por uso', 'Comparar por'],
  ] as const) {
    await inicio.getByRole('button', { name: accion, exact: true }).click()
    const a = page.getByRole('group', { name: 'Producto A', exact: true })
    const b = page.getByRole('group', { name: 'Producto B', exact: true })
    for (const lado of [a, b]) {
      for (const nombre of ['Nombre', 'Precio del cartel', 'Cantidad']) await expect(lado.getByLabel(nombre)).toHaveValue('')
    }
    await expect(page.getByRole('region', { name: 'Resultado', exact: true })).toHaveCount(0)
    if (accion === 'Revisar un 3×2') {
      await expect(a.getByLabel(foco)).toHaveValue('3x2')
      await expect(b.getByLabel(foco)).toHaveValue('ninguna')
    }
    if (accion === 'Comparar por uso') {
      const base = page.getByRole('combobox', { name: foco, exact: true })
      await expect(base).toHaveValue('usos')
      await expect(base).toBeFocused()
      await expect(page.getByText(/El costo por uso es aproximado/)).toBeVisible()
      await expect(page.getByLabel('Usos por envase A')).toBeEmpty()
      await expect(page.getByLabel('Usos por envase B')).toBeEmpty()
      await expect(page.getByRole('button', { name: 'Guardar comparación' })).toHaveCount(0)
    } else {
      await expect(a.getByLabel(foco)).toBeFocused()
      await expect(page.getByRole('button', { name: 'Guardar comparación' })).toBeDisabled()
    }
    await page.getByRole('button', { name: 'Volver al Escáner' }).click()
  }
  expect(llamadas).toEqual([])
})

test('los atajos conservan el borrador y permiten un cálculo por usos sin red', async ({ page }) => {
  await page.goto('/app/')
  await page.getByRole('button', { name: 'Escribir los precios a mano' }).click()
  const a = page.getByRole('group', { name: 'Producto A', exact: true })
  const b = page.getByRole('group', { name: 'Producto B', exact: true })
  await a.getByLabel('Nombre').fill('Envase A de prueba')
  await a.getByLabel('Precio del cartel').fill('6')
  await a.getByLabel('Cantidad').fill('150')
  await a.getByText('Promoción, descuento e IVA', { exact: true }).click()
  await a.getByLabel('¿Tienes descuento de afiliado?').selectOption('5')
  await b.getByLabel('Nombre').fill('Envase B de prueba')
  await b.getByLabel('Precio del cartel').fill('4')
  await b.getByLabel('Cantidad').fill('50')
  await b.getByText('Promoción, descuento e IVA', { exact: true }).click()
  await b.getByLabel('¿Tiene promoción?').selectOption('2x1')
  await page.getByRole('button', { name: 'Volver al Escáner' }).click()
  await page.context().setOffline(true)
  try {
    await page.getByRole('button', { name: 'Revisar un 3×2', exact: true }).click()
    await expect(a.getByLabel('Nombre')).toHaveValue('Envase A de prueba')
    await expect(a.getByLabel('¿Tiene promoción?')).toHaveValue('ninguna')
    await expect(a.getByLabel('¿Tienes descuento de afiliado?')).toHaveValue('5')
    await expect(b.getByLabel('Precio del cartel')).toHaveValue('4')
    await expect(b.getByLabel('¿Tiene promoción?')).toHaveValue('2x1')
    await page.getByRole('button', { name: 'Volver al Escáner' }).click()
    await page.getByRole('button', { name: 'Comparar por uso', exact: true }).click()
    await expect(b.getByLabel('Nombre')).toHaveValue('Envase B de prueba')
    const resultado = page.getByRole('region', { name: 'Resultado', exact: true })
    await page.getByLabel('Usos por envase A').fill('30')
    await expect(resultado).toHaveCount(0)
    await page.getByLabel('Usos por envase B').fill('15')
    await expect(resultado).toContainText('Estimado según tus datos')
    await expect(resultado).toContainText('por uso')
    await expect(page.getByRole('button', { name: 'Guardar comparación' })).toHaveCount(0)
  } finally { await page.context().setOffline(false) }
})

test('abrir el atajo 3×2 no cambia un borrador ni su resultado hasta elegir la oferta', async ({ page }) => {
  await page.goto('/app/')
  const manual = page.getByRole('button', { name: 'Escribir los precios a mano' })
  const volver = page.getByRole('button', { name: 'Volver al Escáner' })
  const atajo = page.getByRole('button', { name: 'Revisar un 3×2', exact: true })
  await manual.click()
  const a = page.getByRole('group', { name: 'Producto A', exact: true })
  const b = page.getByRole('group', { name: 'Producto B', exact: true })
  await a.getByLabel('Precio del cartel').fill('1,20')
  await a.getByLabel('Cantidad').fill('200')
  await b.getByLabel('Precio del cartel').fill('2,70')
  await b.getByLabel('Cantidad').fill('500')
  const promoA = a.getByLabel('¿Tiene promoción?')
  const resultado = page.getByRole('region', { name: 'Resultado', exact: true })
  await expect(resultado).toContainText('Conviene B')

  await volver.click()
  await atajo.click()
  await expect(promoA).toBeFocused()
  await expect(promoA).toHaveValue('ninguna')
  await expect(resultado).toContainText('Conviene B')
  await volver.click()
  await manual.click()
  await expect(promoA).toHaveValue('ninguna')
  await expect(resultado).toContainText('Conviene B')

  await a.getByText('Promoción, descuento e IVA', { exact: true }).click()
  await promoA.selectOption('2x1')
  await volver.click()
  await atajo.click()
  await expect(promoA).toHaveValue('2x1')
  await expect(resultado).toContainText('44 %')
  await promoA.selectOption('3x2')
  await expect(resultado).toContainText('Conviene A')
  await expect(resultado).toContainText('26 %')
  await volver.click()
  await manual.click()
  await expect(promoA).toHaveValue('3x2')
  await expect(resultado).toContainText('26 %')
})
