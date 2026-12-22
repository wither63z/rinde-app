import { expect, test } from '@playwright/test'

test('efectivo, diferencia en caja, deshacer y texto para WhatsApp', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.addInitScript(() => localStorage.setItem('rinde:lista:v1', JSON.stringify({
    version: 1, presupuesto: 12, items: [
      { id: 'a', nombre: 'Pan ficticio', precio: 2.25, ahorro: 0 },
      { id: 'b', nombre: 'Cacao ficticio', precio: 4.5, ahorro: 0 },
    ],
  })))
  await page.goto('/app/')
  const lista = page.getByRole('region', { name: 'Lista y presupuesto' })
  await lista.getByText(/Calcular vuelto/).click()
  for (const [name, texto] of [['$5', 'Te faltan $1,75'], ['$10', 'Tu vuelto es $3,25'], ['$20', 'Tu vuelto es $13,25']] as const) {
    await lista.getByRole('button', { name, exact: true }).click()
    await expect(lista).toContainText(texto)
  }
  await lista.getByLabel('Efectivo para pagar').fill('8,15')
  await expect(lista).toContainText('Tu vuelto es $1,40')
  await lista.getByText('Pan ficticio', { exact: true }).click()
  await lista.getByLabel('Lo que pagaste por Pan ficticio').fill('2.50')
  await expect(lista).toContainText('Tu vuelto es $1,15')
  await expect(lista).toContainText('En caja llevas $0,25 más')
  await lista.getByRole('button', { name: /Quitar lo comprado/ }).click()
  await expect(lista.getByText('Pan ficticio', { exact: true })).toHaveCount(0)
  await lista.getByRole('button', { name: 'Deshacer' }).click()
  await expect(lista.getByRole('checkbox', { name: /Pan ficticio/ })).toBeChecked()
  await lista.getByRole('button', { name: 'Copiar para WhatsApp' }).click()
  await expect(lista).toContainText('Lista copiada')
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('Cacao ficticio')
})
