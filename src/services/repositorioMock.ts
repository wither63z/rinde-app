import { limiteVerificacion } from '../lib/frescuraPrecio'
import { demoAlerts } from '../data/demoAlerts'
import { alertaGuardadaSchema, escaneoGuardadoSchema } from '../schemas/guardado.schemas'
import { configuracionPublica } from './configPublica'
import { duenoActual } from './duenoSesion'
import { almacen, leerJson, respaldar, soloValidos } from './almacenLocal'
import { nuevoId } from '../lib/nuevoId'
import { matchesSearch } from '../lib/normalizeText'
import {
  type AlertFilters,
  type NewAlert,
  type NewScan,
  type PriceAlert,
  type RepositorioRinde,
  type Scan,
} from '../types/repositorio'

/**
 * Adapter mock: datos ficticios en memoria, opcionalmente persistidos en localStorage.
 * Permite trabajar sin claves ni internet y es el respaldo offline del adapter Supabase.
 */

export const CLAVE_LOCAL = 'rinde:mock:v1'

const { mock, supabaseUrl, supabaseAnon } = configuracionPublica
const conCuentas = !mock && supabaseUrl !== '' && supabaseAnon !== ''

/** Con cuentas reales, cada una tiene su copia en el teléfono: sin red, nadie ve lo que guardó otra persona. */
export const claveLocal = (dueno = duenoActual()) => (conCuentas && dueno ? `${CLAVE_LOCAL}:${dueno}` : CLAVE_LOCAL)

interface Estado {
  scans: Scan[]
  alerts: PriceAlert[]
}

function cargar(persistir: boolean, clave: string): Estado {
  const datos = persistir ? leerJson(clave) : undefined
  if (datos === undefined) return { scans: [], alerts: [] }
  const { scans, alerts } = (datos ?? {}) as Partial<Record<keyof Estado, unknown>>
  const s = soloValidos(escaneoGuardadoSchema, scans)
  const a = soloValidos(alertaGuardadaSchema, alerts)
  if (s.descartados + a.descartados > 0) respaldar(clave)
  return { scans: s.validos, alerts: a.validos }
}

/** Cuántas comparaciones hay guardadas en este dispositivo (Cuenta → Estado del servicio). */
export const contarEscaneosLocales = () => cargar(true, claveLocal()).scans.length

export function crearRepositorioMock({ persistir = true, demo = false, clave = CLAVE_LOCAL } = {}): RepositorioRinde {
  const estado = cargar(persistir, clave)
  const examples = demo ? demoAlerts() : []
  const guardar = () => {
    if (persistir) almacen()?.setItem(clave, JSON.stringify(estado))
  }

  return {
    nombre: 'mock',

    async guardarEscaneo(scan: NewScan) {
      const previo = estado.scans.find((s) => s.id === scan.id)
      if (previo) return previo
      const nuevo: Scan = { ...scan, id: scan.id ?? nuevoId(), created_at: new Date().toISOString() }
      estado.scans.unshift(nuevo)
      guardar()
      return nuevo
    },

    async listarEscaneos() {
      return [...estado.scans]
    },

    async eliminarEscaneo(id: string) {
      const i = estado.scans.findIndex((s) => s.id === id)
      if (i < 0) throw new Error('Comparación no encontrada')
      estado.scans.splice(i, 1)
      guardar()
    },

    async reportarAlerta(alerta: NewAlert) {
      const previa = estado.alerts.find((a) => a.id === alerta.id)
      if (previa) return previa
      const nueva: PriceAlert = {
        ...alerta,
        id: alerta.id ?? nuevoId(),
        status: 'pendiente',
        created_at: new Date().toISOString(),
        verified_at: null,
      }
      estado.alerts.unshift(nueva)
      guardar()
      return nueva
    },

    async listarAlertas(filtros: AlertFilters = {}) {
      return [...estado.alerts, ...examples].filter(
        (a) =>
          (!filtros.status || a.status === filtros.status) &&
          (!filtros.category || a.category === filtros.category) &&
          matchesSearch(`${a.product_name} ${a.store_name ?? ''}`, filtros.query ?? ''),
      )
    },

    async eliminarAlertaPropia(id: string) {
      // Lo guardado en este dispositivo es propio; los ejemplos no están en la lista y no se pueden borrar.
      const i = estado.alerts.findIndex((a) => a.id === id && a.status === 'pendiente')
      if (i < 0) throw new Error('Reporte pendiente no encontrado')
      estado.alerts.splice(i, 1)
      guardar()
    },

    async verificarAlerta(id: string) {
      const alerta = estado.alerts.find((a) => a.id === id)
      if (!alerta) throw new Error('Alerta no encontrada')
      if (alerta.status === 'pendiente' && alerta.created_at < limiteVerificacion()) throw new Error('Reporte vencido: no se puede verificar')
      if (alerta.status === 'pendiente') {
        alerta.status = 'verificado'
        alerta.verified_at = new Date().toISOString()
        guardar()
      }
      return alerta
    },

    async subirFotoEtiqueta() {
      // La foto no se guarda: solo hace falta una ruta con la misma forma.
      return `mock/${nuevoId()}.jpg`
    },
  }
}
