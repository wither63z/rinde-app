import CircleCheckBig from 'lucide-react/icons/circle-check-big'
import TriangleAlert from 'lucide-react/icons/triangle-alert'
import { useState } from 'react'
import { costoUnitario, dinero } from '../../src/lib/formato'
import { CASOS_DEMO, type CasoDemo, type LadoDemo } from './casosDemo'

function Etiqueta({ lado, unidad, segunda }: { lado: LadoDemo; unidad: string; segunda: boolean }) {
  return (
    <div className={`duel-tag relative rounded-md bg-percha p-3 text-tinta shadow-[0_2px_0_#c9a300] ${segunda ? 'duel-tag-b' : ''}`}>
      <p className="text-xs font-semibold">{lado.letra}</p>
      <p className="text-sm leading-tight font-semibold">{lado.nombre}</p>
      <p className="precio mt-1 text-4xl">{dinero(lado.precio)}</p>
      <p className="text-sm">{lado.detalle}</p>
      <p className={`duel-late mt-2 rounded bg-white px-1.5 py-1 text-xs font-bold ${lado.gana ? 'text-rinde' : 'text-oferta'}`}>
        <span className="precio text-sm">{costoUnitario(lado.porUnidad)}</span> por {unidad}
      </p>
      <span className={`duel-stamp absolute -top-3 -right-2 rounded-full px-2 py-0.5 text-xs font-extrabold ${lado.gana ? 'border-2 border-rinde bg-white text-rinde' : 'bg-oferta text-white'}`}>
        {lado.sello}
      </span>
    </div>
  )
}

/** Demo del inicio: dos casos ficticios; los números salen del mismo motor de la app. */
export function PhoneDuel() {
  const [caso, setCaso] = useState<CasoDemo | undefined>(CASOS_DEMO[0])
  const [vuelta, setVuelta] = useState(0)
  if (!caso) return null
  const elegir = (c: CasoDemo) => { setCaso(c); setVuelta((v) => v + 1) }

  return (
    <figure className="mx-auto w-full max-w-[340px] md:max-w-[390px]">
      <div className="rounded-[2.2rem] bg-tinta p-2.5 shadow-[0_24px_48px_-16px_rgb(19_35_63/.45)]">
        <div key={vuelta} className="relative overflow-hidden rounded-[1.7rem] bg-niebla px-4 pt-7 pb-5">
          <p className="text-sm font-bold text-tinta">Duelo en pasillo</p>
          <div className="relative mt-5 grid grid-cols-2 gap-3">
            <div aria-hidden="true" className="duel-scan pointer-events-none absolute inset-x-0 z-10 h-0.5 bg-rinde shadow-[0_0_12px_2px_#0a7a3d]" />
            <Etiqueta lado={caso.lados[0]} unidad={caso.unidad} segunda={false} />
            <Etiqueta lado={caso.lados[1]} unidad={caso.unidad} segunda />
          </div>
          <div aria-live="polite" className={`duel-late mt-5 rounded-xl border-l-[6px] bg-white p-3 shadow-sm ${caso.tono === 'rinde' ? 'border-rinde' : 'border-oferta'}`}>
            <p className={`veredicto flex items-center gap-2 text-2xl ${caso.tono === 'rinde' ? 'text-rinde' : 'text-oferta'}`}>
              {caso.tono === 'rinde' ? <CircleCheckBig aria-hidden="true" className="size-6 shrink-0" /> : <TriangleAlert aria-hidden="true" className="size-6 shrink-0" />}
              {caso.titular}
            </p>
            <p className="mt-1 text-sm leading-snug text-tinta">{caso.motivo}</p>
          </div>
        </div>
      </div>
      <figcaption className="mt-4 space-y-2">
        <div role="group" aria-label="Elegir ejemplo" className="grid grid-cols-2 gap-1 rounded-xl bg-niebla p-1">
          {CASOS_DEMO.map((c) => (
            <button key={c.id} type="button" aria-pressed={c.id === caso.id} onClick={() => elegir(c)}
              className={`min-h-11 rounded-lg px-2 text-sm font-semibold ${c.id === caso.id ? 'bg-tinta text-white' : 'text-tinta hover:bg-white'}`}>
              {c.boton}
            </button>
          ))}
        </div>
        <p className="text-sm text-gris">Precios y productos inventados para el ejemplo.</p>
      </figcaption>
    </figure>
  )
}
