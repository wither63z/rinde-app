import { configuracionPublica } from '../services/configPublica'
import { LimiteBloque } from '../components/LimiteBloque'
import { DocumentosCuenta } from '../features/legal/Terminos'
import { SignIn } from '@clerk/react'
import { leerCodigos } from '../services/codigosLocales'
import { useState } from 'react'
import { EstadoServicio } from '../components/EstadoServicio'
import { Presentacion } from '../components/PresentacionCuenta'
import { PerfilCuenta } from '../components/cuenta/PerfilCuenta'
import { TarjetaAyuda } from '../components/cuenta/TarjetaAyuda'
import { TarjetaApariencia } from '../components/cuenta/TarjetaApariencia'
import { TarjetaCompras } from '../components/cuenta/TarjetaCompras'
import { TarjetaDatos } from '../components/cuenta/TarjetaDatos'
import { aparienciaRinde } from '../features/sesion/apariencia'
import { useSesion } from '../contextos/sesion'
import { InvitacionSesion } from '../features/sesion/InvitacionSesion'
import { SkeletonIngreso, SkeletonPerfil } from '../components/SkeletonSesion'
import { historialCsv, historialJson } from '../lib/exportarHistorial'
import { descargarTexto } from '../services/descargas'
import { limpiarCacheLocal } from '../services/preferenciasLocal'
import { obtenerRepositorio } from '../services/repositorio'
import { contarEscaneosLocales } from '../services/repositorioMock'
import { supabase } from '../services/supabaseClient'
import { useAccount } from './useAccount'
import { usePreferencias } from './usePreferencias'

/** Arriba: perfil o ingreso (Clerk). Muestra lo que corresponde según el estado de la sesión. */
function BloqueSesion({ inspector }: { inspector: boolean }) {
  const { clerk, cargando, usuario, ingresoNativo, salirNativo } = useSesion()
  if (!clerk) {
    return (
      <section className="panel-rinde space-y-2">
        <h2 className="titular text-2xl">Usar sin cuenta</h2>
        <p className="text-gris">Puedes comparar sin cuenta. Tus compras se guardan en este dispositivo.</p>
      </section>
    )
  }
  if (cargando) return usuario ? <SkeletonPerfil /> : <SkeletonIngreso etiqueta="Cargando tu cuenta…" />
  if (usuario) return <PerfilCuenta usuario={usuario} inspector={inspector} salirNativo={salirNativo} />
  return (
    <div className="space-y-4">
      <Presentacion />
      <InvitacionSesion motivo="cuenta" />
      {ingresoNativo ? <button type="button" className="boton-rinde" onClick={() => void ingresoNativo()}>Iniciar sesión</button> :
        <SignIn routing="hash" withSignUp appearance={aparienciaRinde} />}
    </div>
  )
}

/** Cuenta: perfil y estado arriba, preferencias en el medio y datos abajo (todo local salvo la sesión). */
export function AccountPage({ conectado, online, iaLista, onAbrirRindi, onAbrirHistorial, repetir }: { repetir: () => void; conectado: boolean; online: boolean; iaLista: boolean; onAbrirRindi?: () => void; onAbrirHistorial?: () => void }) {
  const { clerk } = useSesion()
  const { isInspector } = useAccount(supabase)
  const { prefs, cambiar } = usePreferencias()
  const [mensaje, setMensaje] = useState<string | null>(null)

  const [comparaciones, contar] = useState(contarEscaneosLocales)

  async function exportar(formato: 'json' | 'csv') {
    try {
      const scans = await obtenerRepositorio().listarEscaneos()
      const fecha = new Date()
      const nombre = `rinde-historial-${fecha.toISOString().slice(0, 10)}.${formato}`
      if (formato === 'csv') descargarTexto(nombre, historialCsv(scans), 'text/csv')
      else descargarTexto(nombre, historialJson(scans, fecha), 'application/json')
      setMensaje(`Historial exportado: ${scans.length} comparaciones.`)
    } catch (e) {
      setMensaje(e instanceof Error ? `No se pudo exportar: ${e.message}` : 'No se pudo exportar el historial.')
    }
  }

  function limpiar() {
    const n = limpiarCacheLocal()
    contar(0)
    setMensaje(n ? `Caché local limpia (${n} ${n === 1 ? 'dato' : 'datos'}).` : 'No había datos locales que limpiar.')
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
      {/* Dos columnas apiladas en PC (sin huecos); en móvil `contents` + order conserva: sesión → compras → apariencia → ayuda → técnico. */}
      <div className="contents lg:flex lg:flex-col lg:gap-6">
        <div className="order-1 min-w-0 space-y-3">
          {onAbrirHistorial && <button type="button" className="boton-rinde w-full" onClick={onAbrirHistorial}>Ver historial</button>}
          <LimiteBloque nombre="tu sesión"><BloqueSesion inspector={isInspector} /></LimiteBloque>
        </div>
        <div className="order-3 min-w-0"><LimiteBloque nombre="la apariencia"><TarjetaApariencia prefs={prefs} onCambio={cambiar} /></LimiteBloque></div>
        {onAbrirRindi && <div className="order-4 min-w-0"><LimiteBloque nombre="la ayuda"><TarjetaAyuda repetir={repetir} onAbrirRindi={onAbrirRindi} /></LimiteBloque></div>}
      </div>
      <div className="contents lg:flex lg:flex-col lg:gap-6">
        <div className="order-2 min-w-0"><LimiteBloque nombre="tus preferencias de compra"><TarjetaCompras prefs={prefs} onCambio={cambiar} /></LimiteBloque></div>
        <div className="order-5 min-w-0"><LimiteBloque nombre="el estado del servicio"><EstadoServicio comparaciones={comparaciones} codigos={leerCodigos().length} online={online} conectado={conectado} clerk={clerk} iaLista={iaLista} /></LimiteBloque></div>
      </div>
      <div className="order-6 lg:col-span-2"><LimiteBloque nombre="tus datos"><TarjetaDatos prefs={prefs} onCambio={cambiar} onExportar={(f) => void exportar(f)} onLimpiar={limpiar} mensaje={mensaje} /></LimiteBloque></div>
      <LimiteBloque nombre="los documentos"><DocumentosCuenta /></LimiteBloque>
      <p className="order-8 text-center text-sm text-gris lg:col-span-2">Rinde v{configuracionPublica.version}</p>
    </div>
  )
}
