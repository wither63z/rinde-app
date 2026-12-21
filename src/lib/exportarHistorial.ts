import type { Scan, ScanSource } from '../types/repositorio'
import { CATEGORIA } from './etiquetas'

const COLUMNAS = ['fecha', 'producto_a', 'precio_a', 'cantidad_a', 'producto_b', 'precio_b', 'cantidad_b', 'unidad', 'ganador', 'ahorro_pct', 'categoria', 'origen'] as const

const ORIGEN: Record<ScanSource, string> = { ia: 'IA', manual: 'Manual', offline: 'Manual' }

/** Escapa una celda CSV (comillas dobles, comas y saltos de línea). */
function celda(v: string | number): string {
  const t = String(v)
  return /[",\n\r]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t
}

/** Entrada: duelos guardados · Proceso: una fila por duelo · Salida: texto CSV con encabezado. */
export function historialCsv(scans: readonly Scan[]): string {
  const filas = scans.map((s) => [
    s.created_at, s.product_a.product_name, s.product_a.price, s.product_a.quantity,
    s.product_b.product_name, s.product_b.price, s.product_b.quantity, s.unit, s.winner, Math.round(s.savings_percent * 10) / 10,
    CATEGORIA[s.category ?? 'otro'], ORIGEN[s.source],
  ].map(celda).join(','))
  return [COLUMNAS.join(','), ...filas].join('\n')
}

/** Entrada: duelos guardados · Salida: JSON legible con versión y fecha de exportación. */
export function historialJson(scans: readonly Scan[], ahora: Date): string {
  return JSON.stringify({ version: 1, exportado: ahora.toISOString(), comparaciones: scans }, null, 2)
}
