import Columns2 from 'lucide-react/icons/columns-2'
import ImageIcon from 'lucide-react/icons/image'
import type { Slot } from './useDuelScan'
import { PhotoSlot } from './PhotoSlot'

export type ModoFotos = 'juntos' | 'separadas'

/** Guía visual del modo principal: los dos productos lado a lado con sus precios a la vista. */
function GuiaJuntos() {
  return (
    <ol className="grid grid-cols-3 gap-2 text-center text-xs font-semibold text-gris">
      {['Pon A y B juntos', 'Que se lean los dos precios', 'Una sola foto, de frente'].map((t, i) => (
        <li key={t} className="rounded-xl bg-white p-2 shadow-[inset_0_0_0_1px_var(--color-borde)]">
          <span className="precio mx-auto mb-1 grid size-6 place-items-center rounded-full bg-tinta text-sm text-percha">{i + 1}</span>{t}
        </li>
      ))}
    </ol>
  )
}

/**
 * Principal: una foto con ambos productos (gasta 1 imagen y menos datos).
 * Alternativa: dos fotos separadas cuando están en pasillos distintos.
 */
export function SelectorFotos({ modo, onModo, fotos, ocupado, elegirFoto }: {
  modo: ModoFotos; onModo: (m: ModoFotos) => void; fotos: { A: File | null; B: File | null }
  ocupado: boolean; elegirFoto: (slot: Slot, f: File | null) => void
}) {
  const cambiar = () => onModo(modo === 'juntos' ? 'separadas' : 'juntos')
  return (
    <div className="space-y-3">
      {modo === 'juntos' ? (
        <>
          <GuiaJuntos />
          <PhotoSlot slot="A" juntos file={fotos.A} disabled={ocupado} onChange={(f) => elegirFoto('A', f)} />
        </>
      ) : (
        <div className="relative grid grid-cols-2 gap-3">
          <PhotoSlot slot="A" file={fotos.A} disabled={ocupado} onChange={(f) => elegirFoto('A', f)} />
          <PhotoSlot slot="B" file={fotos.B} disabled={ocupado} onChange={(f) => elegirFoto('B', f)} />
          <span aria-hidden="true"
            className="precio pointer-events-none absolute top-[calc(50%-1.75rem)] left-1/2 grid size-11 -translate-x-1/2 place-items-center rounded-full bg-tinta text-base text-percha ring-4 ring-niebla">
            VS
          </span>
        </div>
      )}
      <button type="button" onClick={cambiar} disabled={ocupado}
        className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-borde-control bg-white px-3 text-sm font-semibold">
        {modo === 'juntos'
          ? <><Columns2 aria-hidden="true" size={18} /> ¿Están en pasillos distintos? Usar dos fotos</>
          : <><ImageIcon aria-hidden="true" size={18} /> Volver a una foto con ambos productos</>}
      </button>
    </div>
  )
}
