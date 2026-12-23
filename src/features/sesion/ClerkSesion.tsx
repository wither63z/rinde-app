import { ClerkProvider, SignIn, SignOutButton, UserButton, useAuth, useUser } from '@clerk/react'
import { esMX } from '@clerk/localizations/es-MX'
import { useEffect, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import { supabase } from '../../services/supabaseClient'
import { registrarToken } from '../../services/tokenSesion'
import { almacenClerk, type Hueco } from './almacenClerk'
import { aparienciaRinde } from './apariencia'
import { CLERK_KEY, type EstadoSesion } from '../../contextos/sesion'

type AlCambiar = (estado: EstadoSesion) => void

/** Traduce la sesión de Clerk al contexto de Rinde y registra el token para Supabase y el Worker. */
function Puente({ onEstado }: { onEstado: AlCambiar }) {
  const { isLoaded, user } = useUser()
  const { getToken } = useAuth()

  // Antes que onEstado: quien reaccione al usuario nuevo ya debe encontrar el token.
  useEffect(() => {
    registrarToken(user ? () => getToken() : null)
    return () => registrarToken(null)
  }, [user, getToken])

  useEffect(() => {
    onEstado({
      clerk: true,
      cargando: !isLoaded,
      usuario: user ? { id: user.id, email: user.primaryEmailAddress?.emailAddress ?? null, nombre: user.fullName } : null,
    })
  }, [isLoaded, user, onEstado])

  // Crea el perfil la primera vez (rol «usuario»; inspector solo desde el panel).
  const userId = user?.id
  useEffect(() => {
    if (!userId || !supabase) return
    void supabase.from('profiles').upsert({ id: userId }, { onConflict: 'id', ignoreDuplicates: true })
  }, [userId])

  return null
}

function Widget({ hueco }: { hueco: Hueco }) {
  if (hueco.tipo === 'SignIn') return <SignIn {...hueco.props} />
  if (hueco.tipo === 'UserButton') return <UserButton {...hueco.props} />
  return <SignOutButton {...hueco.props} />
}

function Portales() {
  const { huecos } = useSyncExternalStore(almacenClerk.suscribir, almacenClerk.leer, almacenClerk.leer)
  return [...huecos].map(([id, hueco]) => createPortal(<Widget hueco={hueco} />, hueco.nodo, id))
}

/** Todo lo que pesa de Clerk (cliente, idioma y widgets) en un módulo que solo se descarga si hace falta. */
export function ClerkSesion({ onEstado }: { onEstado: AlCambiar }) {
  return (
    <ClerkProvider publishableKey={CLERK_KEY} localization={esMX} appearance={aparienciaRinde} afterSignOutUrl="/"
      signInFallbackRedirectUrl="/app/" signUpFallbackRedirectUrl="/app/">
      <Puente onEstado={onEstado} />
      <Portales />
    </ClerkProvider>
  )
}
