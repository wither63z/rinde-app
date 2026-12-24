import { Decimal } from './Decimal'
import { leerCantidadSegunUnidad, leerMonto, separadorMedida } from '../lib/decimal'
import type { UseFormRegister } from 'react-hook-form'
import type { Ajuste as Ajustes } from './afiliacion'
import type { ManualCompareInput } from '../schemas/rinde.schemas'
import { ControlesDuelo } from './ControlesDuelo'
import { numero } from '../lib/formato'
import { ETIQUETA_UNIDAD_LOCAL } from '../lib/unidadesEcuador'

export const inputManual = 'control-rinde focus:border-tinta focus:outline-none focus:ring-3 focus:ring-tinta/15 aria-[invalid=true]:border-oferta'
const etiqueta = 'block min-w-0 text-sm font-semibold'

interface Props {
  clave: 'productA' | 'productB'
  cantidad?: number
  abrirAjustes?: boolean
  onCantidad: (cantidad: number) => void
  onSumar: (clave: 'productA' | 'productB', centavos: number) => void
  register: UseFormRegister<ManualCompareInput>
  errores: { product_name?: string; price?: string; quantity?: string; unit?: string }
  ajustes: Ajustes
  onAjustes: (a: Ajustes) => void
  /** Costo por unidad ya formateado, o null si faltan datos. */
  costo: { valor: string; unidad: string } | null
}

/** Un producto de Manual: nombre, precio, cantidad y controles de unidad local, IVA y promo. */
export function CampoProductoManual({ clave, register, cantidad, abrirAjustes, onCantidad, onSumar, errores, ajustes, onAjustes, costo }: Props) {
  const letra = clave === 'productA' ? 'A' : 'B'
  return (
    <fieldset className="panel-rinde min-w-0 space-y-3">
      <legend className="sr-only">Producto {letra}</legend>
      <div aria-hidden="true" className="flex items-center justify-between gap-2">
        <span className="titular rounded-md bg-percha text-tinta px-2 py-1 text-sm">Producto {letra}</span>
        {costo
          ? <p className="precio text-base text-tinta">{costo.valor} <span className="text-sm text-gris">por {costo.unidad}</span></p>
          : <p className="text-sm text-gris">Escribe el precio y la cantidad.</p>}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <label className={etiqueta}>
          Precio (USD)
          <span className="relative block">
            <span aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 mt-0.5 -translate-y-1/2 text-gris">$</span>
            <Decimal aria-label="Precio del cartel (USD)" className={`${inputManual} pl-7`}
              aria-invalid={Boolean(errores.price)} {...register(`${clave}.price`, { setValueAs: leerMonto })} />
          </span>
          {errores.price && <span className="text-aviso">{errores.price}</span>}
        </label>
        <label className={etiqueta}>
          Cantidad
          <Decimal className={inputManual}
            aria-describedby={`medida-${letra}`} aria-invalid={Boolean(errores.quantity)}
            {...register(`${clave}.quantity`, { setValueAs: v => leerCantidadSegunUnidad(v, ajustes.unidad) })} />
          {errores.quantity && <span className="text-aviso">{errores.quantity}</span>}
        </label>
      </div>
      <p id={`medida-${letra}`} className="sr-only">{separadorMedida}</p>
      {typeof cantidad === 'number' && Number.isFinite(cantidad) && cantidad > 0 && !Number.isInteger(cantidad) && (
        <p className="text-sm text-tinta">Cantidad leída: {numero(cantidad, 12)} {ETIQUETA_UNIDAD_LOCAL[ajustes.unidad]}. Escribe los miles sin punto ni coma.</p>
      )}
      <label className={etiqueta}>
        Nombre (opcional)
        <input className={inputManual} type="text" maxLength={120} placeholder="Ej.: Detergente 1 kg"
          aria-invalid={Boolean(errores.product_name)} {...register(`${clave}.product_name`)} />
        {errores.product_name && <span className="text-aviso">{errores.product_name}</span>}
      </label>
      <div className="grid grid-cols-3 gap-2">
        {[10, 50, 100].map(centavos => {
          const texto = '+$' + (centavos / 100).toFixed(2).replace('.', ',')
          return (
            <button key={centavos} type="button" aria-label={`${texto} al precio del producto ${letra}`}
              className="min-h-11 rounded-xl border border-borde-control text-sm font-semibold tabular-nums active:bg-niebla"
              onClick={() => onSumar(clave, centavos)}>{texto}</button>
          )
        })}
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {([[250, 'g'], [500, 'g'], [1, 'kg'], [500, 'ml'], [1, 'l'], [1, 'lb']] as const).map(([cantidad, unidad]) => {
          const texto = `${cantidad} ${unidad === 'l' ? 'L' : unidad}`
          return (
            <button key={texto} type="button" aria-label={`${texto} para el producto ${letra}`}
              className="min-h-11 shrink-0 rounded-xl bg-niebla px-3 text-sm font-semibold text-tinta"
              onClick={() => { onCantidad(cantidad); onAjustes({ ...ajustes, unidad }) }}>{texto}</button>
          )
        })}
      </div>
      <ControlesDuelo id={`manual-${letra}`} valor={ajustes} onCambio={onAjustes} compacto abrirAjustes={abrirAjustes} />
      {errores.unit && <p className="text-sm text-aviso">{errores.unit}</p>}
    </fieldset>
  )
}
