import { aerosol, estimar, gramos, requiereRendimiento, type Datos, type Rendimiento } from './rendimiento'
import { costoUnitario, dinero, numero } from '../lib/formato'
import { useSesion } from '../contextos/sesion'
import { clavesFechas } from './fechasRendimiento'
import { FechasEnvases } from './FechasEnvases'
import type { Par } from './afiliacion'
import { Decimal } from './Decimal'
import { opcionesCantidad } from '../lib/cantidadEtiqueta'
import { ConfirmarCantidad } from './ConfirmarCantidad'

interface Props {
  a: Datos
  b: Datos
  ajustes: Par
  valor: Rendimiento
  cambiar: (r: Rendimiento) => void
}

const titulos = { peso: 'Peso neto declarado', dias: 'Comparación basada en duración registrada', usos: 'Estimado según tus datos' }

export function CompararRendimiento({ a, b, ajustes, valor, cambiar }: Props) {
  const distinto = requiereRendimiento(a, b, ajustes)
  const base = valor.base
  const { usuario, cargando } = useSesion()
  const claves = clavesFechas(cargando ? null : usuario ? 'cuenta:' + usuario.id : 'invitado', a, b, ajustes)

  function resultado(r: Rendimiento) {
    if (r.base === 'contenido') return null
    const ev = estimar(a, b, ajustes, r)
    if (!ev) return <p className="text-aviso">Revisa ambos precios, promociones y cantidades. Usa valores mayores que cero.</p>
    const unidad = r.base === 'peso' ? 'g' : r.base === 'dias' ? 'día' : 'uso'
    const cerca = ev.ganador !== 'empate' && costoUnitario(ev.A) === costoUnitario(ev.B)
    const mostrar = (n: number) => {
      if (cerca) return dinero(n, 6)
      return r.base === 'dias' && Number(n.toFixed(2)) === n ? dinero(n) : costoUnitario(n)
    }
    return (
      <section aria-label="Resultado" aria-live="polite" className="space-y-1">
        <p className="text-sm font-semibold">{titulos[r.base]}</p>
        <p className="titular text-2xl">{ev.ganador === 'empate' ? 'Empate' : 'Conviene ' + ev.ganador}</p>
        {(['A', 'B'] as const).map(lado => (
          <p key={lado}>{lado} · {mostrar(ev[lado])} por {unidad}
            {r.base === 'peso' && <span> · {dinero(ev[lado] * 1000)} por kg</span>}
          </p>
        ))}
        {cerca && <p className="text-sm">La comparación usa los costos sin redondear.</p>}
      </section>
    )
  }

  return (
    <section aria-label="Base de comparación" className="panel-rinde space-y-3">
      {distinto && <p className="font-semibold">No comparable directo</p>}
      {(aerosol(a) || aerosol(b)) && <p className="text-sm text-aviso">En aerosoles, el volumen declarado puede incluir propelente; no indica cuánto dura.</p>}
      <label className="block font-semibold">
        Comparar por
        <select aria-label="Comparar por" className="control-rinde mt-1" value={base}
          onChange={e => {
            const t = e.target.value
            cambiar({ base: t === 'usos' || t === 'peso' || t === 'dias' ? t : 'contenido', A: '', B: '' })
          }}>
          <option disabled={distinto} value="contenido">{distinto ? 'Elige una base común' : 'Contenido del envase'}</option>
          <option value="peso">Peso neto declarado en gramos</option>
          <option value="dias">Costo por día registrado</option>
          <option value="usos">Costo estimado por uso</option>
        </select>
      </label>
      {base === 'contenido' && (
        <p className="text-sm text-gris">{distinto
          ? 'No hay equivalencia directa. Usa el peso neto de la etiqueta, las fechas o los usos de cada envase.'
          : 'El precio por cantidad no indica cuánto dura. Para formatos distintos, elige usos o días.'}</p>
      )}
      {base === 'dias' && <FechasEnvases key={claves.id} claves={claves} resultado={resultado} />}
      {(base === 'peso' || base === 'usos') && (
        <>
          <p className="text-sm text-gris">{base === 'peso'
            ? 'Usa solo el peso neto declarado. No indica cuánto dura ni la cantidad de producto activo. Usa coma o punto decimal, sin separador de miles. No convertimos mililitros a gramos.'
            : 'El costo por uso es aproximado. Indica cuántos usos rinde cada envase según tu experiencia o la etiqueta.'}</p>
          <div className="grid grid-cols-2 gap-3">
            {(['A', 'B'] as const).map(lado => {
              const peso = base === 'peso' && gramos(lado === 'A' ? a : b, ajustes[lado])
              const opciones = base === 'peso' ? opcionesCantidad(valor[lado], 'g') : null
              return peso ? <p key={lado}>Peso neto {lado} · {numero(peso, 5)} g</p> : (
                <div key={lado} className="min-w-0 space-y-2">
                  <label className="block text-sm font-semibold">
                    {base === 'peso' ? 'Peso neto declarado (g)' : 'Usos por envase'} {lado}
                    <Decimal className="control-rinde" value={valor[lado]} aria-invalid={Boolean(opciones)}
                      aria-describedby={opciones ? `confirmar-peso-${lado}` : undefined}
                      onChange={e => cambiar({ ...valor, [lado]: e.target.value })} />
                  </label>
                  {opciones && <ConfirmarCantidad opciones={opciones} unidad="g" id={`confirmar-peso-${lado}`} elegir={n => cambiar({ ...valor, [lado]: n })} />}
                </div>
              )
            })}
          </div>
          {resultado(valor)}
        </>
      )}
    </section>
  )
}
