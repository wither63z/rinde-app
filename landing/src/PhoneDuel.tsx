import { useState } from 'react'
import { calculateRealCost, verdictText } from '../../src/lib/calculateRealCost'
import { offlineComparisons } from '../../src/data/offlineComparisons'
import { costoUnitario, dinero } from '../../src/lib/formato'

const caso = offlineComparisons[0]!
const r = calculateRealCost(caso.productA, caso.productB)
const resultado = r.ok ? r : null

function Etiqueta({ letra, nombre, precio, detalle, porUso, gana, extraClass }: {
  letra: string
  nombre: string
  precio: number
  detalle: string
  porUso: number
  gana: boolean
  extraClass?: string
}) {
  return (
    <div className={`duel-tag relative rounded-md bg-percha p-3 shadow-[0_2px_0_#c9a300] ${extraClass ?? ''}`}>
      <p className="text-xs font-semibold">{letra} · {nombre}</p>
      <p className="precio mt-1 text-4xl">{dinero(precio)}</p>
      <p className="text-xs">{detalle}</p>
      <p className={`duel-late mt-2 rounded bg-white/80 px-1.5 py-0.5 text-xs font-bold ${gana ? 'text-rinde' : 'text-oferta'}`}>
        {costoUnitario(porUso)} por lavada
      </p>
      {gana && (
        <span className="duel-stamp absolute -top-3 -right-2 rounded-full border-2 border-rinde bg-white px-2 py-0.5 text-xs font-extrabold text-rinde">
          Rinde más
        </span>
      )}
      {!gana && (
        <span className="duel-late absolute -top-3 -right-2 rounded-full bg-oferta px-2 py-0.5 text-xs font-bold text-white">
          Oferta engañosa
        </span>
      )}
    </div>
  )
}

/** Demo del hero: el porcentaje sale de calculateRealCost, el mismo motor de la app. */
export function PhoneDuel() {
  const [vuelta, setVuelta] = useState(0)
  if (!resultado) return null
  const ganaA = resultado.winner === 'A'

  return (
    <figure className="mx-auto w-full max-w-[320px] md:max-w-[380px]">
      <div className="rounded-[2.2rem] bg-tinta p-2.5 shadow-xl">
        <div key={vuelta} className="relative overflow-hidden rounded-[1.7rem] bg-niebla px-4 pt-8 pb-5">
          <p className="text-sm font-bold">Duelo en pasillo</p>
          <div className="relative mt-5 grid grid-cols-2 gap-3">
            <div aria-hidden="true" className="duel-scan pointer-events-none absolute inset-x-0 z-10 h-0.5 bg-rinde shadow-[0_0_12px_2px_#0a7a3d]" />
            <Etiqueta letra="A" nombre="Detergente 1 kg" precio={caso.productA.price} detalle="20 lavadas" porUso={resultado.a.unitCost} gana={ganaA} />
            <Etiqueta letra="B" nombre="Formato ahorro 2 kg" precio={caso.productB.price} detalle="35 lavadas" porUso={resultado.b.unitCost} gana={!ganaA} extraClass="duel-tag-b" />
          </div>
          <p className="duel-late mt-5 rounded-lg bg-rinde px-3 py-2.5 text-center text-sm font-bold text-white">
            {verdictText(resultado)}
          </p>
        </div>
      </div>
      <figcaption className="mt-3 flex items-center justify-between gap-2 text-sm text-gris">
        <span>Ejemplo con precios ficticios.</span>
        <button type="button" onClick={() => setVuelta((v) => v + 1)} className="min-h-11 cursor-pointer rounded-md px-3 font-semibold text-tinta underline underline-offset-4 hover:bg-niebla">
          Repetir
        </button>
      </figcaption>
    </figure>
  )
}
