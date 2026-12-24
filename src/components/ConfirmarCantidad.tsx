import type { OpcionesCantidad } from '../lib/cantidadEtiqueta'
import { numero } from '../lib/formato'
import { ETIQUETA_UNIDAD_LOCAL, type UnidadLocal } from '../lib/unidadesEcuador'

type Props = { opciones: OpcionesCantidad; unidad: UnidadLocal; id: string; elegir: (n: number) => void }

/** Elección junto al campo; el consumidor recibe un número, no otra cadena ambigua. */
export function ConfirmarCantidad({ opciones, unidad, id, elegir }: Props) {
  return (
    <div className="space-y-2">
      <p id={id} role="status" className="text-sm font-semibold text-tinta">¿Qué cantidad indica el envase? Elige una para comparar.</p>
      <div className="grid grid-cols-2 gap-2">
        {[opciones.decimal, opciones.entero].map((n, i) => (
          <button key={n} type="button" onClick={() => elegir(n)}
            className="min-h-11 min-w-0 rounded-xl border border-borde-control text-sm font-semibold text-tinta break-words">
            {i === 0 ? numero(n, 3) : String(n)} {ETIQUETA_UNIDAD_LOCAL[unidad]}
          </button>
        ))}
      </div>
    </div>
  )
}
