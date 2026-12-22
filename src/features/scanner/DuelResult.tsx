import ArrowRight from 'lucide-react/icons/arrow-right'
import TriangleAlert from 'lucide-react/icons/triangle-alert'
import { ResultadoComparacion } from '../../components/ResultadoComparacion'
import { costoComparable } from '../../lib/costoComparable'
import type { ReactNode } from 'react'
import type { AiProductExtraction } from '../../schemas/rinde.schemas'
import type { DuelState } from './useDuelScan'
import type { DueloEvaluado } from '../../lib/evaluarDuelo'
import { asignarSlots } from './duelSlots'
import { dinero, numero } from '../../lib/formato'
import { verificarOferta } from '../../lib/ofertaAritmetica'
import { UNIT_LABEL } from '../../lib/calculateRealCost'

type Outcome = Extract<DuelState, { fase: 'resultado' }>['outcome']

/** Costo de lo leído en la misma referencia que el resultado (por 100 g, por unidad…). */
function costoLeido(p: AiProductExtraction): string {
  const c = costoComparable(p.price / p.quantity, p.unit)
  return `${dinero(c.valor, c.valor < 0.1 ? 3 : 2)} por ${c.por}`
}

/** Datos leídos de las fotos, para revisar. El veredicto vive en ResultadoComparacion. */
function ProductoLeido({ letra, p }: { letra: string; p: AiProductExtraction }) {
  return (
    <li className="rounded-2xl bg-white p-3 shadow-[0_0_0_1px_var(--color-borde)]">
      <p className="text-xs font-semibold text-gris">Producto {letra}</p>
      <p className="font-semibold">{p.product_name}</p>
      <p className="precio text-base text-tinta">
        {dinero(p.price)} por {numero(p.quantity)} {p.unit} <ArrowRight aria-label="equivale a" size={14} className="inline align-[-2px]" /> {costoLeido(p)}
      </p>
      {p.is_fake_offer_suspect && (
        <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-rinde-warn"><TriangleAlert aria-hidden="true" size={16} /> Posible oferta engañosa</p>
      )}
      {p.ai_notes && <p className="mt-1 text-xs text-gris">IA: {p.ai_notes}</p>}
    </li>
  )
}

/**
 * Veredicto del duelo. Los números vienen de calculateRealCost, nunca de la IA.
 * Con ajustes (promo, IVA o unidad) el titular y el ganador salen del duelo ajustado, para no
 * mostrar dos veredictos distintos en la misma pantalla.
 */
export function DuelResult({ ocultarVeredicto, outcome, conFoto, ajuste, ajustes }: { ocultarVeredicto: boolean; outcome: Outcome; conFoto: { A: boolean; B: boolean }; ajuste?: DueloEvaluado; ajustes?: ReactNode }) {
  const { A: a, B: b } = asignarSlots(conFoto, outcome.extraction.products)
  const c = ajuste ? ajuste.comparacion : outcome.comparison
  const oferta = a && b ? verificarOferta(a, b, { A: a.is_fake_offer_suspect, B: b.is_fake_offer_suspect }) : null

  return (
    <section className="space-y-3">
      {!ocultarVeredicto && <ResultadoComparacion estado={
        c === null ? { tipo: 'incompleto', mensaje: 'Solo pudimos leer un producto. Agrega la foto del otro o escribe sus datos a mano.' }
          : !c.ok ? { tipo: 'invalido', mensaje: c.message }
            : { tipo: 'listo', comparacion: c, lados: ajuste, ajustado: Boolean(ajuste) }} />}
      {!ocultarVeredicto && oferta && (
        <p className="flex items-start gap-2 rounded-xl border-l-[6px] border-oferta bg-white p-3 font-semibold text-oferta">
          <TriangleAlert aria-hidden="true" size={18} className="mt-0.5 shrink-0" />
          <span>
            Comprobado con la calculadora: el producto {oferta.slot}{oferta.motivo === 'mayor_tamano' ? ', el envase más grande,' : ''}{' '}
            {oferta.sobrecostoPercent > 0
              ? <>cuesta <span className="precio">{Math.round(oferta.sobrecostoPercent)} %</span> más por {UNIT_LABEL[a?.unit ?? 'g']}.</>
              : <>no baja el costo por {UNIT_LABEL[a?.unit ?? 'g']}.</>} No es un ahorro real.
          </span>
        </p>
      )}
      {ajustes}
      <h3 className="pt-1 text-sm font-semibold text-gris">Datos leídos de las fotos</h3>
      <ul className="space-y-2">
        {a && <ProductoLeido letra="A" p={a} />}
        {b && <ProductoLeido letra="B" p={b} />}
      </ul>
    </section>
  )
}
