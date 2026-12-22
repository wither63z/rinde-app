import TrendingUp from 'lucide-react/icons/trending-up'
import { cambioFrenteAnterior, type PrecioAnterior } from '../../../src/lib/buscarPorCodigo'
import { dinero } from '../../../src/lib/formato'
import { MarcoTelefono } from './MarcoTelefono'

const ANTES: PrecioAnterior = {
  nombre: 'Avena Demo', precio: 1.6, cantidad: 500, unidad: 'g', fecha: '2026-11-30T12:00:00Z', fechaTexto: 'hace 3 semanas', costoUnitario: 1.6 / 500, origen: 'codigo',
}
const HOY = 1.76
const cambio = cambioFrenteAnterior(ANTES, HOY, 500) ?? 0

/** Anchos de barra de un código ficticio: decorativo, no codifica ningún producto. */
const BARRAS = [2, 1, 1, 3, 1, 2, 2, 1, 4, 1, 1, 2, 3, 1, 1, 1, 2, 3, 1, 2, 1, 1, 4, 1, 2, 1, 1, 3, 2, 1, 1, 2]
const POSICIONES = BARRAS.map((_, i) => BARRAS.slice(0, i).reduce((s, b) => s + b + 1.4, 0))
const TOTAL = BARRAS.reduce((s, b) => s + b + 1.4, 0)

function Codigo() {
  return (
    <svg viewBox={`0 0 ${TOTAL} 34`} preserveAspectRatio="none" className="h-20 w-full">
      {BARRAS.map((ancho, i) => <rect key={i} x={POSICIONES[i]} y="0" width={ancho} height="34" fill="var(--color-tinta)" />)}
    </svg>
  )
}

export function VistaCodigo() {
  return (
    <MarcoTelefono titulo="Código de barras" descripcion="Ejemplo: al leer un código de barras aparece el producto, el último precio que guardaste y cuánto subió por gramo.">
      <div className="relative rounded-2xl bg-white px-8 py-6">
        <Codigo />
        <span className="absolute inset-x-4 top-1/2 h-0.5 bg-oferta" />
      </div>
      <div className="rounded-2xl bg-white p-4">
        <p className="text-lg font-bold">Avena Demo, 500 g</p>
        <p className="text-sm text-gris">Datos de Open Food Facts</p>
        <div className="mt-4 grid grid-cols-2 divide-x divide-borde border-y border-borde">
          <p className="py-3"><span className="block text-sm text-gris">{ANTES.fechaTexto}</span><span className="precio text-4xl">{dinero(ANTES.precio)}</span></p>
          <p className="py-3 pl-4"><span className="block text-sm text-gris">hoy en percha</span><span className="precio text-4xl">{dinero(HOY)}</span></p>
        </div>
        <p className="mt-3 flex items-center gap-2 font-bold text-oferta"><TrendingUp className="size-5" /> Subió {Math.round(cambio)} % por gramo</p>
      </div>
    </MarcoTelefono>
  )
}
