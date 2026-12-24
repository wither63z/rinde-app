import { CompararRendimiento } from '../../components/CompararRendimiento'
import { requiereRendimiento, SIN_RENDIMIENTO } from '../../components/rendimiento'
import { verdictText } from '../../lib/veredicto'
import Check from 'lucide-react/icons/check'
import ListPlus from 'lucide-react/icons/list-plus'
import Save from 'lucide-react/icons/save'
import { useState } from 'react'
import { CATEGORY_LABEL } from '../../components/categoryLabels'
import { compararConHistorial } from '../../lib/evaluarDuelo'
import { ivaPreferido } from '../../services/preferenciasLocal'
import { conDescuento, evaluarAfiliacion, type Par, type Ajuste } from '../../components/afiliacion'
import { aProductoDuelo, ajustesDesde, hayAjustes } from '../../lib/ajustesProducto'
import { CATEGORIES, categorySchema, type AiProductExtraction, type Category } from '../../schemas/rinde.schemas'
import { itemDesdeDuelo } from '../../lib/listaCompra'
import { agregarALista } from '../../services/listaLocal'
import { obtenerRepositorio } from '../../services/repositorio'
import { AvisoReduflacion } from './AvisoReduflacion'
import { EvaluacionAjustada } from './EvaluacionAjustada'
import { DuelResult } from './DuelResult'
import type { DuelState } from './useDuelScan'
import { FrenteAHistorial } from './FrenteAHistorial'
import { BotonCompartir } from './BotonCompartir'
import { contenidoDuelo } from '../../lib/tarjetaCompartir'
import type { DatosInicio } from './useDatosInicio'
import { vibrar } from '../../services/vibracion'

interface Props {
  a: AiProductExtraction | null
  b: AiProductExtraction | null
  datos: DatosInicio
  outcome: Extract<DuelState, { fase: 'resultado' }>['outcome']
  conFoto: { A: boolean; B: boolean }
}

/**
 * Entrada: productos leídos por slot e historial del usuario
 * Proceso: ajustes de unidad, IVA y promo → evaluarDuelo (aritmética en src/lib)
 * Salida: veredicto ajustado, guardado del duelo y aviso de reduflación
 */
