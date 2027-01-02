import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { CABECERA_CUOTA } from './cuotaIa'
import { scanProducts, type ScanOutcome } from './geminiRinde'
import { LECTURA_INCOMPLETA, SIN_RED } from './mensajesLectura'

vi.mock('./configPublica', async (original) => ({
  ...(await original<typeof import('./configPublica')>()),
  configuracionPublica: { version: 'prueba', clerk: '', supabaseUrl: '', supabaseAnon: '', geminiEndpoint: 'https://lector.example/scan', mock: true },
}))

/**
 * Matriz de errores de lectura con respuestas simuladas: ninguna llamada sale a la red ni a Gemini y la
 * «foto» es texto ficticio. Cada fila dice qué ve la persona y si tiene sentido reintentar.
 */
const producto = (precio: number | null, notas = '') =>
  ({ product_name: 'Aceite Demo 1 L', price: precio, quantity: 1000, unit: 'ml', is_fake_offer_suspect: false, ai_notes: notas })
const texto = (products: unknown[]) => Response.json({ text: JSON.stringify({ products }) })

let foto = 0
let llamadas = 0
beforeEach(() => {
  const guardado = new Map<string, string>()
  vi.stubGlobal('localStorage', { getItem: (k: string) => guardado.get(k) ?? null, setItem: (k: string, v: string) => void guardado.set(k, v), removeItem: (k: string) => void guardado.delete(k) })
  llamadas = 0
})
afterEach(() => vi.unstubAllGlobals())

async function leer(responder: (senal?: AbortSignal | null) => Promise<Response>, senal?: AbortSignal): Promise<ScanOutcome> {
  vi.stubGlobal('fetch', async (_: RequestInfo | URL, init?: RequestInit) => { llamadas++; return responder(init?.signal) })
  return scanProducts([{ base64: `etiqueta-ficticia-${++foto}`, mimeType: 'image/png' }], senal)
}

describe('matriz de errores de lectura', () => {
  it.each<[string, () => Promise<Response>, Partial<Extract<ScanOutcome, { status: 'error' }>>]>([
    ['sin red', async () => { throw new TypeError('Failed to fetch') }, { message: SIN_RED, reintentable: true }],
    ['servidor caído (503)', async () => new Response('', { status: 503 }), { reintentable: true }],
    ['pasarela caída (502)', async () => new Response('<html>', { status: 502 }), { reintentable: true }],
    ['límite del servicio (429)', async () => new Response('', { status: 429 }), { reintentable: true }],
    ['límite propio agotado (429, cupo 0)', async () => new Response('', { status: 429, headers: { [CABECERA_CUOTA]: '0' } }), { reintentable: false }],
    ['foto ilegible o rechazada (400)', async () => new Response('', { status: 400 }), { reintentable: false }],
    ['respuesta sin el texto de la lectura', async () => Response.json({ otra: 'cosa' }), { message: LECTURA_INCOMPLETA, reintentable: true }],
    ['respuesta cortada (JSON roto)', async () => new Response('{"text": "{\\"products\\"', { status: 200 }), { reintentable: true }],
    ['se vence el tiempo de la red', async () => { throw new DOMException('timeout', 'TimeoutError') }, { message: SIN_RED, reintentable: true }],
  ])('%s: explica qué pasó y deja seguir a mano, sin calcular nada', async (_, responder, esperado) => {
    const r = await leer(responder)
    expect(r).toMatchObject({ status: 'error', ...esperado })
    if (r.status === 'error') expect(r.message).toMatch(/a mano/)
    expect(llamadas).toBe(1)
  })

  it.each<[string, unknown[]]>([
    ['dato incompleto (sin precio)', [producto(null), producto(2)]],
    ['foto ilegible: la IA no ve el precio', [producto(3.2), producto(null, 'Precio ilegible.')]],
    ['unidad fuera del contrato', [{ ...producto(3), unit: 'kg' }]],
    ['ningún producto', []],
  ])('%s: no compara con datos inventados', async (_, products) => {
    expect((await leer(async () => texto(products))).status).toBe('invalid_ai_output')
  })

  it('respuesta malformada de la IA (no es JSON): no compara', async () => {
    const r = await leer(async () => Response.json({ text: 'Lo siento, no puedo leer la etiqueta' }))
    expect(r).toMatchObject({ status: 'invalid_ai_output', issues: ['La respuesta no es JSON válido'] })
  })

  it('esperar demasiado y cancelar: no se reintenta solo', async () => {
    const corte = new AbortController()
    const r = leer((senal) => new Promise((_, rechazar) => {
      const cancelar = () => rechazar(new DOMException('abort', 'AbortError'))
      if (senal?.aborted) cancelar()
      else senal?.addEventListener('abort', cancelar)
    }), corte.signal)
    corte.abort()
    expect(await r).toMatchObject({ status: 'error', message: 'Análisis cancelado', reintentable: false })
  })

  it('un error no queda guardado como lectura: la misma foto vuelve a consultar', async () => {
    vi.stubGlobal('fetch', async () => { llamadas++; return new Response('', { status: 503 }) })
    const misma = [{ base64: 'etiqueta-ficticia-repetida', mimeType: 'image/png' }]
    await scanProducts(misma)
    await scanProducts(misma)
    expect(llamadas).toBe(2)
  })
})
