'use dom'

import { useLayoutEffect, useState } from 'react'
import type { DOMProps } from 'expo/dom'
import './archivo.generated.css'
import '../index.css'
import { useAceptacion } from '../features/legal/useAceptacion'
import { PrimeraVisita } from '../features/legal/Terminos'
import App from '../App'
import { SesionContext, type UsuarioRinde } from '../contextos/sesion'
import { supabase } from '../services/supabaseClient'
import { registrarToken } from '../services/tokenSesion'
import { registrarTransporte, type SolicitarNativo } from '../services/transporte'
import { registrarVibrador, type Toque } from '../services/vibracion'
import { EntornoExpo, type FotoExpo, type OrigenFoto } from '../contextos/entornoExpo'

interface Props {
  dom?: DOMProps
  online?: boolean
  usuario: UsuarioRinde | null
  obtenerToken: () => Promise<string | null>
  solicitar: SolicitarNativo
  tomarFoto: (origen?: OrigenFoto) => Promise<FotoExpo | null>
  /** Vibración nativa (expo-haptics); la vista web no la tiene. */
  vibrar?: (toque: Toque) => Promise<void>
  ingresar: () => Promise<void>
  salir: () => Promise<void>
  usaClerk: boolean
  /** Clerk ya respondió si hay sesión. Sin red puede no llegar a saberse. */
  sesionComprobada: boolean
  alAceptar?: () => Promise<void>
  /** Acción nativa: la app ya pintó y se puede quitar la portada con el logo. */
  alListo?: () => Promise<void>
}

export default function ContenidoNativo(props: Props) {
  const { aceptado, aceptar } = useAceptacion()
  const { alAceptar } = props
  useLayoutEffect(() => { if (aceptado) void alAceptar?.() }, [aceptado, alAceptar])
  const { obtenerToken, solicitar, usuario } = props
  const [listo, setListo] = useState(false)
  const [perfil, setPerfil] = useState<string | null>(null)
  const userId = usuario?.id
  const { vibrar } = props
  useLayoutEffect(() => {
    registrarVibrador(vibrar)
    return () => registrarVibrador()
  }, [vibrar])
  useLayoutEffect(() => {
    registrarToken(obtenerToken)
    registrarTransporte(solicitar)
    let activo = true
    queueMicrotask(() => { if (activo) setListo(true) })
    return () => { activo = false; registrarToken(null); registrarTransporte() }
  }, [obtenerToken, solicitar])

  useLayoutEffect(() => {
    if (!aceptado || !userId || !props.online || !supabase || perfil === userId) return
    let activo = true
    void Promise.resolve(supabase.from('profiles').upsert({ id: userId }, { onConflict: 'id', ignoreDuplicates: true }))
      .then(() => { if (activo) setPerfil(userId) }, () => { if (activo) setPerfil(userId) })
    return () => { activo = false }
  }, [aceptado, userId, perfil, props.online])

  // Avisa una sola vez, cuando la app ya está lista para verse.
  const { alListo } = props
  useLayoutEffect(() => {
    if (listo) void alListo?.()
  }, [listo, alListo])

  if (!listo) return null
  if (!aceptado) return <PrimeraVisita aceptar={aceptar} />
  return (
    <EntornoExpo.Provider value={{ online: props.online, tomarFoto: props.tomarFoto }}>
      <SesionContext.Provider value={{
        clerk: props.usaClerk, cargando: false, usuario, sinComprobar: !props.sesionComprobada, ingresoNativo: props.ingresar, salirNativo: props.salir,
      }}>
        <App />
      </SesionContext.Provider>
    </EntornoExpo.Provider>
  )
}
