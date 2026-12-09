import { ClerkProvider, useAuth, useUser } from '@clerk/react'
import { esMX } from '@clerk/localizations/es-MX'
import { useEffect, useMemo, type ReactNode } from 'react'
import { supabase } from '../../services/supabaseClient'
import { registrarToken } from '../../services/tokenSesion'
import { aparienciaRinde } from './apariencia'
import { CLERK_KEY, SesionContext, type EstadoSesion } from './contexto'

/** Traduce la sesión de Clerk al contexto de Rinde y registra el token para Supabase y el Worker. */
function Puente({ children }: { children: ReactNode }) {
  const { isLoaded, user } = useUser()
  const { getToken } = useAuth()

  useEffect(() => {
    registrarToken(user ? () => getToken() : null)
    return () => registrarToken(null)
  }, [user, getToken])

  // Crea el perfil la primera vez (rol «usuario»; inspector solo desde el panel).
  const userId = user?.id
  useEffect(() => {
    if (!userId || !supabase) return
    void supabase.from('profiles').upsert({ id: userId }, { onConflict: 'id', ignoreDuplicates: true })
  }, [userId])

  const valor = useMemo<EstadoSesion>(() => ({
    clerk: true,
    cargando: !isLoaded,
    usuario: user ? { id: user.id, email: user.primaryEmailAddress?.emailAddress ?? null, nombre: user.fullName } : null,
  }), [isLoaded, user])

  return <SesionContext.Provider value={valor}>{children}</SesionContext.Provider>
}

/** Entrada: la app · Proceso: Clerk si hay clave publicable; si no, invitado · Salida: contexto de sesión. */
export function ProveedorSesion({ children }: { children: ReactNode }) {
  if (!CLERK_KEY) return <>{children}</>
  return (
    <ClerkProvider publishableKey={CLERK_KEY} localization={esMX} appearance={aparienciaRinde} afterSignOutUrl="/"
      signInFallbackRedirectUrl="/app/" signUpFallbackRedirectUrl="/app/">
      <Puente>{children}</Puente>
    </ClerkProvider>
  )
}
