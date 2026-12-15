import ArrowRight from 'lucide-react/icons/arrow-right'
import TriangleAlert from 'lucide-react/icons/triangle-alert'
import { verdictText } from '../../lib/calculateRealCost'
import type { AiProductExtraction } from '../../schemas/rinde.schemas'
import type { DuelState } from './useDuelScan'
import type { DueloEvaluado } from '../../lib/evaluarDuelo'
import { asignarSlots } from './duelSlots'
import { costoUnitario, dinero, numero } from '../../lib/formato'
import { verificarOferta } from '../../lib/ofertaAritmetica'
import { UNIT_LABEL } from '../../lib/calculateRealCost'

type Outcome = Extract<DuelState, { fase: 'resultado' }>['outcome']

type LadoAjustado = DueloEvaluado['a']

function ProductoLeido({ letra, p, gana, ajuste, unidad }: { letra: string; p: AiProductExtraction; gana: boolean; ajuste?: LadoAjustado; unidad: string }) {
  return (
    <li className={`rounded-2xl bg-white p-3 ${gana ? 'shadow-[0_0_0_3px_var(--color-rinde)]' : 'shadow-[0_0_0_1px_var(--color-borde)]'}`}>
      <p className="text-xs font-semibold text-gris">
        Producto {letra} {gana && <span className="text-rinde-win">· Ganador</span>}
      </p>
      <p className="font-semibold">{p.product_name}</p>
      <p className="precio text-base text-tinta">
        {dinero(p.price)} por {numero(p.quantity)} {p.unit} <ArrowRight aria-label="equivale a" size={14} className="inline align-[-2px]" /> {costoUnitario(p.price / p.quantity)} por {p.unit === 'usos' ? 'uso' : p.unit}
      </p>
      {ajuste && (
        <p className="precio text-base text-rinde">
          Con tus ajustes: {dinero(ajuste.total)} por {numero(ajuste.cantidadBase)} {unidad} <ArrowRight aria-label="equivale a" size={14} className="inline align-[-2px]" /> {costoUnitario(ajuste.costoUnitario)} por {unidad === 'usos' ? 'uso' : unidad}
        </p>
      )}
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
export function DuelResult({ outcome, conFoto, ajuste }: { outcome: Outcome; conFoto: { A: boolean; B: boolean }; ajuste?: DueloEvaluado }) {
  const { A: a, B: b } = asignarSlots(conFoto, outcome.extraction.products)
  const c = ajuste ? ajuste.comparacion : outcome.comparison
  const ganador = ajuste ? ajuste.ganador : c?.ok ? c.winner : null
  const oferta = a && b ? verificarOferta(a, b, { A: a.is_fake_offer_suspect, B: b.is_fake_offer_suspect }) : null

  return (
    <section className="space-y-3">
      {c === null && (
        <p className="rounded-xl bg-[#fff4d6] p-3 text-aviso">
          Solo se leyó un producto: falta el otro para comparar.
        </p>
      )}
      {c && !c.ok && <p className="rounded-xl border-l-[6px] border-oferta bg-white p-3 font-semibold text-oferta">{c.message}</p>}
      {c?.ok && (
        <div className="rounded-2xl border-l-[6px] border-rinde bg-white p-4">
          <p className="precio text-2xl text-rinde">{verdictText(c)}</p>
          {ajuste && <p className="mt-1 text-sm font-semibold text-tinta">Incluye tu promoción o impuesto.</p>}
        </div>
      )}
      {oferta && (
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
      <ul className="space-y-2">
        {a && <ProductoLeido letra="A" p={a} gana={ganador === 'A'} ajuste={ajuste?.a} unidad={ajuste?.unit ?? a.unit} />}
        {b && <ProductoLeido letra="B" p={b} gana={ganador === 'B'} ajuste={ajuste?.b} unidad={ajuste?.unit ?? b.unit} />}
      </ul>
    </section>
  )
}
