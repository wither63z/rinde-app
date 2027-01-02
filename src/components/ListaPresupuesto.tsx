import { Monto } from './Decimal'
import { CalculadoraVuelto } from './CalculadoraVuelto'
import ImageUp from 'lucide-react/icons/image-up'
import { AVISO_COMPARTIR, compartirTarjeta } from '../services/compartirImagen'
import { COLORES } from '../lib/tarjetaCompartir'
import ClipboardCopy from 'lucide-react/icons/clipboard-copy'
import ClipboardPaste from 'lucide-react/icons/clipboard-paste'
import ShoppingBasket from 'lucide-react/icons/shopping-basket'
import ListChecks from 'lucide-react/icons/list-checks'
import { useState } from 'react'
import { dinero } from '../lib/formato'
import { estadoPresupuesto, type NivelPresupuesto } from '../lib/listaCompra'
import type { ListaCompra, NuevoItem, TipoLocal } from '../schemas/listaCompra.schemas'
import { BarraDeshacer } from './BarraDeshacer'
import { FormItemLista } from './FormItemLista'
import { ItemListaFila } from './ItemListaFila'

const COLOR: Record<NivelPresupuesto, { barra: string; texto: string }> = {
  sin_tope: { barra: 'bg-rinde', texto: 'text-gris' },
  normal: { barra: 'bg-rinde', texto: 'text-rinde' },
  cerca: { barra: 'bg-aviso', texto: 'text-aviso' },
  excedido: { barra: 'bg-oferta', texto: 'text-oferta' },
}
const boton = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-white px-3 text-sm font-semibold text-tinta shadow-[0_0_0_1px_var(--color-borde)]'

interface Props {
  lista: ListaCompra
  onPresupuesto: (usd: number) => void
  onAgregar: (item: NuevoItem) => string | null
  onQuitar: (id: string) => void
  /** Corrige el previsto (pendiente) o lo pagado en caja (comprado). */
  onPrecio: (id: string, usd: number) => void
  onComprado: (id: string, comprado: boolean) => void
  onLimpiarComprados: () => void
  /** Aviso de la última acción que se puede deshacer (5 s). */
  deshacer: { mensaje: string | null; onDeshacer: () => void; onCerrar: () => void }
  /** Ciudad y local habituales (Cuenta) para prellenar el formulario. */
  habitual?: { ciudad: string; local: TipoLocal | null }
  /** Devuelve true si se copió. */
  onCopiar: () => Promise<boolean>
  /** Devuelve un mensaje de error o null si se importó. */
  onImportar: (texto: string) => string | null
}

