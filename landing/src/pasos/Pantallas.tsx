import CircleCheckBig from 'lucide-react/icons/circle-check-big'
import { dinero } from '../../../src/lib/formato'
import { Arroz } from '../productos/Alimentos'
import { PerchaArroz } from '../vistas/PerchaArroz'
import { ARROZ, DUELO } from './duelo'

const LADOS = ['A', 'B'] as const

function Foto() {
  return (
    <div className="flex h-full flex-col bg-tinta">
      <PerchaArroz className="min-h-0 flex-1" />
      <p className="pt-3 text-center font-semibold text-white">Encuadra los dos productos</p>
      <div className="flex justify-center pt-3 pb-5"><span className="grid size-20 place-items-center rounded-full border-4 border-white"><span className="size-14 rounded-full bg-white" /></span></div>
    </div>
  )
}

function Datos() {
  return (
    <div className="h-full bg-niebla px-5 pt-7">
      <p className="titular text-3xl">¿Leímos bien?</p>
      {LADOS.map((l) => (
        <div key={l} className="mt-4 rounded-2xl bg-white p-4">
          <p className="flex items-center gap-3 text-lg font-bold"><span className="grid size-8 place-items-center rounded-lg bg-percha font-extrabold">{l}</span>{ARROZ[l].product_name}</p>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <p className="rounded-xl border border-[#76828f] px-3 py-2 text-sm text-gris">Precio<span className="precio block text-3xl text-tinta">{dinero(ARROZ[l].price)}</span></p>
            <p className="rounded-xl border border-[#76828f] px-3 py-2 text-sm text-gris">Cantidad<span className="precio block text-3xl text-tinta">{ARROZ[l].quantity} {ARROZ[l].unidad}</span></p>
          </div>
        </div>
      ))}
      <p className="mt-5 rounded-xl bg-principal py-3.5 text-center font-semibold text-white">Comparar</p>
    </div>
  )
}

function Veredicto() {
  const duelo = DUELO
  if (!duelo.ok) return null
  const mayor = Math.max(duelo.a.costoUnitario, duelo.b.costoUnitario)
  return (
    <div className="flex h-full flex-col bg-niebla px-5 pt-8 text-tinta">
      <CircleCheckBig className="size-12 text-rinde" />
      <p className="veredicto mt-3 text-7xl text-rinde">Conviene {duelo.ganador}</p>
      <p className="mt-3 text-xl font-semibold">Ahorras {Math.round(duelo.ahorroPercent)} % en cada 100 g</p>
      <svg viewBox="-44 -179 200 200" className="mx-auto mt-4 hidden min-h-0 flex-1 lg:block"><circle cx="56" cy="-79" r="98" fill="#fff" /><Arroz peso={duelo.ganador === 'A' ? '5 lb' : '2 kg'} destacado={duelo.ganador === 'A'} /></svg>
      <div className="mt-auto mb-5 space-y-3 rounded-2xl bg-white p-4 text-tinta">
        {LADOS.map((l) => {
          const lado = l === 'A' ? duelo.a : duelo.b
          return (
            <div key={l}>
              <p className="flex items-baseline justify-between font-semibold">{lado.product_name}<span className="precio text-3xl">{dinero(lado.costoUnitario * 100, 3)}</span></p>
              <div className={`mt-1 h-3 rounded-full ${l === duelo.ganador ? 'bg-rinde' : 'bg-tinta'}`} style={{ width: `${(lado.costoUnitario / mayor) * 100}%` }} />
            </div>
          )
        })}
        <p className="text-sm text-gris">Costo por cada 100 g</p>
      </div>
    </div>
  )
}

export const PANTALLAS = [Foto, Datos, Veredicto] as const
