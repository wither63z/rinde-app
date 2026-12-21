import BadgeCheck from 'lucide-react/icons/badge-check'
import Newspaper from 'lucide-react/icons/newspaper'
import PackageMinus from 'lucide-react/icons/package-minus'
import TriangleAlert from 'lucide-react/icons/triangle-alert'
import { MarcoTelefono } from './MarcoTelefono'

/** Alertas ficticias: solo muestran el formato del Radar. */
const ALERTAS = [
  { Icono: PackageMinus, tono: 'text-aviso', tipo: 'Trae menos que antes', producto: 'Café Demo', detalle: 'De 500 g a 450 g, mismo precio', personas: 3 },
  { Icono: TriangleAlert, tono: 'text-oferta', tipo: 'Oferta engañosa', producto: 'Pilas Demo AA', detalle: 'El paquete promocional cuesta más por pila', personas: 2 },
]

export function VistaRadar() {
  return (
    <MarcoTelefono titulo="Radar" descripcion="Ejemplo: dos alertas verificadas de la comunidad, cada una con las personas que la confirman, y una noticia del INEC con su fecha.">
      {ALERTAS.map(({ Icono, tono, tipo, producto, detalle, personas }) => (
        <div key={producto} className="rounded-2xl bg-white p-4">
          <p className={`flex items-center gap-2 text-sm font-bold ${tono}`}><Icono className="size-5" /> {tipo}</p>
          <p className="mt-1 text-lg font-bold">{producto}</p>
          <p className="text-sm">{detalle}</p>
          <p className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-rinde"><BadgeCheck className="size-4" /> Verificada, confirmada por {personas} personas</p>
        </div>
      ))}
      <div className="border-t border-[#76828f] pt-3">
        <p className="flex items-center gap-2 text-sm font-bold"><Newspaper className="size-5" /> Boletín</p>
        <p className="mt-1 font-semibold">Los hogares ecuatorianos transforman sus patrones de consumo</p>
        <p className="mt-1 text-sm text-gris">INEC, 29 may 2026</p>
      </div>
    </MarcoTelefono>
  )
}
