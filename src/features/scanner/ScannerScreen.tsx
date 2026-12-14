import type { ProductInput } from '../../schemas/rinde.schemas'
import { DuelResult } from './DuelResult'
import { AvisosLectura } from './AvisosLectura'
import { asignarSlots, paraAjusteManual, revisarLectura } from './duelSlots'
import { LectorCodigo } from './LectorCodigo'
import { SelectorFotos, type ModoFotos } from './SelectorFotos'
import { useState } from 'react'
import { enfocarFoto } from './focoFoto'
import { verdictText } from '../../lib/calculateRealCost'
import { useDuelScan } from './useDuelScan'
import { SkeletonResultado } from '../shell/Skeleton'
import { AccionesResultado } from './AccionesResultado'
import { ResumenInicio } from './ResumenInicio'
import { useDatosInicio } from './useDatosInicio'

interface Props {
  /**
   * Punto de encuentro con el flujo de Codex: abre el ajuste manual prellenado.
   * Recibe los productos leídos (completos o parciales) o [] si no hubo lectura.
   */
  onAjusteManual?: (productos: Partial<ProductInput>[]) => void
  onSignIn?: () => void
  onAbrirRadar?: () => void
}

/** Duelo A/B: 1 o 2 fotos → Gemini → Zod → calculateRealCost. */
export function ScannerScreen({ onAjusteManual, onSignIn, onAbrirRadar }: Props) {
  const { fotos, estado, elegirFoto, analizar, reiniciar } = useDuelScan()
  const datos = useDatosInicio()
  const [modo, setModo] = useState<ModoFotos>('juntos')
  const ocupado = estado.fase === 'analizando'
  const hayFoto = fotos.A !== null || fotos.B !== null
  const motivoDesactivado = hayFoto ? null : modo === 'juntos' ? 'Toma una foto donde se vean los dos productos y sus precios' : 'Toma al menos una foto'

  const anuncio =
    estado.fase === 'analizando' ? 'Leyendo etiquetas…'
    : estado.fase === 'resultado' ? (estado.outcome.comparison?.ok ? verdictText(estado.outcome.comparison) : 'Lectura terminada. Revisa los avisos.')
    : ''
  const nuevo = () => { reiniciar(); enfocarFoto('A') }
  const conFoto = { A: fotos.A !== null, B: fotos.B !== null }
  const leidos: Partial<ProductInput>[] =
    estado.fase === 'resultado'
      ? estado.outcome.extraction.products.map(({ product_name, price, quantity, unit }) => ({ product_name, price, quantity, unit }))
      : estado.fase === 'fallo'
        ? estado.parciales
        : []
  const porSlot = asignarSlots(conFoto, leidos)
  const avisos =
    estado.fase === 'resultado' || (estado.fase === 'fallo' && leidos.length > 0)
      ? revisarLectura(porSlot, estado.fase === 'resultado' ? estado.outcome.comparison : null)
      : []

  return (
    <section className="space-y-4">
      <div>
        <h2 className="titular text-3xl">Duelo en pasillo</h2>
        <p className="mt-1 text-gris">Una foto con los dos productos y sus precios basta: gastas una sola lectura y menos datos.</p>
      </div>

      <SelectorFotos modo={modo} onModo={(m) => { if (m === 'juntos') elegirFoto('B', null); setModo(m) }} fotos={fotos} ocupado={ocupado} elegirFoto={elegirFoto} />

      <button
        type="button"
        onClick={() => !ocupado && analizar()}
        disabled={!hayFoto}
        aria-disabled={ocupado || undefined}
        aria-describedby={motivoDesactivado ? 'motivo-analizar' : undefined}
        className="min-h-13 w-full rounded-xl bg-tinta text-lg font-bold text-white transition-transform duration-150 active:scale-[.98] disabled:opacity-50 aria-disabled:opacity-60"
      >
        {ocupado ? 'Leyendo etiquetas…' : 'Comparar'}
      </button>
      {motivoDesactivado && (
        <p id="motivo-analizar" className="text-sm text-gris">
          {motivoDesactivado}
        </p>
      )}

      <LectorCodigo scans={datos.scans} />
      <p role="status" className="sr-only">{anuncio}</p>
      {ocupado && <SkeletonResultado />}
      {estado.fase === 'resultado' && <DuelResult outcome={estado.outcome} conFoto={conFoto} />}
      {estado.fase === 'resultado' && (() => {
        const { A, B } = asignarSlots(conFoto, estado.outcome.extraction.products)
        return <AccionesResultado key={estado.outcome.extraction.products.map((p) => p.product_name).join('|')} a={A ?? null} b={B ?? null} datos={datos} />
      })()}
      <AvisosLectura avisos={avisos} conFoto={conFoto} onRepetir={(slot) => { elegirFoto(slot, null); enfocarFoto(slot) }} />
      {estado.fase === 'fallo' && (
        <p role="alert" className="rounded-xl border-l-[6px] border-oferta bg-white p-3 font-medium text-oferta">
          {estado.motivo}
        </p>
      )}

      {estado.fase === 'fallo' && estado.reintentable && hayFoto && (
        <button type="button" onClick={analizar} className="min-h-11 w-full rounded-xl bg-tinta px-4 font-semibold text-white">
          Reintentar con las mismas fotos
        </button>
      )}
      {estado.fase === 'fallo' && estado.requiresSignIn && onSignIn && (
        <button type="button" onClick={onSignIn} className="min-h-11 rounded-xl bg-tinta px-4 font-semibold text-white">
          Iniciar sesión
        </button>
      )}
      {(estado.fase === 'resultado' || estado.fase === 'fallo') && (
        <div className="grid grid-cols-2 gap-2">
          {onAjusteManual && (
            <button
              type="button"
              onClick={() => onAjusteManual(paraAjusteManual(porSlot))}
              className="min-h-11 rounded-xl bg-white font-semibold shadow-[0_0_0_1px_var(--color-borde)]"
            >
              Corregir a mano
            </button>
          )}
          <button type="button" onClick={nuevo} className="min-h-11 rounded-xl bg-white font-semibold shadow-[0_0_0_1px_var(--color-borde)]">
            Nuevo duelo
          </button>
        </div>
      )}
      <ResumenInicio datos={datos} onAbrirRadar={onAbrirRadar} />
    </section>
  )
}
