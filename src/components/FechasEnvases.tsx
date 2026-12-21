import { useState } from 'react'
import { diasCompletos, leerFechas, type clavesFechas, type Fechas } from './fechasRendimiento'
import type { Rendimiento } from './rendimiento'
import type { ReactNode } from 'react'

type Props = {
  claves: ReturnType<typeof clavesFechas>
  resultado: (datos: Rendimiento) => ReactNode
}

export function FechasEnvases({ claves, resultado }: Props) {
  const [fechas, cambiar] = useState(() => ({ A: leerFechas(claves.A), B: leerFechas(claves.B) }))
  const [fallo, avisar] = useState(false)
  const dias = { A: diasCompletos(fechas.A), B: diasCompletos(fechas.B) }

  function anotar(lado: 'A' | 'B', campo: keyof Fechas, valor: string) {
    const nuevo = { ...fechas[lado], [campo]: valor }
    cambiar({ ...fechas, [lado]: nuevo })
    const clave = claves[lado]
    if (!clave) return
    try {
      if (!nuevo.apertura && !nuevo.fin) localStorage.removeItem(clave)
      else localStorage.setItem(clave, JSON.stringify(nuevo))
    } catch { avisar(true) }
  }

  return (
    <>
      <p className="text-sm text-gris">Cuenta los días de calendario desde la apertura hasta el fin de cada envase. Del 1 al 2 transcurre un día.</p>
      <p className="text-sm text-gris">{fallo ? 'No se pudieron guardar las fechas en este dispositivo.' : claves.A
        ? 'Las fechas se guardan en este dispositivo para este par de productos. Puedes volver a esta opción para completarlas.'
        : 'Para conservar las fechas, identifica ambos productos con nombres y precios antes de registrarlas.'}</p>
      {(['A', 'B'] as const).map(lado => (
        <fieldset key={lado} className="min-w-0 space-y-2">
          <legend className="font-semibold">Envase {lado}</legend>
          {(['apertura', 'fin'] as const).map(campo => (
            <label className="block min-w-0 text-sm" key={campo}>
              {campo === 'apertura' ? 'Apertura' : 'Fin'} del envase {lado}
              <input className="control-rinde min-w-0 max-w-full" type="date" value={fechas[lado][campo]}
                onChange={e => anotar(lado, campo, e.target.value)} />
            </label>
          ))}
          <p className="text-sm">{dias[lado] ? dias[lado] + ' días de duración'
            : fechas[lado].apertura && fechas[lado].fin ? 'El fin debe ser posterior a la apertura.' : 'Completa ambas fechas.'}</p>
        </fieldset>
      ))}
      {dias.A && dias.B && resultado({ base: 'dias', A: String(dias.A), B: String(dias.B) })}
    </>
  )
}
