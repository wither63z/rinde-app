import { Monto } from './Decimal'
import { descuentos, type Ajuste as Ajustes } from './afiliacion'
import { conTipoPromo } from '../lib/ajustesProducto'
import { TIPOS_PROMO, type TipoPromo } from '../lib/promosIva'
import { esUnidadLocal, ETIQUETA_UNIDAD_LOCAL, type UnidadLocal } from '../lib/unidadesEcuador'

const PROMO_TEXTO: Record<TipoPromo, string> = {
  ninguna: 'Sin promoción',
  '2x1': 'Lleva 2, paga 1',
  '3x2': 'Lleva 3, paga 2',
  segunda_50: 'La segunda a mitad de precio',
  lleva_n_por_x: 'Varias por un precio fijo',
}
/** Las unidades de siempre primero; las menos usadas, agrupadas. */
const COMUNES: readonly UnidadLocal[] = ['g', 'kg', 'lb', 'ml', 'l', 'unidades', 'usos']
const MAS: readonly UnidadLocal[] = ['oz', 'arroba', 'quintal', 'galon']
const NOMBRE: Partial<Record<UnidadLocal, string>> = {
  g: 'gramos (g)', kg: 'kilos (kg)', lb: 'libras (lb)', ml: 'mililitros (ml)', l: 'litros (L)',
  oz: 'onzas (oz)', arroba: 'arrobas', quintal: 'quintales', galon: 'galones', unidades: 'unidades', usos: 'usos o lavadas',
}
const nombre = (u: UnidadLocal) => NOMBRE[u] ?? ETIQUETA_UNIDAD_LOCAL[u]

const control = 'block min-h-11 w-full min-w-0 rounded-xl border border-borde-control bg-white px-2.5 text-base text-tinta focus:border-tinta focus:outline-none focus:ring-3 focus:ring-tinta/15'
const etiqueta = 'block min-w-0 space-y-1 text-sm font-semibold text-tinta'
const numero = (v: string) => (v === '' ? Number.NaN : Number(v.replace(',', '.')))

interface Props {
  /** Prefijo único para los ids (p. ej. «manual-A»). */
  id: string
  valor: Ajustes
  onCambio: (valor: Ajustes) => void
  compacto?: boolean
  abrirAjustes?: boolean
}

/** Controles compartidos de Manual y Escáner: unidad, precio final y promoción, en palabras simples. */
export function ControlesDuelo({ id, valor, onCambio, compacto = false, abrirAjustes = false }: Props) {
  const { unidad, iva, promo } = valor
  const producto = id.slice(-1)
  const esFinal = iva.incluido || iva.tasa === 0
  const selectorUnidad = (
      <label className={etiqueta}>
        ¿En qué viene?
        <select aria-label={`¿En qué viene? Producto ${producto}`} className={control} value={unidad}
          onChange={(e) => esUnidadLocal(e.target.value) && onCambio({ ...valor, unidad: e.target.value })}>
          {COMUNES.map((u) => <option key={u} value={u}>{nombre(u)}</option>)}
          <optgroup label="Más unidades">
            {MAS.map((u) => <option key={u} value={u}>{nombre(u)}</option>)}
          </optgroup>
        </select>
      </label>
  )
  const ajustesExtra = (<>
      <label className={`${etiqueta} ${compacto ? 'col-span-2' : ''}`}>
        ¿Tiene promoción?
        <select aria-label={`¿Tiene promoción? Producto ${producto}`} className={control} value={promo.tipo}
          onChange={(e) => {
            const tipo = TIPOS_PROMO.find((t) => t === e.target.value)
            if (tipo) onCambio({ ...valor, promo: conTipoPromo(promo, tipo) })
          }}>
          {TIPOS_PROMO.map((t) => <option key={t} value={t}>{PROMO_TEXTO[t]}</option>)}
        </select>
      </label>

      {promo.tipo === 'lleva_n_por_x' && (
        <div className="col-span-2 grid grid-cols-2 gap-3">
          <label className={etiqueta}>
            ¿Cuántas llevas?
            <input aria-label={`¿Cuántas llevas? Producto ${producto}`} className={control} type="number" inputMode="numeric" min="1" step="1"
              value={Number.isNaN(promo.n) ? '' : promo.n}
              onChange={(e) => onCambio({ ...valor, promo: { ...promo, n: numero(e.target.value) } })} />
          </label>
          <label className={etiqueta}>
            ¿Cuánto pagas por todas? (USD)
            <Monto promo aria-label={`¿Cuánto pagas por todas? Producto ${producto}`} className={`${control} precio`} monto={promo.precioTotal}
              cambiar={precioTotal => onCambio({ ...valor, promo: { ...promo, precioTotal } })} />
          </label>
        </div>
      )}

      <label className={`${etiqueta} col-span-2`}>
        ¿Tienes descuento de afiliado?
        <select className={control} aria-label={`¿Tienes descuento de afiliado? Producto ${producto}`}
          value={valor.descuento ?? 0} onChange={e => onCambio({ ...valor, descuento: descuentos.find(d => d === Number(e.target.value)) })}>
          {descuentos.map(d => <option key={d} value={d}>{d ? `${d} %` : 'Sin descuento'}</option>)}
        </select>
        <span className="block font-normal text-gris">Úsalo solo si el cartel aún no incluye la rebaja.</span>
      </label>
      <fieldset className="col-span-2 space-y-1">
        <legend className="text-sm font-semibold text-tinta">¿El precio del cartel ya es el final?</legend>
        <div className="grid grid-cols-2 gap-1 rounded-xl bg-niebla p-1">
          {([['final', 'Sí, ya es el final'], ['sumar', 'Falta sumar 15 %']] as const).map(([clave, texto]) => {
            const activo = (clave === 'final') === esFinal
            return (
              <label key={clave} htmlFor={`${id}-iva-${clave}`}
                className={`flex min-h-11 cursor-pointer items-center justify-center rounded-lg has-[:focus-visible]:outline-2 px-2 text-center text-sm font-semibold ${activo ? 'bg-tinta text-white' : 'text-tinta'}`}>
                <input id={`${id}-iva-${clave}`} type="radio" name={`${id}-iva`} className="sr-only" checked={activo}
                  onChange={() => onCambio({ ...valor, iva: clave === 'final' ? { tasa: 15, incluido: true } : { tasa: 15, incluido: false } })} />
                {texto}
              </label>
            )
          })}
        </div>
      </fieldset>
  </>)
  const activos = [promo.tipo !== 'ninguna' ? PROMO_TEXTO[promo.tipo] : '', valor.descuento ? `Descuento ${valor.descuento} %` : '', !esFinal ? 'Falta IVA' : ''].filter(Boolean)
  return compacto ? (
    <div className="space-y-2">
      {selectorUnidad}
      <details open={abrirAjustes || activos.length > 0} className="rounded-xl border border-borde px-3">
        <summary className="cursor-pointer py-3 text-sm font-semibold text-tinta">Promoción, descuento e IVA{activos.length > 0 && <span className="block font-normal">{activos.join(' · ')}</span>}</summary>
        <div className="grid grid-cols-2 gap-3 pb-3">{ajustesExtra}</div>
      </details>
    </div>
  ) : <div className="grid grid-cols-2 gap-3">{selectorUnidad}{ajustesExtra}</div>
}
