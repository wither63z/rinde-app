import CircleCheckBig from 'lucide-react/icons/circle-check-big'
import { evaluarDuelo } from '../../../src/lib/evaluarDuelo'
import { dinero } from '../../../src/lib/formato'
import { IVA_INCLUIDO, SIN_PROMO } from '../../../src/lib/promosIva'
import { MarcoTelefono } from './MarcoTelefono'
import { PerchaArroz } from './PerchaArroz'

/** Libras contra kilos, con productos ficticios. El veredicto sale del motor de la app. */
const DUELO = evaluarDuelo({
  productoA: { product_name: 'Arroz 5 lb', price: 3.2, quantity: 5, unidad: 'lb' },
  productoB: { product_name: 'Arroz 2 kg', price: 3, quantity: 2, unidad: 'kg' },
  promo: { A: SIN_PROMO, B: SIN_PROMO },
  iva: { A: IVA_INCLUIDO, B: IVA_INCLUIDO },
  historial: { scans: [], alertas: [] },
})

export function VistaDuelo() {
  if (!DUELO.ok) return null
  const filas = [{ letra: 'A', lado: DUELO.a }, { letra: 'B', lado: DUELO.b }].map((f) => ({ ...f, gana: f.letra === DUELO.ganador }))
  return (
    <MarcoTelefono titulo="Duelo en pasillo" descripcion="Ejemplo: una foto con dos fundas de arroz, una en libras y otra en kilos, y el veredicto con el costo de cada una por 100 gramos.">
      <PerchaArroz precioA={dinero(DUELO.a.total)} precioB={dinero(DUELO.b.total)} />
      <div className="rounded-2xl bg-white p-4">
        <p className="veredicto flex items-center gap-2 text-3xl text-rinde"><CircleCheckBig className="size-7" /> Conviene {DUELO.ganador}</p>
        <p className="mt-1 text-sm font-semibold">Te ahorras {Math.round(DUELO.ahorroPercent)} % en cada 100 g.</p>
        <div className="mt-3 divide-y divide-borde border-t border-borde">
          {filas.map(({ letra, lado, gana }) => (
            <div key={letra} className="flex items-center gap-3 py-2">
              <span className="grid size-8 place-items-center rounded-lg bg-percha font-extrabold">{letra}</span>
              <span className="flex-1 font-semibold">{lado.product_name}</span>
              <span className={`precio text-2xl ${gana ? 'text-rinde' : 'text-tinta'}`}>{dinero(lado.costoUnitario * 100, 3)}</span>
            </div>
          ))}
        </div>
      </div>
    </MarcoTelefono>
  )
}
