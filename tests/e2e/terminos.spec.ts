import { expect, test } from '@playwright/test'
import { CLAVE_TERMINOS, VERSION_TERMINOS } from '../../src/features/legal/useAceptacion'

test.use({ storageState: { cookies: [], origins: [] } })

const nombre = 'He leído y estoy de acuerdo con los Términos y Condiciones de Rinde'
const titulo = 'Términos y Condiciones de Rinde'

test('desde la portada se puede leer y navegar, pero solo se entra al aceptar', async ({ page }) => {
  const envios: { metodo: string; ruta: string }[] = []
  await page.route('**/*', route => {
    const req = route.request()
    const url = new URL(req.url())
    if (url.pathname.includes('/gemini/') || req.method() === 'POST') {
      envios.push({ metodo: req.method(), ruta: url.pathname })
      return route.abort()
    }
    return url.hostname === '127.0.0.1' ? route.continue() : route.abort()
  })
  await page.goto('/')
  await page.getByRole('link', { name: 'Probar en el navegador', exact: true }).click()
  const casilla = page.getByRole('checkbox', { name: nombre, exact: true })
  const continuar = page.getByRole('button', { name: 'Continuar' })
  await expect(page.getByRole('heading', { name: titulo })).toBeVisible()
  await expect(casilla).not.toBeChecked()
  await expect(continuar).toBeDisabled()
  await page.getByText('Aviso de privacidad', { exact: true }).click()
  await expect(page.getByText(/Google Gemini/)).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('navigation')).toHaveCount(0)
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await casilla.check()
  await expect(continuar).toBeEnabled()
  await page.reload()
  await expect(continuar).toBeDisabled()
  await page.goBack()
  await expect(page.getByRole('link', { name: 'Probar en el navegador', exact: true })).toBeVisible()
  await page.goForward()
  await expect(continuar).toBeDisabled()
  await expect(casilla).not.toBeChecked()
  await page.goto('/app/#radar')
  await expect(casilla).not.toBeChecked()
  await expect(page.getByRole('heading', { name: 'Comparar con fotos' })).toHaveCount(0)
  await expect(page.locator('input[type=file]')).toHaveCount(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await casilla.focus()
  await page.keyboard.press('Space')
  await expect(continuar).toBeEnabled()
  await page.keyboard.press('Space')
  await expect(continuar).toBeDisabled()
  await page.keyboard.press('Space')
  await page.keyboard.press('Tab')
  await expect(continuar).toBeFocused()
  expect(envios).toEqual([])
  await page.keyboard.press('Enter')
  await expect(page.getByRole('dialog')).toContainText('Paso 1 de 3')
  await page.getByRole('dialog').getByRole('button', { name: 'Empezar' }).click()
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Radar', exact: true })).toBeVisible()
  expect(await page.evaluate(k => localStorage.getItem(k), CLAVE_TERMINOS)).toBe(VERSION_TERMINOS)
  await page.getByRole('navigation').getByRole('button', { name: 'Cuenta', exact: true }).click()
  await page.getByText(titulo, { exact: true }).click()
  await expect(page.getByText('Participa en Radar con respeto.')).toBeVisible()
  await page.getByText('Aviso de privacidad', { exact: true }).click()
  await expect(page.getByText(/Google Gemini/)).toBeVisible()
  expect(envios.filter(({ metodo, ruta }) => metodo !== 'GET' || ruta !== '/api/gemini/boletin')).toEqual([])
})

test('una versión anterior exige aceptar de nuevo aunque ya se vio la bienvenida', async ({ page }) => {
  await page.goto('/app/')
  await page.evaluate(k => {
    localStorage.setItem(k, 'anterior')
    localStorage.setItem('rinde:onboarding:v1', JSON.stringify({ visto: true }))
  }, CLAVE_TERMINOS)
  await page.reload()
  const casilla = page.getByRole('checkbox', { name: nombre })
  await expect(casilla).not.toBeChecked()
  await expect(page.getByRole('button', { name: 'Continuar' })).toBeDisabled()
  await casilla.check()
  await page.getByRole('button', { name: 'Continuar' }).click()
  await expect(page.getByRole('heading', { name: 'Comparar con fotos' })).toBeVisible()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  expect(await page.evaluate(k => localStorage.getItem(k), CLAVE_TERMINOS)).toBe(VERSION_TERMINOS)
})

test('si no se puede guardar la aceptación, solo vale para esta visita', async ({ page }) => {
  await page.addInitScript(key => {
    const guardar = Storage.prototype.setItem
    Storage.prototype.setItem = function (k, v) {
      if (k === key) throw new DOMException('Almacenamiento bloqueado', 'QuotaExceededError')
      guardar.call(this, k, v)
    }
  }, CLAVE_TERMINOS)
  await page.goto('/app/')
  const casilla = page.getByRole('checkbox', { name: nombre })
  await casilla.check()
  await page.getByRole('button', { name: 'Continuar' }).click()
  await expect(page.getByRole('dialog')).toContainText('Paso 1 de 3')
  await page.reload()
  await expect(casilla).not.toBeChecked()
  await expect(page.getByRole('button', { name: 'Continuar' })).toBeDisabled()
})
