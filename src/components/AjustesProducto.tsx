import { conTipoPromo, type AjustesProducto as Ajustes } from '../lib/ajustesProducto'
import { TASAS_IVA, TIPOS_PROMO, type TipoPromo } from '../lib/promosIva'
import { esUnidadLocal, ETIQUETA_UNIDAD_LOCAL, UNIDADES_LOCALES } from '../lib/unidadesEcuador'

const PROMO_TEXTO: Record<TipoPromo, string> = {
  ninguna: 'Sin promo',
  '2x1': '2x1',
  '3x2': '3x2',
  segunda_50: '2.ª al 50 %',
  lleva_n_por_x: 'Lleva N por $X',
}

const control = 'block h-11 w-full min-w-0 rounded-xl border border-borde bg-white px-2.5 text-base text-tinta focus:border-tinta focus:outline-none focus:ring-3 focus:ring-tinta/15'
const etiqueta = 'block min-w-0 space-y-1 text-xs font-semibold text-gris'
const numero = (v: string) => (v === '' ? Number.NaN : Number(v))

interface Props {
  /** Prefijo único para los ids (p. ej. «manual-A»). */
  id: string
  valor: Ajustes
  onCambio: (valor: Ajustes) => void
  /** Muestra el selector de unidad (en Manual reemplaza al de la unidad base). */
  conUnidad?: boolean
}

/** Controles compactos en línea: unidad local, IVA (0 o 15 %, ya incluido) y promoción. */
export function AjustesProducto({ id, valor, onCambio, conUnidad = true }: Props) {
  const { unidad, iva, promo } = valor
  return (
    <div className="grid grid-cols-2 gap-2">
      {conUnidad && (
        <label className={etiqueta}>
          Unidad del cartel
          <select className={control} value={unidad}
            onChange={(e) => esUnidadLocal(e.target.value) && onCambio({ ...valor, unidad: e.target.value })}>
            {UNIDADES_LOCALES.map((u) => <option key={u} value={u}>{ETIQUETA_UNIDAD_LOCAL[u]}</option>)}
          </select>
        </label>
      )}
      <label className={etiqueta}>
        Promoción
        <select className={control} value={promo.tipo}
          onChange={(e) => {
            const tipo = TIPOS_PROMO.find((t) => t === e.target.value)
            if (tipo) onCambio({ ...valor, promo: conTipoPromo(promo, tipo) })
          }}>
          {TIPOS_PROMO.map((t) => <option key={t} value={t}>{PROMO_TEXTO[t]}</option>)}
        </select>
      </label>

      {promo.tipo === 'lleva_n_por_x' && (
        <div className="col-span-2 grid grid-cols-2 gap-2">
          <label className={etiqueta}>
            Lleva (N)
            <input className={control} type="number" inputMode="numeric" min="1" step="1"
              value={Number.isNaN(promo.n) ? '' : promo.n}
              onChange={(e) => onCambio({ ...valor, promo: { ...promo, n: numero(e.target.value) } })} />
          </label>
          <label className={etiqueta}>
            Por ($X)
            <input className={control} type="number" inputMode="decimal" min="0" step="any"
              value={Number.isNaN(promo.precioTotal) ? '' : promo.precioTotal}
              onChange={(e) => onCambio({ ...valor, promo: { ...promo, precioTotal: numero(e.target.value) } })} />
          </label>
        </div>
      )}

      <fieldset className="col-span-2 flex flex-wrap items-center gap-x-3 gap-y-2">
        <legend className="sr-only">IVA</legend>
        <span aria-hidden="true" className="text-xs font-semibold text-gris">IVA</span>
        <div className="inline-flex rounded-xl bg-niebla p-1">
          {TASAS_IVA.map((t) => (
            <button key={t} type="button" aria-pressed={iva.tasa === t}
              onClick={() => onCambio({ ...valor, iva: { ...iva, tasa: t } })}
              className={`min-h-9 min-w-14 rounded-lg px-2 text-sm font-semibold ${iva.tasa === t ? 'bg-tinta text-white' : 'text-tinta'}`}>
              <span className="precio">{t} %</span><span className="sr-only"> de IVA</span>
            </button>
          ))}
        </div>
        <label htmlFor={`${id}-iva-incluido`} className="flex min-h-11 items-center gap-2 text-sm font-medium text-tinta">
          <input id={`${id}-iva-incluido`} type="checkbox" role="switch" className="size-5 accent-tinta"
            checked={iva.incluido} disabled={iva.tasa === 0}
            onChange={(e) => onCambio({ ...valor, iva: { ...iva, incluido: e.target.checked } })} />
          Ya incluido en cartel
        </label>
      </fieldset>
    </div>
  )
}
