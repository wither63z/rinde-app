import { createContext, useContext, useState, type ComponentProps, type ReactNode } from 'react'
import { leerMonto } from '../lib/decimal'

const Teclado = createContext(false)

export function TecladoDecimal({ children }: { children: ReactNode }) {
  const [completo, cambiar] = useState(false)
  return (
    <Teclado.Provider value={completo}>
      <button type="button" aria-pressed={completo} onClick={() => cambiar(!completo)}
        className="min-h-11 text-sm font-semibold text-gris underline underline-offset-4">
        {completo ? 'Volver al teclado decimal' : '¿Falta la coma o el punto? Usar teclado completo'}
      </button>
      {children}
    </Teclado.Provider>
  )
}

// React 19 pasa también la referencia de react-hook-form.
export function Decimal(props: ComponentProps<'input'>) {
  return <input {...props} type="text" inputMode={useContext(Teclado) ? 'text' : 'decimal'} />
}

type Props = ComponentProps<'input'> & {
  monto: number
  cambiar: (n: number) => void
  vacioEsCero?: boolean
  promo?: boolean
}

// Mantener el texto durante la edición incluso cuando se actualiza el presupuesto en vivo.
export function Monto({ monto, cambiar, vacioEsCero, promo, ...props }: Props) {
  const [texto, editar] = useState<string | null>(null)
  const valor = texto ?? (Number.isFinite(monto) && !(vacioEsCero && monto === 0) ? String(monto) : '')
  const invalido = valor !== '' && !Number.isFinite(leerMonto(valor))
  return (
    <Decimal {...props} value={valor} aria-invalid={invalido}
      title="Usa coma o punto y hasta dos decimales, sin miles"
      onChange={e => {
        const t = e.target.value
        editar(t)
        const n = t === '' && vacioEsCero ? 0 : leerMonto(t)
        if (promo || Number.isFinite(n)) cambiar(n)
      }}
      onBlur={() => { if (!invalido) editar(null) }} />
  )
}
