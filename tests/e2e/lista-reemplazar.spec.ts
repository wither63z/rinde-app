import { expect, test } from '@playwright/test'

/** Pegar una lista reemplaza la actual; «Deshacer» la devuelve entera. Productos 100 % ficticios. */
const LISTA = {
  version: 1, presupuesto: 10,
  items: [
    { id: 'a', nombre: 'Arroz ficticio 2 kg', precio: 2.4, ahorro: 0 },
    { id: 'b', nombre: 'Aceite ficticio 1 l', precio: 3, ahorro: 0 },
  ],
}

test('reemplazar la lista con un texto pegado se puede deshacer y la anterior vuelve entera', async ({ page }) => {
  await page.addInitScript((l) => { if (!localStorage.getItem('rinde:lista:v1')) localStorage.setItem('rinde:lista:v1', JSON.stringify(l)) }, LISTA)
  await page.goto('/app/')
  const lista = page.getByRole('region', { name: 'Lista y presupuesto' })
  await lista.scrollIntoViewIfNeeded()
  await lista.getByRole('button', { name: 'Pegar una lista' }).click()
  await lista.getByLabel('Pega la lista').fill('- Leche ficticia 1 l: $1,10')
  await lista.getByRole('button', { name: 'Reemplazar mi lista' }).click()
  await expect(lista.getByLabel('Precio previsto de Leche ficticia 1 l')).toBeVisible()
  await expect(lista.getByLabel('Precio previsto de Arroz ficticio 2 kg')).toHaveCount(0)

  await lista.getByRole('button', { name: 'Deshacer', exact: true }).click()
  await page.reload()
  const recargada = page.getByRole('region', { name: 'Lista y presupuesto' })
  await expect(recargada.getByLabel('Precio previsto de Arroz ficticio 2 kg')).toHaveValue('2.4')
  await expect(recargada.getByLabel('Precio previsto de Aceite ficticio 1 l')).toHaveValue('3')
  await expect(recargada.getByLabel('Precio previsto de Leche ficticia 1 l')).toHaveCount(0)
})
