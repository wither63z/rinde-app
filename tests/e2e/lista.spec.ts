import { expect, test } from '@playwright/test'

/** Lista ficticia: durante la compra se corrige lo pagado y el saldo se actualiza y persiste. */
const LISTA = {
  version: 1, presupuesto: 10,
  items: [
    { id: 'a', nombre: 'Arroz ficticio 2 kg', precio: 2.4, ahorro: 0 },
    { id: 'b', nombre: 'Aceite ficticio 1 l', precio: 3, ahorro: 0 },
  ],
}

test('editar lo pagado actualiza el saldo, persiste y se puede deshacer', async ({ page }) => {
  await page.addInitScript((l) => { if (!localStorage.getItem('rinde:lista:v1')) localStorage.setItem('rinde:lista:v1', JSON.stringify(l)) }, LISTA)
  await page.goto('/app/')
  const lista = page.getByRole('region', { name: 'Lista y presupuesto' })
  await lista.scrollIntoViewIfNeeded()
  await expect(lista).toContainText('te quedan $4,60')

  const aceite = lista.getByLabel('Precio previsto de Aceite ficticio 1 l')
  await aceite.fill('2.75')
  await expect(lista).toContainText('te quedan $4,85')
  await page.reload()
  await expect(page.getByRole('region', { name: 'Lista y presupuesto' })).toContainText('te quedan $4,85')

  await page.getByLabel('Precio previsto de Aceite ficticio 1 l').fill('3')
  await expect(page.getByRole('region', { name: 'Lista y presupuesto' })).toContainText('te quedan $4,60')
  await page.getByRole('button', { name: 'Quitar Arroz ficticio 2 kg' }).click()
  await expect(page.getByRole('region', { name: 'Lista y presupuesto' })).toContainText('te quedan $7,00')
})
