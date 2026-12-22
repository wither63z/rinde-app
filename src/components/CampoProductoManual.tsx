import { Decimal } from './Decimal'
import { leerCantidadSegunUnidad, leerMonto, separadorMedida } from '../lib/decimal'
import type { UseFormRegister } from 'react-hook-form'
import type { Ajuste as Ajustes } from './afiliacion'
import type { ManualCompareInput } from '../schemas/rinde.schemas'
import { ControlesDuelo } from './ControlesDuelo'

export const inputManual = 'control-rinde focus:border-tinta focus:outline-none focus:ring-3 focus:ring-tinta/15 aria-[invalid=true]:border-oferta'
const etiqueta = 'block min-w-0 text-sm font-semibold'

interface Props {
  clave: 'productA' | 'productB'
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
export function CampoProductoManual({ clave, register, onCantidad, onSumar, errores, ajustes, onAjustes, costo }: Props) {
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
      <label className={etiqueta}>
        Nombre (opcional)
        <input className={inputManual} type="text" maxLength={120} placeholder="Ej.: Detergente 1 kg"
          aria-invalid={Boolean(errores.product_name)} {...register(`${clave}.product_name`)} />
        {errores.product_name && <span className="text-aviso">{errores.product_name}</span>}
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className={etiqueta}>
          Precio del cartel (USD)
          <span className="relative block">
            <span aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 mt-0.5 -translate-y-1/2 text-gris">$</span>
            <Decimal className={`${inputManual} pl-7`}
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
      <p id={`medida-${letra}`} className="text-xs text-gris">{separadorMedida}</p>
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
      <div className="grid grid-cols-3 gap-2">
        {([[250, 'g'], [500, 'g'], [1, 'kg'], [500, 'ml'], [1, 'l'], [1, 'lb']] as const).map(([cantidad, unidad]) => {
          const texto = `${cantidad} ${unidad === 'l' ? 'L' : unidad}`
          return (
            <button key={texto} type="button" aria-label={`${texto} para el producto ${letra}`}
              className="min-h-11 rounded-xl bg-niebla text-sm font-semibold text-tinta"
              onClick={() => { onCantidad(cantidad); onAjustes({ ...ajustes, unidad }) }}>{texto}</button>
          )
        })}
      </div>
      <ControlesDuelo id={`manual-${letra}`} valor={ajustes} onCambio={onAjustes} />
      {errores.unit && <p className="text-sm text-aviso">{errores.unit}</p>}
    </fieldset>
  )
}
