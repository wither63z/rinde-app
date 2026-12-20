import { expect, test } from '@playwright/test'

/** Lista ficticia: marcar comprado mueve el saldo pendiente y avisa si en caja se pagó más. */
const LISTA = {
  version: 1, presupuesto: 10,
  items: [
    { id: 'a', nombre: 'Arroz ficticio 2 kg', precio: 2.4, ahorro: 0 },
    { id: 'b', nombre: 'Aceite ficticio 1 l', precio: 3, ahorro: 0 },
  ],
}

test('marcar comprado actualiza lo que falta y la diferencia en caja', async ({ page }) => {
  await page.addInitScript((l) => { if (!localStorage.getItem('rinde:lista:v1')) localStorage.setItem('rinde:lista:v1', JSON.stringify(l)) }, LISTA)
  await page.goto('/app/')
  const lista = page.getByRole('region', { name: 'Lista y presupuesto' })
  await lista.scrollIntoViewIfNeeded()
  await expect(lista).not.toContainText('Falta comprar')

  await lista.getByText('Aceite ficticio 1 l', { exact: true }).click()
  await expect(lista).toContainText('Falta comprar $2,40')
  await lista.getByLabel('Lo que pagaste por Aceite ficticio 1 l').fill('3.5')
  await expect(lista).toContainText('En caja llevas $0,50 más de lo previsto')

  await page.reload()
  const recargada = page.getByRole('region', { name: 'Lista y presupuesto' })
  await expect(recargada.getByRole('checkbox', { name: /Aceite ficticio 1 l/ })).toBeChecked()
  await expect(recargada).toContainText('Falta comprar $2,40')
})
