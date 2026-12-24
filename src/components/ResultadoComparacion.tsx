import CircleCheckBig from 'lucide-react/icons/circle-check-big'
import Equal from 'lucide-react/icons/equal'
import Info from 'lucide-react/icons/info'
import TriangleAlert from 'lucide-react/icons/triangle-alert'
import type { ComparisonResult } from '../lib/calculateRealCost'
import { costoComparable } from '../lib/costoComparable'
import type { DueloEvaluado } from '../lib/evaluarDuelo'
import { dinero, numero } from '../lib/formato'
import { pedirRindi } from '../services/abrirRindi'
import MessageCircleQuestion from 'lucide-react/icons/message-circle-question'

export type EstadoResultado =
  | { tipo: 'listo'; comparacion: ComparisonResult; lados?: Pick<DueloEvaluado, 'a' | 'b'>; ajustado?: boolean }
  | { tipo: 'incompleto'; mensaje: string }
  | { tipo: 'invalido'; mensaje: string }

const montoUnidad = (n: number) => dinero(n, n < 0.1 ? 3 : 2)

/** Solo presentación: dar la misma precisión a ambos si el redondeo tapa una diferencia real. */
function precisionComparada(a: number, b: number, empate: boolean) {
  if (empate || montoUnidad(a) !== montoUnidad(b)) return null
  for (let d = 3; d <= 6; d++) if (dinero(a, d) !== dinero(b, d)) return d
  return 6
}

/** Aviso para estados sin veredicto: siempre icono + texto, nunca solo color. */
function SinVeredicto({ titulo, mensaje }: { titulo: string; mensaje: string }) {
  return (
    <section aria-label="Resultado" className="resultado-rinde border-l-aviso bg-aviso-fondo">
      <p className="flex items-center gap-2 text-lg font-bold text-aviso"><TriangleAlert aria-hidden="true" size={22} /> {titulo}</p>
      <p className="mt-1 text-tinta">{mensaje}</p>
    </section>
  )
}

/**
 * Resultado de un duelo, igual en Escáner y Manual. Los números llegan calculados por
 * calculateRealCost / evaluarDuelo; aquí solo se ordenan y se formatean.
 * Orden: quién conviene → costo comparable de ambos → condición del ahorro.
 */
export function ResultadoComparacion({ estado }: { estado: EstadoResultado }) {
  if (estado.tipo === 'incompleto') return <SinVeredicto titulo="Falta un producto" mensaje={estado.mensaje} />
  if (estado.tipo === 'invalido') return <SinVeredicto titulo="No se pueden comparar" mensaje={estado.mensaje} />

  const { comparacion: c, lados, ajustado } = estado
  const empate = c.winner === 'empate'
  const ref = costoComparable(1, c.unit).por
  const precision = precisionComparada(costoComparable(c.a.unitCost, c.unit).valor, costoComparable(c.b.unitCost, c.unit).valor, empate)
  const filas = (['A', 'B'] as const)
    .map((letra) => ({ letra, costo: letra === 'A' ? c.a : c.b, lado: lados ? (letra === 'A' ? lados.a : lados.b) : undefined }))
    .sort((x, y) => (x.letra === c.winner ? -1 : y.letra === c.winner ? 1 : 0))
  const condiciones = filas.filter((f) => f.lado && f.lado.paquetes > 1)

  return (
    <section aria-label="Resultado" className={`resultado-rinde ${empate ? 'border-l-tinta' : 'border-l-rinde'}`}>
      <div aria-live="polite">
        <p className={`veredicto-rinde flex items-center gap-2 ${empate ? 'text-tinta' : 'text-rinde'}`}>
          {empate ? <Equal aria-hidden="true" size={30} /> : <CircleCheckBig aria-hidden="true" size={30} />}
          {empate ? 'Da igual cuál lleves' : `Conviene ${c.winner}`}
        </p>
        <p className="mt-1 font-semibold text-tinta">
          {empate ? `Cuestan lo mismo por ${ref}.` : c.savingsPercent < 1 ? `Menos del 1 % de diferencia por ${ref}.` : c.savingsPercent > 99 ? `Más del 99 % de diferencia por ${ref}.` : `Te ahorras ${Math.round(c.savingsPercent)} % en cada ${ref}.`}
        </p>
      </div>

      <ol className="mt-4 divide-y divide-borde border-y border-borde" aria-label={`Costo por ${ref}`}>
        {filas.map(({ letra, costo, lado }) => {
          const gana = letra === c.winner
          const comp = costoComparable(costo.unitCost, c.unit)
          return (
            <li key={letra} className="grid grid-cols-[auto_1fr_auto] items-center gap-3 py-3">
              <span aria-hidden="true" className="grid size-9 place-items-center rounded-lg bg-percha font-extrabold text-tinta">{letra}</span>
              <span className="min-w-0">
                <span className="block truncate font-semibold">{costo.product_name}</span>
                <span className={`text-sm font-semibold ${gana ? 'text-rinde' : 'text-gris'}`}>
                  {gana ? 'Conviene' : empate ? 'Igual' : `Más caro por ${ref}`}<span className="sr-only"> · producto {letra}</span>
                </span>
                {lado && <span className="block text-sm text-tinta">
                  Pagas {dinero(lado.total)}{lado.paquetes > 1 ? ` por ${lado.paquetes} paquetes` : ''}.
                </span>}
              </span>
              <span className="text-right">
                <span className={`precio block text-2xl ${gana ? 'text-rinde' : 'text-tinta'}`}>{precision === null ? montoUnidad(comp.valor) : dinero(comp.valor, precision)}</span>
                <span className="text-xs font-semibold text-gris">por {comp.por}</span>
              </span>
            </li>
          )
        })}
      </ol>
      {precision !== null && <p className="mt-2 text-sm text-gris">Comparamos sin redondear los precios por {ref}.</p>}

      {(condiciones.length > 0 || ajustado) && (
        <div className="mt-3 flex gap-2 text-sm text-tinta">
          <Info aria-hidden="true" size={18} className="mt-0.5 shrink-0 text-gris" />
          <div className="space-y-1">
            {condiciones.map(({ letra, lado }) => lado && (
              <p key={letra}>
                <strong>Condición:</strong> lleva {lado.paquetes} unidades de {letra} y paga{' '}
                <span className="precio">{dinero(lado.total)}</span> por {numero(lado.cantidadBase)} {c.unit === 'unidades' ? 'unidades' : c.unit}.
              </p>
            ))}
            {ajustado && condiciones.length === 0 && <p>Incluye el impuesto o la unidad que indicaste.</p>}
            <button type="button" className="inline-flex min-h-11 items-center gap-1.5 font-semibold underline focus-visible:outline-2"
              onClick={() => pedirRindi(empate ? '¿Por qué salen igual si tienen promoción o unidades distintas?' : `¿Por qué conviene ${c.winner} si tiene promoción o unidades distintas?`)}>
              <MessageCircleQuestion aria-hidden="true" size={16} /> ¿No entiendes este cálculo? Pregúntale a Rindi
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
