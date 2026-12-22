import CircleCheckBig from 'lucide-react/icons/circle-check-big'
import { dinero } from '../../../src/lib/formato'
import { DUELO } from '../pasos/duelo'
import { MarcoTelefono } from './MarcoTelefono'
import { PerchaArroz } from './PerchaArroz'

export function VistaDuelo() {
  const duelo = DUELO
  if (!duelo.ok) return null
  const filas = [{ letra: 'A', lado: duelo.a }, { letra: 'B', lado: duelo.b }].map((f) => ({ ...f, gana: f.letra === duelo.ganador }))
  return (
    <MarcoTelefono titulo="Comparar con fotos" descripcion="Ejemplo: una foto con dos fundas de arroz, una en libras y otra en kilos, y el veredicto con el costo de cada una por 100 gramos.">
      <div className="overflow-hidden rounded-2xl"><PerchaArroz /></div>
      <div className="rounded-2xl bg-white p-4">
        <p className="veredicto flex items-center gap-2 text-3xl text-rinde"><CircleCheckBig className="size-7" /> Conviene {duelo.ganador}</p>
        <p className="mt-1 text-sm font-semibold">Te ahorras {Math.round(duelo.ahorroPercent)} % en cada 100 g.</p>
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
