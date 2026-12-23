import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'

const appConfig = JSON.parse(readFileSync(new URL('../../app.json', import.meta.url), 'utf8')) as { expo: { version: string } }

const SALUDO = '¡Hola! Soy Rindi, ¿en qué puedo ayudarte hoy?'

test('Rindi escribe el saludo letra por letra sin vibrar en cada letra y no repite al volver', async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { vibraciones: number }
    w.vibraciones = 0
    Object.defineProperty(navigator, 'vibrate', { value: () => { w.vibraciones++; return true } })
  })
  await page.goto('/app/')
  await page.getByRole('button', { name: 'Abrir Rindi, tu ayudante' }).click()
  const visible = page.locator('main header p > span[aria-hidden="true"]')
  await expect.poll(async () => (await visible.textContent())?.length ?? 0).toBeLessThan(SALUDO.length)
  await expect(visible).toHaveText(SALUDO, { timeout: 5_000 })
  expect(await page.evaluate(() => (window as unknown as { vibraciones: number }).vibraciones)).toBeLessThanOrEqual(1)

  const nav = page.getByRole('navigation', { name: 'Secciones de Rinde' })
  await nav.getByRole('button', { name: 'Cuenta', exact: true }).click()
  await page.getByRole('button', { name: 'Abrir Rindi, tu ayudante' }).click()
  await expect(visible).toHaveText(SALUDO)
})

test('el Escáner queda al centro de la barra y Rindi puede ir en la barra desde Cuenta', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/app/')
  const nav = page.getByRole('navigation', { name: 'Secciones de Rinde' })
  const caja = await nav.getByRole('button', { name: 'Escáner' }).boundingBox()
  expect(Math.abs((caja?.x ?? 0) + (caja?.width ?? 0) / 2 - 375 / 2)).toBeLessThan(4)
  await expect(nav.getByRole('button', { name: 'Manual' })).toHaveCount(0)
  await nav.getByRole('button', { name: 'Cuenta', exact: true }).click()
  await expect(page.getByText(`Rinde v${appConfig.expo.version}`, { exact: true })).toBeVisible()
  await page.getByRole('switch', { name: 'Rindi en la barra de abajo' }).click()
  await expect(nav.getByRole('button', { name: 'Rindi', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Abrir Rindi, tu ayudante' })).toHaveCount(0)
})

test('el recorrido pide confirmación, recorre las secciones y se puede cancelar', async ({ page }) => {
  await page.goto('/app/')
  await page.getByRole('button', { name: 'Abrir Rindi, tu ayudante' }).click()
  await page.getByRole('button', { name: 'Empezar el recorrido' }).click()
  await page.getByRole('button', { name: 'Ahora no' }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)

  await page.getByRole('button', { name: 'Empezar el recorrido' }).click()
  await page.getByRole('button', { name: 'Sí, empezar' }).click()
  const guia = page.getByRole('dialog', { name: 'Escáner' })
  await expect(guia).toContainText('Paso 1 de 6')
  await expect(guia).toContainText('Toma la foto y revisa que los precios y las cantidades estén bien.')
  await expect(page.locator('.tour-foco')).toHaveAttribute('data-tour', 'escaner')
  await guia.getByRole('button', { name: 'Siguiente' }).click()
  await expect(page.locator('.tour-foco')).toHaveAttribute('data-tour', 'galeria')
  await expect(page.getByRole('dialog', { name: 'Usa una foto guardada' })).toContainText('Elígela de tu galería.')
  await page.getByRole('dialog').getByRole('button', { name: 'Siguiente' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Siguiente' }).click()
  await expect(page.getByRole('dialog', { name: 'Radar' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.locator('.tour-foco')).toHaveCount(0)
})

test('preguntas rápidas: se elige el tipo y se ve una sola fila; la búsqueda mira todas', async ({ page }) => {
  await page.goto('/app/')
  await page.getByRole('button', { name: 'Abrir Rindi, tu ayudante' }).click()
  const atajos = page.getByRole('region', { name: 'Preguntas rápidas' })
  const tipos = atajos.getByRole('group', { name: 'Tipo de pregunta' })
  await expect(tipos.getByRole('button', { name: 'Preguntas frecuentes' })).toHaveAttribute('aria-pressed', 'true')
  await expect(atajos.getByRole('list')).toHaveCount(1)
  await tipos.getByRole('button', { name: 'Radar' }).click()
  await atajos.getByRole('button', { name: '¿Qué significa «Confirmado por N personas»?' }).click()
  await expect(atajos.getByText(/varias personas reportaron lo mismo/)).toBeVisible()
  await atajos.getByRole('searchbox').fill('libras')
  await expect(tipos).toHaveCount(0)
  await expect(atajos.getByRole('button', { name: '¿Puedo usar libras u onzas?' })).toBeVisible()
})

test('en PC las preguntas siguen por categoría con título, sin selector', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/app/')
  await page.getByRole('button', { name: 'Abrir Rindi, tu ayudante' }).click()
  const atajos = page.getByRole('region', { name: 'Preguntas rápidas' })
  await expect(atajos.getByRole('group', { name: 'Tipo de pregunta' })).toHaveCount(0)
  await expect(atajos.getByRole('heading', { name: 'Cuenta y datos' })).toBeVisible()
  await expect(atajos.getByRole('list')).toHaveCount(5)
})

test('Rindi flota a la derecha, encima de la barra, y no mueve Cuenta', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/app/')
  const rindi = await page.getByRole('button', { name: 'Abrir Rindi, tu ayudante' }).boundingBox()
  const nav = page.getByRole('navigation', { name: 'Secciones de Rinde' })
  const barra = await nav.boundingBox()
  const cuenta = await nav.getByRole('button', { name: 'Cuenta', exact: true }).boundingBox()
  const radar = await nav.getByRole('button', { name: 'Radar', exact: true }).boundingBox()
  if (!rindi || !barra || !cuenta || !radar) throw new Error('Falta un botón')
  expect(rindi.y + rindi.height).toBeLessThanOrEqual(barra.y)
  expect(rindi.x + rindi.width).toBeCloseTo(390 - 16, 0)
  expect(cuenta.width).toBeCloseTo(radar.width, 0)
})

test('el punto de estado cambia de color al perder y recuperar la conexión', async ({ page, context }) => {
  await page.goto('/app/')
  const estado = page.getByRole('banner').getByRole('status').first()
  await expect(estado.locator('[data-estado="conectado"]')).toBeVisible()
  await context.setOffline(true)
  await expect(estado).toContainText('Sin conexión')
  await expect(estado.locator('[data-estado="sin-red"]')).toHaveClass(/bg-amber-500/)
  await context.setOffline(false)
  await expect(estado.locator('[data-estado="conectado"]')).toBeVisible()
})
