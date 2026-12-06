import { describe, expect, it } from 'vitest'
import { parseAiOutput } from '../../services/geminiRinde'
import { CASOS_LECTURA } from './casosLectura'
import { asignarSlots, revisarLectura } from './duelSlots'
import { aEstado } from './useDuelScan'

/** Mismo recorrido que la pantalla: texto de la IA → Zod → espacios A/B → cálculo y avisos. */
function recorrer(raw: string, fotos: { A: boolean; B: boolean }) {
  const estado = aEstado(parseAiOutput(raw))
  if (estado.fase === 'resultado') {
    const { extraction, comparison } = estado.outcome
    const porSlot = asignarSlots(fotos, extraction.products)
    return { comparison, porSlot, avisos: revisarLectura(porSlot, comparison) }
  }
  if (estado.fase !== 'fallo') throw new Error('estado inesperado')
  const porSlot = asignarSlots(fotos, estado.parciales)
  return { comparison: null, porSlot, avisos: revisarLectura(porSlot) }
}

describe.each(CASOS_LECTURA)('caso: $nombre', ({ raw, fotos, esperado }) => {
  const r = recorrer(raw, fotos)

  if (esperado.tipo === 'veredicto') {
    it('TypeScript calcula ganador y ahorro', () => {
      expect(r.comparison?.ok).toBe(true)
      if (!r.comparison?.ok) return
      expect(r.comparison.winner).toBe(esperado.ganador)
      expect(r.comparison.savingsPercent).toBeCloseTo(esperado.ahorro, 1)
      expect(r.avisos).toEqual([])
    })
    it('la sospecha de la IA queda como sospecha, no como alerta verificada', () => {
      const sospechas = (['A', 'B'] as const).filter((s) => {
        const p = r.porSlot[s]
        return p !== null && 'is_fake_offer_suspect' in p && p.is_fake_offer_suspect
      })
      expect(sospechas).toEqual(esperado.sospechas)
      expect(JSON.stringify(r)).not.toContain('verificado')
    })
  } else {
    it('no declara ganador sin datos suficientes y dice qué revisar', () => {
      expect(r.comparison?.ok ?? false).toBe(false)
      expect(r.avisos.map((a) => a.mensaje)).toEqual(esperado.avisos)
    })
  }
})
