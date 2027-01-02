import { afterEach, expect, it } from 'vitest'
import { fetchRinde, registrarTransporte, type PeticionNativa } from './transporte'

afterEach(() => registrarTransporte())

/** Simula el puente nativo y devuelve la petición que recibiría. */
async function capturar(tipo: string, body: BodyInit): Promise<PeticionNativa | undefined> {
  let recibida: PeticionNativa | undefined
  registrarTransporte(async (p) => { recibida = p; return { estado: 200, cabeceras: [], cuerpo: null } })
  await fetchRinde('https://demo.test/x', { method: 'POST', headers: { 'Content-Type': tipo }, body })
  return recibida
}

it('una foto cruza el puente en base64, byte por byte', async () => {
  const bytes = Uint8Array.from({ length: 20_000 }, (_, n) => n % 256)
  const p = await capturar('image/jpeg', new Blob([bytes], { type: 'image/jpeg' }))
  expect(p?.cuerpo).toBeNull()
  expect(Uint8Array.from(atob(p?.cuerpoBase64 ?? ''), (c) => c.charCodeAt(0))).toEqual(bytes)
})

it('lo demás sigue viajando como texto', async () => {
  const p = await capturar('application/json', '{"a":"ñ"}')
  expect(p).toMatchObject({ cuerpo: '{"a":"ñ"}' })
  expect(p).not.toHaveProperty('cuerpoBase64')
})
