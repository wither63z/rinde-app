import { expect, it } from 'vitest'
import { conLimite, esErrorDeRed } from './errorRed'
import { crearClienteDatos } from './supabaseClient'
import { fetchRinde, registrarTransporte } from './transporte'

const fallo = (p: Promise<unknown>) => p.then(() => null, (e: unknown) => e)

it('una conexión que nunca responde se corta y cuenta como fallo de red', async () => {
  let cancelada = false
  const colgada = (senal: AbortSignal) => new Promise<Response>(() => { senal.addEventListener('abort', () => { cancelada = true }) })
  expect(esErrorDeRed(await fallo(conLimite(colgada, true, 20)))).toBe(true)
  expect(cancelada).toBe(true)
})

it('una respuesta que se corta a la mitad también', async () => {
  const cortada = async () => new Response(new ReadableStream({ start: (c) => c.error(new TypeError('network error')) }))
  expect(esErrorDeRed(await fallo(conLimite(cortada, true)))).toBe(true)
})

it.each([502, 503, 504, 522])('%s en una escritura es fallo de red', async (status) => {
  expect(esErrorDeRed(await fallo(conLimite(async () => new Response('', { status }), true)))).toBe(true)
})

it.each([400, 401, 403, 409, 500])('%s es una respuesta del servidor y se muestra', async (status) => {
  const db = crearClienteDatos('https://base.example', 'ficticia', async () => null, async () => Response.json({ message: 'rechazo', code: 'X' }, { status }))
  const { error } = await db.from('scans').insert({})
  expect(error?.message).toBe('rechazo')
  expect(esErrorDeRed(error)).toBe(false)
})

it('una respuesta sin cuerpo no falla', async () => {
  expect((await conLimite(async () => new Response(null, { status: 204 }), true)).status).toBe(204)
})

it('en el celular, una respuesta cortada llega con otro texto y también es fallo de red', async () => {
  registrarTransporte(async () => { throw new Error('unexpected end of stream') })
  expect(esErrorDeRed(await fallo(fetchRinde('https://base.example/rest/v1/scans', { method: 'POST', body: '{}' })))).toBe(true)
  registrarTransporte(async () => { throw new Error('Destino de red ajeno a Rinde') })
  expect(esErrorDeRed(await fallo(fetchRinde('https://otro.example/')))).toBe(false)
  registrarTransporte()
})