export function AccionesResultado({ a, b, datos, outcome, conFoto }: Props) {
  const [category, setCategory] = useState<Category>('otro')
  const [estado, setEstado] = useState<'listo' | 'guardando' | 'guardado'>('listo')
  const [error, setError] = useState<string | null>(null)
  const [enLista, setEnLista] = useState(false)
  const [errorLista, setErrorLista] = useState<string | null>(null)
  const [ajustes, setAjustes] = useState<Par>(() => ({ A: ajustesDesde(a?.unit, ivaPreferido()), B: ajustesDesde(b?.unit, ivaPreferido()) }))
  // Se compara contra lo cargado antes de guardar este duelo (no contra sí mismo).
  const [previa, setPrevia] = useState(() => ({ sesion: datos.sesion, scans: datos.scans, alertas: datos.alertas }))
  // Las fotos y ajustes pueden seguir a la vista; sus referencias de precio no pertenecen a otra cuenta.
  const base = previa.sesion === datos.sesion ? previa : { sesion: datos.sesion, scans: datos.scans, alertas: datos.alertas }
  if (base !== previa) setPrevia(base)

  const [rendimiento, cambiarBase] = useState(SIN_RENDIMIENTO)
  const estimado = !!(a && b && (rendimiento.base !== 'contenido' || requiereRendimiento(a, b, ajustes)))
  const ev = a && b && !estimado
    ? evaluarAfiliacion({ A: a, B: b }, ajustes, base, { A: a.is_fake_offer_suspect, B: b.is_fake_offer_suspect })
    : null
  const ajustado = Boolean(ajustes.A.descuento || ajustes.B.descuento || (a && hayAjustes(ajustes.A, a.unit, ivaPreferido())) || (b && hayAjustes(ajustes.B, b.unit, ivaPreferido())))
  const solo = a && !b ? { lado: 'A' as const, p: a } : !a && b ? { lado: 'B' as const, p: b } : null
  const individual = solo && conDescuento(solo.p, ajustes[solo.lado])
  const frente = individual
    ? compararConHistorial(aProductoDuelo(individual.producto, individual.ajuste), individual.ajuste.promo, individual.ajuste.iva, base)
    : null
  const reduflacion = ev?.ok ? ev.reduflacion : (frente?.reduflacion ?? null)
  const ganadorLista = ev?.ok ? itemDesdeDuelo(ev) : null
  const sumarGanador = () => {
    if (!ganadorLista) return
    const resultado = agregarALista(ganadorLista)
    setErrorLista(resultado.ok ? null : resultado.mensaje)
    setEnLista(resultado.ok)
  }
  const precioReducido = solo ? solo.p.price : reduflacion && b && reduflacion.product_name === b.product_name ? b.price : (a?.price ?? 0)

  const cambiar = (lado: 'A' | 'B', valor: Ajuste) => {
    setAjustes((previo) => ({ ...previo, [lado]: valor }))
    setEstado('listo')
  }

  async function guardar() {
    if (!ev?.ok) return
    setEstado('guardando')
    setError(null)
    try {
      await obtenerRepositorio().guardarEscaneo({
        product_a: ev.a.compra, product_b: ev.b.compra, unit: ev.unit, winner: ev.ganador,
        savings_percent: ev.ahorroPercent, source: 'ia', category,
      })
      setEstado('guardado')
      vibrar('exito')
      await datos.recargar()
    } catch (e) {
      setEstado('listo')
      setError(e instanceof Error ? e.message : 'No se guardó la comparación. Intenta otra vez.')
    }
  }

  return (
    <div className="space-y-3">
      {a && b && <CompararRendimiento a={a} b={b} ajustes={ajustes} valor={rendimiento} cambiar={cambiarBase} />}
      {ev?.ok && <p role="status" className="sr-only">{verdictText(ev.comparacion)}</p>}
      <DuelResult ocultarVeredicto={estimado || ev?.ok === false} outcome={outcome} conFoto={conFoto} ajuste={ajustado && ev?.ok ? ev : undefined}
        ajustes={a && b ? <EvaluacionAjustada ajustes={ajustes} onCambio={cambiar} ev={ev} ajustado={ajustado} /> : null} />
      {frente && <FrenteAHistorial frente={frente} />}
      {ev?.ok && (
        <div className="grid grid-cols-[1fr_auto] items-end gap-2">
          <label className="block space-y-1.5 text-sm font-semibold">
            Categoría
            <select className="control-rinde" value={category} disabled={estado === 'guardando'}
              onChange={(e) => setCategory(categorySchema.parse(e.target.value))}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_LABEL[c]}</option>)}
            </select>
          </label>
          <button type="button" onClick={() => void guardar()} disabled={estado !== 'listo'}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-tinta px-4 font-semibold text-white disabled:opacity-60">
            {estado === 'guardado' ? <Check aria-hidden="true" size={18} /> : <Save aria-hidden="true" size={18} />}
            {estado === 'guardando' ? 'Guardando…' : estado === 'guardado' ? 'Comparación guardada' : 'Guardar comparación'}
          </button>
        </div>
      )}
      {ganadorLista && (
        <button type="button" onClick={sumarGanador} disabled={enLista}
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-white font-semibold text-tinta shadow-[0_0_0_1px_var(--color-borde)] disabled:opacity-60">
          <ListPlus aria-hidden="true" size={18} /> {enLista ? 'Producto agregado a tu lista' : 'Agregar a mi lista'}
        </button>
      )}
      {ganadorLista && errorLista && <p role="alert" className="text-sm font-medium text-oferta">{errorLista}</p>}
      {ev?.ok && <BotonCompartir contenido={contenidoDuelo(ev.a.compra.product_name, ev.b.compra.product_name, ev.ganador, ev.ahorroPercent)} />}
      {!estimado && estado === 'guardado' && <p role="status" className="text-sm font-medium text-rinde">Comparación guardada en tu historial.</p>}
      {error && <p role="alert" className="text-sm font-medium text-oferta">{error}</p>}
      {reduflacion && <AvisoReduflacion r={reduflacion} precio={precioReducido} category={category} />}
    </div>
  )
}
