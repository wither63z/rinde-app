import { afterEach, describe, expect, it, vi } from 'vitest'

const fetchRinde = vi.fn()
vi.mock('./transporte', () => ({ fetchRinde: (...a: unknown[]) => fetchRinde(...a) }))
const { buscarEnOpenFoodFacts, fichaDesdeProducto, urlOpenFoodFacts } = await import('./openFoodFacts')

const json = (cuerpo: unknown, status = 200) => new Response(JSON.stringify(cuerpo), { status })
// Producto ficticio: no corresponde a ninguna marca real.
const fideo = { product_name: 'Fideo de prueba', brands: 'Marca Demo', product_quantity: '400', product_quantity_unit: 'g' }

describe('openFoodFacts', () => {
  afterEach(() => { fetchRinde.mockReset(); vi.useRealTimers() })

  it('pide solo nombre y cantidad, nunca precio', () => {
    const url = urlOpenFoodFacts('7861000000017')
    expect(url).toContain('/api/v2/product/7861000000017.json?fields=')
    expect(url).not.toMatch(/price/)
  })

  it('devuelve nombre con marca y cantidad normalizada', async () => {
    fetchRinde.mockResolvedValue(json({ status: 1, product: fideo }))
    await expect(buscarEnOpenFoodFacts('7861000000017')).resolves.toEqual({ nombre: 'Marca Demo Fideo de prueba', cantidad: 400, unidad: 'g' })
    expect(fetchRinde.mock.calls[0]?.[1]).toMatchObject({ method: 'GET' })
  })

  it('prefiere el nombre en español y lee la cantidad del texto si falta el número', () => {
    expect(fichaDesdeProducto({ product_name_es: 'Leche demo', product_name: 'Milk demo', quantity: '1,5 L' }))
      .toEqual({ nombre: 'Leche demo', cantidad: 1500, unidad: 'ml' })
  })

  it('null si no existe, si falta cantidad convertible o si el código no es válido', async () => {
    fetchRinde.mockResolvedValueOnce(json({ status: 0 }, 404))
    await expect(buscarEnOpenFoodFacts('7861000000024')).resolves.toBeNull()
    fetchRinde.mockResolvedValueOnce(json({ status: 1, product: { product_name: 'Sin peso demo', quantity: 'grande' } }))
    await expect(buscarEnOpenFoodFacts('7861000000031')).resolves.toBeNull()
    await expect(buscarEnOpenFoodFacts('abc')).resolves.toBeNull()
  })

  it('null en silencio si no hay red o la respuesta es inválida', async () => {
    fetchRinde.mockRejectedValueOnce(new TypeError('Failed to fetch'))
    await expect(buscarEnOpenFoodFacts('7861000000048')).resolves.toBeNull()
    fetchRinde.mockResolvedValueOnce(new Response('<html>', { status: 200 }))
    await expect(buscarEnOpenFoodFacts('7861000000048')).resolves.toBeNull()
  })

  it('corta a los 4 s y devuelve null', async () => {
    vi.useFakeTimers()
    fetchRinde.mockImplementation((_u: string, init: RequestInit) => new Promise((_, rechazar) => {
      init.signal?.addEventListener('abort', () => rechazar(new DOMException('abort', 'AbortError')))
    }))
    const pendiente = buscarEnOpenFoodFacts('7861000000055')
    await vi.advanceTimersByTimeAsync(4000)
    await expect(pendiente).resolves.toBeNull()
  })
})
