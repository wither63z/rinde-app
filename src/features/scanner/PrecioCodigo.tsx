import { AvisoPrecioRecordado } from '../../components/CampoProductoManual'
import { evaluarPrecioHoy } from '../../services/historialPreciosLocal'
import { Decimal } from '../../components/Decimal'
import { leerCantidadSegunUnidad, leerMonto, separadorMedida } from '../../lib/decimal'
import LoaderCircle from 'lucide-react/icons/loader-circle'
import { useEffect, useState } from 'react'
import { cambioFrenteAnterior, type PrecioAnterior } from '../../lib/buscarPorCodigo'
import { costoUnitario, dinero } from '../../lib/formato'
import { UNIT_LABEL } from '../../lib/veredicto'
import { UNITS, type Unit } from '../../schemas/rinde.schemas'
import { guardarCodigo } from '../../services/codigosLocales'
import { useFichaOff } from './useFichaOff'
import { vibrar } from '../../services/vibracion'


/** Último precio guardado del código y comparación con el precio de percha de hoy. */
export function PrecioCodigo({ codigo, anterior }: { codigo: string; anterior: PrecioAnterior | null }) {
  const [nombre, setNombre] = useState(anterior?.nombre ?? '')
  const [precio, setPrecio] = useState('')
  const [cantidad, setCantidad] = useState(anterior ? String(anterior.cantidad) : '')
  const [unidad, setUnidad] = useState<Unit>(anterior?.unidad ?? 'g')
  const [listo, setListo] = useState<number | null | 'nuevo'>(null)
  const ficha = useFichaOff(codigo, anterior !== null)
  // Código nuevo: prellena con Open Food Facts solo lo que la persona aún no escribió.
  useEffect(() => {
    if (ficha.fase !== 'lista') return
    setNombre((n) => n || ficha.ficha.nombre)
    setCantidad((c) => c || String(ficha.ficha.cantidad))
    setUnidad(ficha.ficha.unidad)
  }, [ficha])

  function comparar(e: React.FormEvent) {
    e.preventDefault()
    const p = leerMonto(precio), q = leerCantidadSegunUnidad(cantidad, unidad)
    const guardado = guardarCodigo({ codigo, nombre, ultimoPrecio: p, cantidad: q, unidad })
    if (!guardado) return
    vibrar('exito')
    setListo(anterior && anterior.unidad === unidad ? cambioFrenteAnterior(anterior, p, q) : 'nuevo')
  }

  return (
    <div className="space-y-3">
      {anterior ? (
        <div className="rounded-xl bg-niebla p-3">
          <p className="text-sm text-gris">Último precio guardado · {anterior.fechaTexto}</p>
          <p className="font-semibold">{anterior.nombre}</p>
          <p><span className="precio text-2xl">{dinero(anterior.precio)}</span> · {anterior.cantidad} {UNIT_LABEL[anterior.unidad]} · {costoUnitario(anterior.costoUnitario)} por {UNIT_LABEL[anterior.unidad]}</p>
        </div>
      ) : <p className="rounded-xl bg-niebla p-3 text-sm">Primera vez que guardas este código. Anota el precio de hoy para compararlo la próxima vez.</p>}
      <p role="status" className="text-sm text-gris">
        {ficha.fase === 'buscando' && <span className="inline-flex items-center gap-1"><LoaderCircle aria-hidden="true" size={14} className="motion-safe:animate-spin" /> Buscando producto…</span>}
        {ficha.fase === 'lista' && <span className="font-semibold text-tinta">Datos de Open Food Facts · falta el precio de percha</span>}
      </p>
      <form className="grid grid-cols-2 gap-2" onSubmit={comparar}>
        {!anterior && <label className="col-span-2 block text-sm font-medium">Producto<input className="control-rinde" required maxLength={120} value={nombre} onChange={(e) => setNombre(e.target.value)} /></label>}
        <label className="block text-sm font-medium">Precio en percha hoy (USD)<Decimal className="control-rinde" required value={precio} onChange={(e) => { setListo(null); setPrecio(e.target.value) }} /></label>
        <label className="block text-sm font-medium">Cantidad<Decimal className="control-rinde" aria-describedby="medida-codigo" required value={cantidad} onChange={(e) => { setListo(null); setCantidad(e.target.value) }} /></label>
        <label className="col-span-2 block text-sm font-medium">Unidad
          <select className="control-rinde" value={unidad} onChange={(e) => setUnidad(UNITS.find((u) => u === e.target.value) ?? 'g')}>
            {UNITS.map((u) => <option key={u} value={u}>{UNIT_LABEL[u]}</option>)}
          </select>
        </label>
        <p id="medida-codigo" className="col-span-2 text-xs text-gris">{separadorMedida}</p>
        <div className="col-span-2">
          <AvisoPrecioRecordado estado={listo === null ? evaluarPrecioHoy({
            nombre, unidad, precio: leerMonto(precio), cantidad: leerCantidadSegunUnidad(cantidad, unidad),
          })?.clasificacion : undefined} />
        </div>
        <button disabled={!(leerMonto(precio) > 0 && leerCantidadSegunUnidad(cantidad, unidad) > 0)} type="submit" className="col-span-2 min-h-11 rounded-xl bg-percha px-4 font-semibold text-tinta">{anterior ? 'Comparar y guardar' : 'Guardar precio'}</button>
      </form>
      <p aria-live="polite" className="font-semibold">
        {listo === 'nuevo' && 'Guardado. La próxima vez verás si subió o bajó.'}
        {typeof listo === 'number' && (Math.abs(listo) < 0.5 ? 'Mismo costo por unidad que la última vez.'
          : <span className={listo > 0 ? 'text-oferta' : 'text-rinde'}>{listo > 0 ? `Subió ${Math.round(listo)} %` : `Bajó ${Math.round(-listo)} %`} por {anterior ? UNIT_LABEL[anterior.unidad] : 'unidad'} frente a la última vez.</span>)}
      </p>
    </div>
  )
}