/** Lista y presupuesto: barra hacia el tope, ítems y texto para WhatsApp. */
export function ListaPresupuesto({ lista, onPresupuesto, onAgregar, onQuitar, onPrecio, onComprado, onLimpiarComprados, deshacer, habitual, onCopiar, onImportar }: Props) {
  const [importando, setImportando] = useState(false)
  const [texto, setTexto] = useState('')
  const [mensaje, setMensaje] = useState<{ ok: boolean; texto: string } | null>(null)
  const e = estadoPresupuesto(lista)
  const color = COLOR[e.nivel]

  async function copiar() {
    setMensaje((await onCopiar()) ? { ok: true, texto: 'Lista copiada. Pégala en WhatsApp.' } : { ok: false, texto: 'No se copió la lista. Intenta otra vez.' })
  }
  async function compartir() {
    const resultado = await compartirTarjeta({
      etiqueta: 'Lista de compras',
      titular: `Gasto previsto: ${dinero(e.gasto)}`,
      detalle: `${lista.presupuesto ? `Límite ${dinero(lista.presupuesto)}` : 'Sin límite'} · Ahorro ${dinero(e.ahorro)}`,
      acento: COLORES.tinta,
    })
    setMensaje(resultado === 'cancelada' ? null : { ok: resultado !== 'fallo', texto: AVISO_COMPARTIR[resultado] })
  }
  function importar() {
    const error = onImportar(texto)
    setMensaje(error ? { ok: false, texto: error } : { ok: true, texto: 'Lista importada.' })
    if (!error) { setImportando(false); setTexto('') }
  }

  return (
    <section aria-labelledby="lista-presupuesto" className="min-w-0 space-y-3 rounded-2xl bg-white p-4 shadow-[0_0_0_1px_var(--color-borde)] sm:col-span-2">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <h3 id="lista-presupuesto" className="flex items-center gap-2 titular text-lg">
          <ShoppingBasket aria-hidden="true" size={20} className="text-rinde" /> Lista y presupuesto
        </h3>
        <label className="flex min-w-0 flex-wrap items-center gap-2 text-xs font-semibold text-gris">
          Límite de gasto (USD)
          <Monto vacioEsCero className="h-11 w-24 rounded-xl border border-borde-control px-2 text-base text-tinta precio"
            monto={lista.presupuesto} cambiar={onPresupuesto} />
        </label>
      </div>

      <div aria-live="polite" aria-atomic="true">
        <p className={`text-sm font-semibold ${color.texto}`}>
          <span className="precio">{dinero(e.gasto)}</span>
          {e.nivel !== 'sin_tope' && <> de <span className="precio">{dinero(lista.presupuesto)}</span></>}
          {(e.nivel === 'normal' || e.nivel === 'cerca') && <> · te quedan <span className="precio">{dinero(e.restante)}</span></>}
          {e.nivel === 'cerca' && ' (cerca del tope)'}
          {e.nivel === 'excedido' && <> · te pasas por <span className="precio">{dinero(-e.restante)}</span></>}
        </p>
        {e.nivel !== 'sin_tope' && (
          <div role="progressbar" aria-label="Gasto frente al presupuesto" aria-valuemin={0} aria-valuemax={100}
            aria-valuenow={Math.round(Math.min(e.fraccion, 1) * 100)} className="mt-1 h-2.5 overflow-hidden rounded-full bg-niebla">
            <div className={`h-full rounded-full ${color.barra}`} style={{ width: `${Math.min(e.fraccion, 1) * 100}%` }} />
          </div>
        )}
        {e.comprados > 0 && (
          <p className="mt-1 text-sm font-semibold text-tinta">
            Comprado {dinero(e.gasto - e.pendiente)}.{' '}
            {e.pendiente > 0 ? <>Falta comprar <span className="precio">{dinero(e.pendiente)}</span></> : 'Todo comprado.'}
          </p>
        )}
        {e.diferenciaCaja < 0 && <p className="text-sm">En caja llevas {dinero(-e.diferenciaCaja)} menos de lo previsto.</p>}
        {e.diferenciaCaja > 0 && <p className="mt-1 text-sm font-semibold text-oferta">En caja llevas <span className="precio">{dinero(e.diferenciaCaja)}</span> más de lo previsto.</p>}
        {e.ahorro > 0 && <p className="mt-1 text-sm text-gris">Ahorras <span className="precio text-rinde">{dinero(e.ahorro)}</span> comparado con la otra opción.</p>}
      </div>

      {e.gasto > 0 && <CalculadoraVuelto gasto={e.gasto} />}
      {lista.items.length > 0 && (
        <ul className="divide-y divide-borde" aria-label="Productos de la lista">
          {lista.items.map((i) => <ItemListaFila key={i.id} item={i} onComprado={onComprado} onPrecio={onPrecio} onQuitar={onQuitar} />)}
        </ul>
      )}
      {e.comprados > 0 && (
        <button type="button" className={boton} onClick={onLimpiarComprados}>
          <ListChecks aria-hidden="true" size={18} /> Quitar lo comprado ({e.comprados})
        </button>
      )}
      <BarraDeshacer {...deshacer} />

      <FormItemLista onAgregar={onAgregar} habitual={habitual} />

      <div className="grid grid-cols-2 gap-2">
        <button type="button" className={boton} disabled={lista.items.length === 0} onClick={() => void copiar()}>
          <ClipboardCopy aria-hidden="true" size={18} /> Copiar para WhatsApp
        </button>
        <button type="button" className={boton} disabled={!lista.items.length} onClick={() => void compartir()}>
          <ImageUp aria-hidden="true" size={18} /> Compartir como imagen
        </button>
        <button type="button" className={boton} aria-expanded={importando} onClick={() => setImportando((v) => !v)}>
          <ClipboardPaste aria-hidden="true" size={18} /> Pegar una lista
        </button>
      </div>
      {importando && (
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-gris">
            Pega la lista
            <textarea rows={4} value={texto} onChange={(ev) => setTexto(ev.target.value)} placeholder={'- Arroz 1 kg: $1,20 (Cuenca, mercado)'}
              className="mt-1 block w-full rounded-xl border border-borde-control p-2.5 text-base text-tinta" />
          </label>
          <button type="button" className="boton-rinde min-h-11" disabled={!texto.trim()} onClick={importar}>Reemplazar mi lista</button>
        </div>
      )}
      {mensaje && <p role="status" className={`text-sm font-medium ${mensaje.ok ? 'text-rinde' : 'text-oferta'}`}>{mensaje.texto}</p>}
    </section>
  )
}
