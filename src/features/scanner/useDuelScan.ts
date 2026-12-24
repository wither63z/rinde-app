import { useCallback, useEffect, useRef, useState } from 'react'
import { useEntornoExpo } from '../../contextos/entornoExpo'
import { comprimirFoto, LADO_AHORRO } from '../../lib/imagen'
import { leerPreferencias } from '../../services/preferenciasLocal'
import { isGeminiConfigured, scanProducts, type ScanOutcome } from '../../services/geminiRinde'
import { SIN_IA } from '../../services/mensajesLectura'
import { productInputSchema, type ProductInput } from '../../schemas/rinde.schemas'

import type { Slot } from './duelSlots'
import { vibrar } from '../../services/vibracion'

export type { Slot }

export type DuelState =
  | { fase: 'captura' }
  | { fase: 'analizando' }
  | { fase: 'resultado'; outcome: Extract<ScanOutcome, { status: 'ok' }> }
  | { fase: 'fallo'; motivo: string; parciales: Partial<ProductInput>[]; requiresSignIn?: boolean; reintentable?: boolean }

export interface Fotos {
  A: File | null
  B: File | null
}

/** Motivo por el que no se puede usar la IA ahora (null = disponible). */
export function motivoSinIa(online: boolean, configurada: boolean): string | null {
  if (!online) return 'Sin internet no se pueden leer fotos. Escribe los precios a mano o prueba un caso de demostración.'
  if (!configurada) return SIN_IA
  return null
}

/**
 * Entrada: fotos A/B elegidas por el usuario · Proceso: comprime, llama a Gemini y valida con Zod
 * Salida: estado del duelo (resultado, o fallo con datos parciales para el ajuste manual)
 */
export function useDuelScan() {
  const [fotos, setFotos] = useState<Fotos>({ A: null, B: null })
  const [estado, setEstado] = useState<DuelState>({ fase: 'captura' })
  const onlineNativo = useEntornoExpo()?.online
  const abortRef = useRef<AbortController | null>(null)

  useEffect(() => () => abortRef.current?.abort(), [])

  const elegirFoto = useCallback((slot: Slot, file: File | null) => {
    abortRef.current?.abort() // una lectura en curso ya no corresponde a estas fotos
    if (file) vibrar('medio') // la foto quedó tomada
    setFotos((f) => ({ ...f, [slot]: file }))
    setEstado({ fase: 'captura' })
  }, [])

  const reiniciar = useCallback(() => {
    abortRef.current?.abort()
    setFotos({ A: null, B: null })
    setEstado({ fase: 'captura' })
  }, [])

  const analizar = useCallback(async () => {
    const archivos = [fotos.A, fotos.B].filter((f): f is File => f !== null)
    if (archivos.length === 0) return
    const sinIa = motivoSinIa(onlineNativo ?? navigator.onLine, isGeminiConfigured())
    if (sinIa) {
      setEstado({ fase: 'fallo', motivo: sinIa, parciales: [] })
      return
    }

    abortRef.current?.abort()
    const ctrl = new AbortController()
    abortRef.current = ctrl
    setEstado({ fase: 'analizando' })

    try {
      const imagenes = await Promise.all(archivos.map((f) => comprimirFoto(f, leerPreferencias().ahorroDatos ? LADO_AHORRO : undefined)))
      const outcome = await scanProducts(imagenes, ctrl.signal)
      if (ctrl.signal.aborted) return
      const siguiente = aEstado(outcome)
      vibrar(siguiente.fase === 'resultado' ? 'exito' : 'aviso')
      setEstado(siguiente)
    } catch (err) {
      if (ctrl.signal.aborted) return
      vibrar('aviso')
      setEstado({ fase: 'fallo', motivo: err instanceof Error ? err.message : 'No se pudo procesar la foto', parciales: [], reintentable: true })
    }
  }, [fotos, onlineNativo])

  return { fotos, estado, elegirFoto, analizar, reiniciar }
}

export function aEstado(outcome: ScanOutcome): DuelState {
  if (outcome.status === 'ok') return { fase: 'resultado', outcome }
  if (outcome.status === 'error') {
    return { fase: 'fallo', motivo: outcome.message, parciales: [], requiresSignIn: outcome.requiresSignIn, reintentable: outcome.reintentable }
  }
  return {
    fase: 'fallo',
    motivo: 'No se leyeron todos los datos. Revisa lo que falta y complétalo a mano.',
    parciales: extraerParciales(outcome.raw),
  }
}

/**
 * Entrada: JSON crudo que no pasó Zod · Proceso: rescata solo los campos que sí son válidos
 * Salida: hasta 2 productos parciales para prellenar el ajuste manual
 */
export function extraerParciales(raw: string): Partial<ProductInput>[] {
  let json: unknown
  try {
    json = JSON.parse(raw)
  } catch {
    return []
  }
  const lista = (json as { products?: unknown })?.products
  if (!Array.isArray(lista)) return []
  return lista.slice(0, 2).map((item) => {
    const campos = productInputSchema.partial().safeParse(item)
    if (campos.success) return campos.data
    const salvado: Partial<ProductInput> = {}
    for (const clave of ['product_name', 'price', 'quantity', 'unit'] as const) {
      const r = productInputSchema.shape[clave].safeParse((item as Record<string, unknown>)?.[clave])
      if (r.success) Object.assign(salvado, { [clave]: r.data })
    }
    return salvado
  })
}
