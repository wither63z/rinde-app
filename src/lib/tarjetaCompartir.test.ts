import { describe, expect, it } from 'vitest'
import { COLORES, FIRMA, TARJETA, contenidoAlerta, contenidoDuelo, dibujarTarjeta, textoTarjeta } from './tarjetaCompartir'

describe('tarjetaCompartir', () => {
  it('veredicto del ganador con ahorro', () => {
    const c = contenidoDuelo('Arroz Demo', 'Arroz Prueba', 'B', 12.34)
    expect(c.titular).toBe('Conviene Arroz Prueba')
    expect(c.detalle).toBe('Te ahorras 12,3 % frente a Arroz Demo.')
    expect(c.acento).toBe(COLORES.rinde)
    expect(textoTarjeta(c)).toContain(FIRMA)
  })

  it('empate y alerta', () => {
    expect(contenidoDuelo('A', 'B', 'empate', 0).titular).toBe('Salen igual')
    const al = contenidoAlerta('Aceite Demo', 'Oferta falsa', 'Mercado Demo', false)
    expect(al.detalle).toBe('Oferta falsa · Mercado Demo')
    expect(al.acento).toBe(COLORES.oferta)
  })

  it('dibuja fondo de 800x500 y la firma', () => {
    const textos: string[] = []
    const rects: number[][] = []
    const ctx = { fillStyle: '', font: '', fillRect: (...r: number[]) => void rects.push(r), fillText: (t: string) => void textos.push(t) }
    dibujarTarjeta(ctx, contenidoDuelo('A', 'B', 'A', 5))
    expect(rects[0]).toEqual([0, 0, TARJETA.ancho, TARJETA.alto])
    expect(textos).toContain(FIRMA)
  })
})
