import { expect, test } from '@playwright/test'
import { comprobar } from './revisarPantalla.js'

for (const width of [375, 1440]) {
  test.describe('Pantalla de ' + width, () => {
    test.use({ viewport: { width, height: width === 375 ? 812 : 900 }, isMobile: width === 375, hasTouch: width === 375, reducedMotion: 'reduce' })
    test('bienvenida y cinco secciones con tema oscuro y texto grande', async ({ page }) => {
      const errores: string[] = []
      page.on('pageerror', error => errores.push(error.message))
      page.on('console', msg => { if (msg.type() === 'error') errores.push(msg.text()) })
      await page.route('**/api/gemini/boletin', r => r.fulfill({ json: { notas: [] } }))
      await page.goto('/app/')
      const ir = (name: string) => page.getByRole('navigation').getByRole('button', { name, exact: true }).click()
      await ir('Cuenta')
      await page.getByRole('group', { name: 'Tema' }).getByText('Oscuro', { exact: true }).click()
      await page.getByRole('switch', { name: /Texto grande/ }).click()
      await expect(page.locator('html')).toHaveAttribute('data-texto', 'grande')
      await page.getByRole('button', { name: 'Repetir bienvenida inicial' }).click()
      const guia = page.getByRole('dialog')
      await expect(guia).toContainText('Paso 1 de 3')
      expect(await page.evaluate(() => localStorage.getItem('rinde:onboarding:v1'))).toBeNull()
      await guia.getByText('Siguiente').click()
      await guia.getByText('Siguiente').click()
      await guia.getByText('Empezar').click()
      await expect(guia).toBeHidden()
      await comprobar(page, 'Estado del servicio')
      await ir('Escáner')
      await comprobar(page, 'Comparar con fotos')
      await page.getByRole('button', { name: 'Escribir los precios a mano' }).click()
      await comprobar(page, 'Comparar productos')
      await ir('Radar')
      await comprobar(page, 'Top de la semana')
      await page.getByRole('button', { name: 'Abrir Rindi, tu ayudante' }).click()
      await comprobar(page, 'Preguntas rápidas')
      expect(errores).toEqual([])
    })
  })
}

test.describe('Orientación en un teléfono', () => {
  test.use({ isMobile: true, hasTouch: true })
  test('el aviso aparece en horizontal sin bloquear la app ni borrar el estado', async ({ page }) => {
    await page.setViewportSize({ width: 812, height: 375 })
    await page.goto('/app/')
    const aviso = page.getByText('Pon el teléfono en vertical.', { exact: false })
    await expect(aviso).toBeVisible()
    await page.getByRole('button', { name: /usar dos fotos/i }).click()
    const fotoB = page.getByLabel('Tomar foto del producto B', { exact: true })
    await expect(fotoB).toBeAttached()
    await page.setViewportSize({ width: 375, height: 812 })
    await expect(aviso).toBeHidden()
    await expect(fotoB).toBeAttached()
    // El teclado puede dejar el área visible más ancha que alta.
    await page.setViewportSize({ width: 375, height: 330 })
    await expect(aviso).toBeHidden()
  })
})

test.describe('Orientación en una ventana de escritorio', () => {
  test.use({ isMobile: false, hasTouch: false })
  test('no se muestra el aviso aun con una ventana horizontal baja', async ({ page }) => {
    await page.setViewportSize({ width: 812, height: 375 })
    await page.goto('/app/')
    await expect(page.getByRole('main')).toBeVisible()
    await expect(page.getByText('Pon el teléfono en vertical.', { exact: false })).toBeHidden()
  })
})

test('Cuenta muestra las comparaciones y códigos locales y actualiza al limpiar', async ({ page }) => {
  await page.goto('/app/')
  await page.evaluate(() => {
    localStorage.setItem('rinde:codigos:v1', JSON.stringify([{
      codigo: '00000001', nombre: 'Pan ficticio', nombreNormalizado: 'pan ficticio',
      ultimoPrecio: 1, cantidad: 250, unidad: 'g', fecha: new Date().toISOString(),
    }]))
  })
  await page.getByRole('button', { name: 'Escribir los precios a mano' }).click()
  for (const lado of ['A', 'B']) {
    const grupo = page.getByRole('group', { name: 'Producto ' + lado, exact: true })
    await grupo.getByRole('button', { name: '+$1,00' }).click()
    await grupo.getByRole('button', { name: '250 g' }).click()
  }
  await page.getByRole('button', { name: 'Guardar comparación' }).click()
  await expect(page.getByText('Comparación guardada.')).toBeVisible()
  await page.getByRole('navigation').getByRole('button', { name: 'Cuenta' }).click()
  const valor = (nombre: string) => page.locator('dl > div').filter({ hasText: nombre }).locator('dd')
  const comparaciones = valor('Comparaciones en este dispositivo')
  const codigos = valor('Códigos memorizados')
  await expect(comparaciones).toHaveText('1')
  await expect(codigos).toHaveText('1')
  await page.getByRole('button', { name: 'Borrar datos de este dispositivo' }).click()
  await page.getByRole('alertdialog').getByRole('button', { name: 'Sí, borrar los datos' }).click()
  await expect(comparaciones).toHaveText('0')
  await expect(codigos).toHaveText('0')
})
