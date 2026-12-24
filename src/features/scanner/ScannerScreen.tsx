import { LimiteBloque } from '../../components/LimiteBloque'
import { TecladoDecimal } from '../../components/Decimal'
import type { ProductInput } from '../../schemas/rinde.schemas'
import { AvisosLectura } from './AvisosLectura'
import { asignarSlots, paraAjusteManual, revisarLectura } from './duelSlots'
import PencilLine from 'lucide-react/icons/pencil-line'
import { LectorCodigo } from './LectorCodigo'
import { EstadoLectura } from './EstadoLectura'
import { SelectorFotos, type ModoFotos } from './SelectorFotos'
import { useEffect, useRef, useState } from 'react'
import { enfocarFoto } from './focoFoto'
import { useDuelScan } from './useDuelScan'
import { SkeletonResultado } from '../../components/Skeleton'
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
  const zona = useRef<HTMLDivElement>(null)
  // Al leer, fallar o tener resultado, la vista baja hasta ese estado (sin animar si se pide movimiento reducido).
  useEffect(() => {
    if (estado.fase === 'captura' || !zona.current) return
    const reducir = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    zona.current.scrollIntoView({ block: 'start', behavior: reducir ? 'auto' : 'smooth' })
  }, [estado.fase])
  const ocupado = estado.fase === 'analizando'
  const hayFoto = fotos.A !== null || fotos.B !== null
  const motivoDesactivado = hayFoto ? null : modo === 'juntos' ? 'Agrega una foto para comparar.' : 'Toma al menos una foto'

  const anuncio =
    estado.fase === 'analizando' ? 'Leyendo etiquetas…'
    : estado.fase === 'resultado' && !estado.outcome.comparison ? 'Revisa los datos que faltan.'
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
      ? revisarLectura(porSlot)
      : []

  return (
    <section className="space-y-6">
      <div>
        <h2 className="titular text-3xl">Comparar con fotos</h2>
        <p className="mt-2 text-gris">{modo === 'juntos' ? 'Toma una foto donde se vean los dos productos y sus precios.' : 'Toma una foto de cada producto con su precio.'}</p>
      </div>
      {/* Camino rápido: comparar dos precios no exige foto, cuenta ni internet, así que va antes que la cámara. */}
      {onAjusteManual && estado.fase !== 'resultado' && (
        <div className="space-y-1">
          <button type="button" data-tour="manual" onClick={() => onAjusteManual([])}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-white px-4 font-semibold text-tinta shadow-[0_0_0_1px_var(--color-borde-control)]">
            <PencilLine aria-hidden="true" size={18} /> Escribir los precios a mano
          </button>
          <p className="text-center text-sm text-gris">Sin foto, sin cuenta y sin internet.</p>
        </div>
      )}

      <TecladoDecimal>
      <div className="relative">
        <LimiteBloque nombre="el lector de códigos"><LectorCodigo scans={datos.scans} esquina /></LimiteBloque>
        <SelectorFotos modo={modo} onModo={(m) => { if (m === 'juntos') elegirFoto('B', null); setModo(m) }} fotos={fotos} ocupado={ocupado} elegirFoto={elegirFoto} />
      </div>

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

      <p role="status" className="sr-only">{anuncio}</p>
      <div ref={zona} className="scroll-mt-3 space-y-3">
        <EstadoLectura estado={estado} ocupado={ocupado} puedeReintentar={hayFoto} onReintentar={analizar} onSignIn={onSignIn}
          onManual={onAjusteManual ? () => onAjusteManual(paraAjusteManual(porSlot)) : undefined} />
        {ocupado && <SkeletonResultado />}
        {estado.fase === 'resultado' && (() => {
          const { A, B } = asignarSlots(conFoto, estado.outcome.extraction.products)
          return <AccionesResultado key={estado.outcome.extraction.products.map((p) => p.product_name).join('|')} a={A ?? null} b={B ?? null} datos={datos} outcome={estado.outcome} conFoto={conFoto} />
        })()}
        <AvisosLectura juntos={modo === 'juntos'} avisos={avisos} conFoto={conFoto} onRepetir={(slot) => { elegirFoto(slot, null); enfocarFoto(slot) }} />
      </div>
      {(estado.fase === 'resultado' || estado.fase === 'fallo') && (
        <div className={`grid gap-2 ${estado.fase === 'resultado' && onAjusteManual ? 'grid-cols-2' : ''}`}>
          {estado.fase === 'resultado' && onAjusteManual && (
            <button type="button" onClick={() => onAjusteManual(paraAjusteManual(porSlot))}
              className="min-h-11 rounded-xl border border-borde-control font-semibold">
              Corregir a mano
            </button>
          )}
          <button type="button" onClick={nuevo} className="min-h-11 rounded-xl border border-borde-control font-semibold">
            Nueva comparación
          </button>
        </div>
      )}
      <LimiteBloque nombre="el resumen"><ResumenInicio datos={datos} onAbrirRadar={onAbrirRadar} /></LimiteBloque>
      </TecladoDecimal>
    </section>
  )
}
