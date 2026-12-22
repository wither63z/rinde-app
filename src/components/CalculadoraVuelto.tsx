import { Decimal } from './Decimal'
import { leerMonto } from '../lib/decimal'
import { useState } from 'react'
import { dinero } from '../lib/formato'

/** Entrada: total y efectivo · Proceso: resta en centavos · Salida: vuelto o faltante. */
export function CalculadoraVuelto({ gasto }: { gasto: number }) {
  const [monto, cambiar] = useState('')
  const efectivo = Math.round(leerMonto(monto) * 100)
  const valido = Number.isSafeInteger(efectivo)
  const saldo = efectivo - Math.round(gasto * 100)
  return (
    <details className="border-y border-borde">
      <summary className="min-h-11 cursor-pointer py-3 font-semibold">¿Pagas en efectivo? Calcular vuelto</summary>
      <div className="grid grid-cols-3 gap-2">
        {[5, 10, 20].map(n => (
          <button key={n} type="button" className="precio min-h-11 rounded-xl bg-niebla text-lg"
            onClick={() => cambiar(String(n))}>${n}</button>
        ))}
      </div>
      <label className="mt-3 block text-sm font-semibold">
        Efectivo para pagar {dinero(gasto)} (USD)
        <Decimal className="control-rinde" value={monto} onChange={e => cambiar(e.target.value)} />
      </label>
      <p role="status" className="py-2 font-semibold">
        {monto && (!valido ? 'Escribe un monto con hasta dos decimales.' : saldo < 0
          ? <span className="text-aviso">Te faltan {dinero(-saldo / 100)}.</span>
          : <>Tu vuelto es <span className="precio">{dinero(saldo / 100)}</span>.</>)}
      </p>
    </details>
  )
}
