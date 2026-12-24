import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { obtenerRepositorio } from '../../services/repositorio'
import { duenoActual } from '../../services/duenoSesion'
import type { PriceAlert, Scan } from '../../types/repositorio'
import { useSesion } from '../../contextos/sesion'

type Carga = 'cargando' | 'lista' | 'error'

export interface DatosInicio {
  /** Identifica el contexto de las lecturas; un resultado anterior no pertenece a otra cuenta. */
  sesion: string
  scans: Scan[]
  /** Alertas verificadas sin los ejemplos ficticios, para detectar reduflación. */
  alertas: PriceAlert[]
  alertasPulso: PriceAlert[]
  origenPulso: 'real' | 'prueba' | 'ejemplos'
  cargaScans: Carga
  cargaAlertas: Carga
  cargando: boolean
  recargar: () => Promise<void>
}

type Lecturas = Pick<DatosInicio, 'sesion' | 'scans' | 'alertas' | 'cargaScans' | 'cargaAlertas'>
const vacio = (sesion: string): Lecturas => ({
  sesion, scans: [], alertas: [], cargaScans: 'cargando', cargaAlertas: 'cargando',
})

/** Cada consulta publica su resultado sin esperar a la otra; solo la sesión y petición vigentes pueden publicarlo. */
export function useDatosInicio(): DatosInicio {
  const contexto = useSesion()
  const dueno = contexto.usuario?.id ?? (contexto.sinComprobar ? duenoActual() : null)
  const sesion = JSON.stringify([dueno, contexto.cargando])
  const [lecturas, setLecturas] = useState(() => vacio(sesion))
  const actual = lecturas.sesion === sesion ? lecturas : vacio(sesion)
  if (actual !== lecturas) setLecturas(actual)
  const vigente = useRef<{ sesion: string; peticion: number } | null>(null)

  // Antes de pintar una nueva cuenta: no dejar visibles datos de la anterior ni permitir que sus promesas escriban.
  useLayoutEffect(() => {
    const actual = { sesion, peticion: 0 }
    vigente.current = actual
    return () => { if (vigente.current === actual) vigente.current = null }
  }, [sesion])

  const recargar = useCallback(async () => {
    const actual = vigente.current
    if (!actual || actual.sesion !== sesion || contexto.cargando) return
    const peticion = ++actual.peticion
    const publicar = (cambio: Partial<Lecturas>) => {
      if (vigente.current !== actual || actual.peticion !== peticion) return
      // Comprobar también al aplicar el estado por si React encoló la actualización.
      setLecturas(previa => vigente.current === actual && actual.peticion === peticion
        ? { ...(previa.sesion === sesion ? previa : vacio(sesion)), ...cambio }
        : previa)
    }
    publicar({ cargaScans: 'cargando', cargaAlertas: 'cargando' })
    await Promise.all([
      Promise.resolve().then(() => obtenerRepositorio().listarEscaneos()).then(
        scans => publicar({ scans, cargaScans: 'lista' }),
        () => publicar({ scans: [], cargaScans: 'error' }),
      ),
      Promise.resolve().then(() => obtenerRepositorio().listarAlertas({ status: 'verificado' })).then(
        alertas => publicar({ alertas, cargaAlertas: 'lista' }),
        () => publicar({ alertas: [], cargaAlertas: 'error' }),
      ),
    ])
  }, [sesion, contexto.cargando])

  useEffect(() => { void recargar() }, [recargar])

  // Aunque aún no haya corrido el efecto, no devolver lecturas de otra cuenta.
  const esEjemplo = (a: PriceAlert) => /^demo-alert-[1-4]$/.test(a.id)
  const alertas = actual.alertas.filter(a => !esEjemplo(a))
  const mock = obtenerRepositorio().nombre === 'mock'
  const ejemplos = mock && alertas.length === 0 ? actual.alertas.filter(esEjemplo) : []
  const alertasPulso = ejemplos.length ? ejemplos : alertas
  return {
    ...actual, alertas, alertasPulso,
    origenPulso: ejemplos.length ? 'ejemplos' : mock ? 'prueba' : 'real',
    cargando: actual.cargaScans === 'cargando' || actual.cargaAlertas === 'cargando',
    recargar,
  }
}
