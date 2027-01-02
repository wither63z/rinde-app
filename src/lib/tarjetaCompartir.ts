import type { Winner } from './motor.types'

export const TARJETA = { ancho: 800, alto: 500 } as const
export const COLORES = { tinta: '#13233f', percha: '#ffd43b', rinde: '#0a7a3d', oferta: '#c21f2f', niebla: '#edf1ee' } as const
export const FIRMA = 'Calculado con Rinde'

export interface ContenidoTarjeta { etiqueta: string; titular: string; detalle: string; acento: string }

const pct = (n: number) => `${Math.round(n * 10) / 10}`.replace('.', ',')
export const corto = (t: string, max = 38) => (t.length <= max ? t : `${t.slice(0, max - 1).trimEnd()}…`)

/** Entrada: nombres, ganador y ahorro del duelo · Salida: textos de la tarjeta (nunca calcula: usa el resultado del motor). */
export function contenidoDuelo(nombreA: string, nombreB: string, ganador: Winner, ahorroPercent: number): ContenidoTarjeta {
  if (ganador === 'empate') {
    return { etiqueta: 'Comparación de precios', titular: 'Salen igual', detalle: `${corto(nombreA)} y ${corto(nombreB)} cuestan lo mismo por unidad.`, acento: COLORES.tinta }
  }
  const nombre = ganador === 'A' ? nombreA : nombreB
  const otro = ganador === 'A' ? nombreB : nombreA
  return { etiqueta: 'Comparación de precios', titular: `Conviene ${corto(nombre, 30)}`, detalle: `Te ahorras ${pct(ahorroPercent)} % frente a ${corto(otro)}.`, acento: COLORES.rinde }
}

/** Entrada: reporte verificado · Salida: textos de la tarjeta con producto, hallazgo y local. */
export function contenidoAlerta(producto: string, hallazgo: string, local: string, esOferta: boolean): ContenidoTarjeta {
  return { etiqueta: 'Reporte verificado', titular: corto(producto, 34), detalle: corto(local ? `${hallazgo} · ${local}` : hallazgo, 60), acento: esOferta ? COLORES.rinde : COLORES.oferta }
}

/** Texto plano equivalente, para copiar cuando no se puede compartir la imagen. */
export const textoTarjeta = (c: ContenidoTarjeta) => `${c.titular}. ${c.detalle} ${FIRMA}.`

export type Lienzo = Pick<CanvasRenderingContext2D, 'fillRect' | 'fillText'> & { fillStyle: unknown; font: string }

/**
 * Entrada: contexto 2D de un canvas de 800x500 y el contenido
 * Proceso: fondo niebla, franja de acento, etiqueta, titular, detalle y firma en tinta
 * Salida: dibujo listo para exportar como PNG
 */
export function dibujarTarjeta(ctx: Lienzo, c: ContenidoTarjeta): void {
  ctx.fillStyle = COLORES.niebla
  ctx.fillRect(0, 0, TARJETA.ancho, TARJETA.alto)
  ctx.fillStyle = c.acento
  ctx.fillRect(0, 0, 24, TARJETA.alto)
  ctx.fillStyle = COLORES.percha
  ctx.fillRect(64, 64, 300, 44)
  ctx.fillStyle = COLORES.tinta
  ctx.font = 'bold 24px sans-serif'
  ctx.fillText(c.etiqueta, 80, 95)
  ctx.font = 'bold 52px sans-serif'
  ctx.fillText(c.titular, 64, 220)
  ctx.font = '30px sans-serif'
  ctx.fillText(c.detalle, 64, 290)
  ctx.fillStyle = COLORES.tinta
  ctx.fillRect(0, TARJETA.alto - 80, TARJETA.ancho, 80)
  ctx.fillStyle = COLORES.percha
  ctx.font = 'bold 28px sans-serif'
  ctx.fillText(FIRMA, 64, TARJETA.alto - 30)
}
