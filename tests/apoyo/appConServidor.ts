import { expect, type Page } from '@playwright/test'
import { crearBaseFicticia } from './baseFicticia'

/** La app real contra un Supabase de mentira que falla de varias formas. Cuentas y datos ficticios. */
export const APP = 'http://127.0.0.1:4176/app/'
export const CELULAR = 'http://127.0.0.1:4176/tests/e2e/fixtures/app-celular.html'
type Red = 'bien' | 'se pierde la respuesta' | 'caído' | 'colgado'

export async function preparar(page: Page, inicial: Red) {
  const base = crearBaseFicticia()
  const estado = { red: inicial }
  await page.addInitScript(() => {
    localStorage.setItem('rinde:onboarding:v1', '{"visto":true}')
    localStorage.setItem('rinde:terminos', '1.0')
  })
  await page.route('**/rest/v1/**', async (r) => {
    const pedido = r.request()
    const escribe = pedido.method() === 'POST' && !pedido.url().includes('/profiles')
    if (estado.red === 'colgado') return
    if (estado.red === 'caído') return r.fulfill({ status: 503, json: { message: 'caído' } })
    // El token es el nombre de la cuenta; sin sesión llega la clave publicable.
    const firma = pedido.headers().authorization?.slice(7)
    const { status, json } = base.responder(pedido.method(), pedido.url(), pedido.postData(), firma?.endsWith('_demo') ? firma : null)
    if (estado.red === 'se pierde la respuesta' && escribe) return r.abort('connectionreset')
    return r.fulfill({ status, json })
  })
  return { base, estado }
}

export async function comparar(page: Page) {
  await page.getByRole('button', { name: 'Escribir los precios a mano' }).click()
  for (const [lado, precio] of [['A', '2'], ['B', '3']] as const) {
    const grupo = page.getByRole('group', { name: 'Producto ' + lado, exact: true })
    await grupo.getByLabel('Nombre').fill('Arroz ficticio ' + lado)
    await grupo.getByLabel('Precio del cartel').fill(precio)
    await grupo.getByLabel('Cantidad').fill('500')
  }
}
export const guardar = (page: Page) => page.getByRole('button', { name: 'Guardar comparación' }).click()

type Sesion = 'entra Ana' | 'entra Beto' | 'cierra sesión'
/** Botón de tests/e2e/fixtures/app-celular.tsx, que cambia la sesión como lo haría Clerk. */
export const sesion = (page: Page, accion: Sesion) => page.getByRole('button', { name: `Prueba: ${accion}` }).dispatchEvent('click')
export const pendiente = (page: Page, cuantos = 1) => page.getByText(`Pendiente de red (${cuantos})`, { exact: true })

export async function usarLista(page: Page) {
  await page.getByRole('navigation', { name: 'Secciones de Rinde' }).getByRole('button', { name: 'Escáner', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Comparar con fotos' })).toBeVisible()
  const lista = page.getByRole('region', { name: 'Lista y presupuesto' })
  await lista.getByLabel('Producto', { exact: true }).fill('Avena')
  await lista.getByLabel('Precio (USD)', { exact: true }).fill('1')
  await lista.getByRole('button', { name: 'Agregar a la lista' }).click()
  await expect(lista.getByLabel('Precio previsto de Avena')).toHaveValue('1')
}
