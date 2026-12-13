import BellRing from 'lucide-react/icons/bell-ring'
import History from 'lucide-react/icons/history'
import ScanLine from 'lucide-react/icons/scan-line'
import { SmartSavingsIllustration } from './illustrations'

const VENTAJAS = [
  { Icono: History, texto: 'Tu historial de comparaciones en todos tus dispositivos' },
  { Icono: BellRing, texto: 'Avisa de ofertas engañosas y productos que traen menos que antes' },
  { Icono: ScanLine, texto: 'Lectura de etiquetas con IA (30 por hora)' },
]

/** Qué gana el usuario al entrar (pantalla de ingreso y Cuenta). */
export function Presentacion() {
  return (
    <section className="panel-rinde flex flex-col gap-4 sm:flex-row sm:items-center">
      <SmartSavingsIllustration size={120} className="shrink-0 self-center" />
      <div className="space-y-3">
        <h2 className="titular text-2xl">Tu cuenta Rinde</h2>
        <ul className="space-y-2">
          {VENTAJAS.map(({ Icono, texto }) => (
            <li key={texto} className="flex items-start gap-2.5 text-gris">
              <Icono aria-hidden="true" size={18} className="mt-0.5 shrink-0 text-rinde" /> {texto}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
