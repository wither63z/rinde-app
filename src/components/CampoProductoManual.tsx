import type { UseFormRegister } from 'react-hook-form'
import type { AjustesProducto as Ajustes } from '../lib/ajustesProducto'
import type { ManualCompareInput } from '../schemas/rinde.schemas'
import { ControlesDuelo } from './ControlesDuelo'

export const inputManual = 'control-rinde focus:border-tinta focus:outline-none focus:ring-3 focus:ring-tinta/15 aria-[invalid=true]:border-oferta'
const etiqueta = 'block min-w-0 text-sm font-semibold'

interface Props {
  clave: 'productA' | 'productB'
  register: UseFormRegister<ManualCompareInput>
  errores: { product_name?: string; price?: string; quantity?: string; unit?: string }
  ajustes: Ajustes
  onAjustes: (a: Ajustes) => void
  /** Costo por unidad ya formateado, o null si faltan datos. */
  costo: { valor: string; unidad: string } | null
}

/** Un producto de Manual: nombre, precio, cantidad y controles de unidad local, IVA y promo. */
export function CampoProductoManual({ clave, register, errores, ajustes, onAjustes, costo }: Props) {
  const letra = clave === 'productA' ? 'A' : 'B'
  return (
    <fieldset className="panel-rinde min-w-0 space-y-3 shadow-sm">
      <legend className="sr-only">Producto {letra}</legend>
      <div aria-hidden="true" className="flex items-center justify-between gap-2">
        <span className="titular rounded-md bg-percha px-2 py-1 text-sm">Producto {letra}</span>
        {costo
          ? <p className="precio text-base text-tinta">{costo.valor} <span className="text-sm text-gris">por {costo.unidad}</span></p>
          : <p className="text-sm text-gris">Completa precio y cantidad. El nombre es opcional.</p>}
      </div>
      <label className={etiqueta}>
        Nombre
        <input className={inputManual} type="text" maxLength={120} placeholder="Ej.: Detergente 1 kg"
          aria-invalid={Boolean(errores.product_name)} {...register(`${clave}.product_name`)} />
        {errores.product_name && <span className="text-aviso">{errores.product_name}</span>}
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className={etiqueta}>
          Precio del cartel (USD)
          <span className="relative block">
            <span aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 mt-0.5 -translate-y-1/2 text-gris">$</span>
            <input className={`${inputManual} pl-7`} type="number" step="any" inputMode="decimal" min="0"
              aria-invalid={Boolean(errores.price)} {...register(`${clave}.price`, { valueAsNumber: true })} />
          </span>
          {errores.price && <span className="text-aviso">{errores.price}</span>}
        </label>
        <label className={etiqueta}>
          Cantidad
          <input className={inputManual} type="number" step="any" inputMode="decimal" min="0"
            aria-invalid={Boolean(errores.quantity)} {...register(`${clave}.quantity`, { valueAsNumber: true })} />
          {errores.quantity && <span className="text-aviso">{errores.quantity}</span>}
        </label>
      </div>
      <ControlesDuelo id={`manual-${letra}`} valor={ajustes} onCambio={onAjustes} />
      {errores.unit && <p className="text-sm text-aviso">{errores.unit}</p>}
    </fieldset>
  )
}
