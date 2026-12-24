import { configuracionPublica } from '../services/configPublica'
import { createContext, useContext } from 'react'

export interface UsuarioRinde {
  id: string
  email: string | null
  nombre: string | null
}

export interface EstadoSesion {
  /** true si hay clave de Clerk; sin ella la app trabaja como invitado (modo demo). */
  clerk: boolean
  cargando: boolean
  usuario: UsuarioRinde | null
  /** true si no se pudo comprobar quién es (sin red): «sin usuario» no significa invitado. */
  sinComprobar?: boolean
  ingresoNativo?: () => Promise<void>
  salirNativo?: () => Promise<void>
}

export const SesionContext = createContext<EstadoSesion>({ clerk: false, cargando: false, usuario: null })

export const useSesion = () => useContext(SesionContext)

export const CLERK_KEY = configuracionPublica.clerk
