import Check from 'lucide-react/icons/check'
import { dinero } from '../../../src/lib/formato'
import { MarcoTelefono } from './MarcoTelefono'

const TOPE = 25
const ITEMS = [
  { nombre: 'Arroz 5 lb', precio: 3.2, comprado: true },
  { nombre: 'Aceite 1 L', precio: 2.99, comprado: true },
  { nombre: 'Detergente 1 kg', precio: 4.5, comprado: false },
  { nombre: 'Huevos, cubeta', precio: 3.9, comprado: false },
]
const suma = (l: typeof ITEMS) => l.reduce((s, i) => s + i.precio, 0)
const TOTAL = suma(ITEMS)

export function VistaLista() {
  return (
    <MarcoTelefono titulo="Lista y presupuesto" descripcion="Ejemplo: una lista de compras con dos productos comprados, el gasto frente al tope y el texto listo para enviar por WhatsApp.">
      <div className="rounded-2xl bg-white p-4">
        <p className="flex items-baseline justify-between"><span className="precio text-4xl">{dinero(TOTAL)}</span><span className="text-sm text-gris">tope {dinero(TOPE)}</span></p>
        <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-niebla"><div className="h-full rounded-full bg-rinde" style={{ width: `${(TOTAL / TOPE) * 100}%` }} /></div>
        <p className="mt-2 text-sm font-semibold text-rinde">Te quedan {dinero(TOPE - TOTAL)}</p>
        <div className="mt-3 divide-y divide-borde border-t border-borde">
          {ITEMS.map((i) => (
            <p key={i.nombre} className="flex items-center gap-3 py-2">
              <span className={`grid size-7 place-items-center rounded-lg border-2 ${i.comprado ? 'border-rinde bg-rinde text-white' : 'border-[#76828f]'}`}>{i.comprado && <Check size={16} strokeWidth={3} />}</span>
              <span className={`flex-1 font-semibold ${i.comprado ? 'text-gris line-through' : ''}`}>{i.nombre}</span>
              <span className="precio text-lg">{dinero(i.precio)}</span>
            </p>
          ))}
        </div>
      </div>
      <div className="ml-8 rounded-2xl rounded-br-sm bg-[#d9f2e0] p-3 text-sm">
        <p className="font-bold">Lista Rinde</p>
        <p>Total: {dinero(TOTAL)}</p>
        <p>Falta comprar: {dinero(suma(ITEMS.filter((i) => !i.comprado)))}</p>
      </div>
    </MarcoTelefono>
  )
}
