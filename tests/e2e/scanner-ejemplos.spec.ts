import { expect, test } from '@playwright/test'

test('los ejemplos del modo de prueba se señalan sin presentarlos como casos observados', async ({ page }) => {
  await page.goto('/app/')
  const pulso = page.getByRole('region', { name: 'Alertas de otros compradores' })
  await expect(pulso).toContainText('Ejemplos ficticios')
  await expect(pulso).toContainText('Detergente Demo')
})
