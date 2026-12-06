import type { ProductInput } from '../../schemas/rinde.schemas'
import { DuelResult } from './DuelResult'
import { AvisosLectura } from './AvisosLectura'
import { asignarSlots, paraAjusteManual, revisarLectura } from './duelSlots'
import { PhotoSlot } from './PhotoSlot'
import { useDuelScan } from './useDuelScan'

interface Props {
  /**
   * Punto de encuentro con el flujo de Codex: abre el ajuste manual prellenado.
   * Recibe los productos leídos (completos o parciales) o [] si no hubo lectura.
   */
  onAjusteManual?: (productos: Partial<ProductInput>[]) => void
  onSignIn?: () => void
}

/** Duelo A/B: 1 o 2 fotos → Gemini → Zod → calculateRealCost. */
export function ScannerScreen({ onAjusteManual, onSignIn }: Props) {
  const { fotos, estado, elegirFoto, analizar, reiniciar } = useDuelScan()
  const ocupado = estado.fase === 'analizando'
  const hayFoto = fotos.A !== null || fotos.B !== null
  const motivoDesactivado = hayFoto ? null : 'Toma al menos una foto (puede tener los dos productos)'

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
        <h2 className="text-lg font-semibold">Duelo en pasillo</h2>
        <p className="text-sm text-slate-600">Fotografía los dos productos o sus etiquetas de precio.</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <PhotoSlot slot="A" file={fotos.A} disabled={ocupado} onChange={(f) => elegirFoto('A', f)} />
        <PhotoSlot slot="B" file={fotos.B} disabled={ocupado} onChange={(f) => elegirFoto('B', f)} />
      </div>

      <button
        type="button"
        onClick={analizar}
        disabled={!hayFoto || ocupado}
        aria-describedby={motivoDesactivado ? 'motivo-analizar' : undefined}
        className="min-h-11 w-full rounded-lg bg-rinde-ink py-3 font-semibold text-white disabled:opacity-50"
      >
        {ocupado ? 'Leyendo etiquetas…' : 'Comparar'}
      </button>
      {motivoDesactivado && (
        <p id="motivo-analizar" className="text-sm text-slate-500">
          {motivoDesactivado}
        </p>
      )}

      {estado.fase === 'resultado' && <DuelResult outcome={estado.outcome} conFoto={conFoto} />}
      <AvisosLectura avisos={avisos} conFoto={conFoto} onRepetir={(slot) => elegirFoto(slot, null)} />
      {estado.fase === 'fallo' && (
        <p role="alert" className="rounded-xl bg-red-50 p-3 text-rinde-warn">
          {estado.motivo}
        </p>
      )}

      {estado.fase === 'fallo' && estado.requiresSignIn && onSignIn && (
        <button type="button" onClick={onSignIn} className="min-h-11 rounded-lg bg-rinde-ink px-4 text-white">
          Iniciar sesión
        </button>
      )}
      {(estado.fase === 'resultado' || estado.fase === 'fallo') && (
        <div className="grid grid-cols-2 gap-2">
          {onAjusteManual && (
            <button
              type="button"
              onClick={() => onAjusteManual(paraAjusteManual(porSlot))}
              className="min-h-11 rounded-lg bg-white font-medium ring-1 ring-slate-300"
            >
              Corregir a mano
            </button>
          )}
          <button type="button" onClick={reiniciar} className="min-h-11 rounded-lg bg-white font-medium ring-1 ring-slate-300">
            Nuevo duelo
          </button>
        </div>
      )}
    </section>
  )
}
