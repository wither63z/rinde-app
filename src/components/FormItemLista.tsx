import { Decimal } from './Decimal'
import { leerMonto } from '../lib/decimal'
import Plus from 'lucide-react/icons/plus'
import { useState, type FormEvent } from 'react'
import { ETIQUETA_LOCAL, ETIQUETA_MARCA } from '../lib/listaCompra'
import { CIUDADES_SUGERIDAS, MARCAS_PAGO, TIPOS_LOCAL, type NuevoItem, type TipoLocal } from '../schemas/listaCompra.schemas'

const control = 'block h-11 w-full min-w-0 rounded-xl border border-borde-control bg-white px-2.5 text-base text-tinta focus:border-tinta focus:outline-none focus:ring-3 focus:ring-tinta/15'
const etiqueta = 'block min-w-0 space-y-1 text-xs font-semibold text-gris'

/** Agregar un ítem a mano con etiquetas opcionales; ciudad y local arrancan con los habituales de Cuenta. */
export function FormItemLista({ onAgregar, habitual }: { onAgregar: (item: NuevoItem) => string | null; habitual?: { ciudad: string; local: TipoLocal | null } }) {
  const [nombre, setNombre] = useState('')
  const [precio, setPrecio] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [ciudad, setCiudad] = useState(habitual?.ciudad ?? '')
  const [local, setLocal] = useState<string>(habitual?.local ?? '')
  const [marca, setMarca] = useState('')
  const valor = leerMonto(precio)
  const valido = nombre.trim().length > 0 && precio !== '' && Number.isFinite(valor) && valor >= 0

  function enviar(e: FormEvent) {
    e.preventDefault()
    if (!valido) return
    const tipo = TIPOS_LOCAL.find((t) => t === local)
    const pago = MARCAS_PAGO.find((m) => m === marca)
    const rechazo = onAgregar({
      nombre: nombre.trim(), precio: valor, ahorro: 0,
      ...(ciudad.trim() ? { ciudad: ciudad.trim() } : {}),
      ...(tipo ? { local: tipo } : {}),
      ...(pago ? { marca: pago } : {}),
    })
    setError(rechazo)
    if (rechazo) return
    setNombre('')
    setPrecio('')
  }

  return (
    <form onSubmit={enviar} className="grid grid-cols-2 gap-2">
      <label className={`${etiqueta} col-span-2`}>
        Producto
        <input className={control} value={nombre} maxLength={120} onChange={(e) => { setNombre(e.target.value); setError(null) }} placeholder="Ej.: Arroz 1 kg" />
      </label>
      <label className={etiqueta}>
        Precio (USD)
        <Decimal className={control} value={precio} aria-invalid={!!precio && !Number.isFinite(valor)} onChange={(e) => setPrecio(e.target.value)} placeholder="0,00" />
      </label>
      <label className={etiqueta}>
        Ciudad
        <input className={control} value={ciudad} maxLength={60} list="ciudades-lista" onChange={(e) => setCiudad(e.target.value)} />
        <datalist id="ciudades-lista">{CIUDADES_SUGERIDAS.map((c) => <option key={c} value={c} />)}</datalist>
      </label>
      <label className={`${etiqueta} col-span-2 min-[360px]:col-span-1`}>
        Local
        <select className={control} value={local} onChange={(e) => setLocal(e.target.value)}>
          <option value="">Sin indicar</option>
          {TIPOS_LOCAL.map((t) => <option key={t} value={t}>{ETIQUETA_LOCAL[t]}</option>)}
        </select>
      </label>
      <label className={`${etiqueta} col-span-2 min-[360px]:col-span-1`}>
        Pago
        <select className={control} value={marca} onChange={(e) => setMarca(e.target.value)}>
          <option value="">Sin indicar</option>
          {MARCAS_PAGO.map((m) => <option key={m} value={m}>{ETIQUETA_MARCA[m]}</option>)}
        </select>
      </label>
      <button type="submit" disabled={!valido} className="col-span-2 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-niebla font-semibold text-tinta disabled:opacity-50">
        <Plus aria-hidden="true" size={18} /> Agregar a la lista
      </button>
      {error && <p role="alert" className="col-span-2 text-sm font-medium text-oferta">{error}</p>}
    </form>
  )
}
