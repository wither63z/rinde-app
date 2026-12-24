import { useEffect, useMemo, useState, useSyncExternalStore, type ComponentType, type ReactNode } from 'react'
import { necesitaClerk } from '../../lib/sesionGuardada'
import { almacenClerk } from './almacenClerk'
import { CLERK_KEY, SesionContext, type EstadoSesion } from '../../contextos/sesion'

type Sesion = ComponentType<{ onEstado: (estado: EstadoSesion) => void }>

/**
 * Clerk va como hermano de la app, no como envoltorio: al llegar no remonta las pantallas ni pierde fotos en curso.
 * Se descarga al abrir solo si hay sesión guardada; si no, cuando una pantalla pide un widget (Cuenta).
 */
function SesionDiferida({ children }: { children: ReactNode }) {
  const { activo, fallo } = useSyncExternalStore(almacenClerk.suscribir, almacenClerk.leer, almacenClerk.leer)
  // Pista leída en el primer render, para mostrar «cargando» en vez de «invitado» a quien ya tiene sesión.
  const [alAbrir] = useState(() => necesitaClerk(document.cookie, window.location))
  const [Clerk, setClerk] = useState<Sesion | null>(null)
  const [estado, setEstado] = useState<EstadoSesion | null>(null)
  const pedido = activo || alAbrir

  useEffect(() => {
    if (!pedido) return
    let vigente = true
    void import('./ClerkSesion').then(
      (m) => { if (vigente) setClerk(() => m.ClerkSesion) },
      () => { if (vigente) almacenClerk.marcarFallo() },
    )
    return () => { vigente = false }
  }, [pedido])

  const valor = useMemo<EstadoSesion>(
    () => estado ?? { clerk: true, cargando: pedido && !fallo, usuario: null, sinComprobar: fallo },
    [estado, pedido, fallo],
  )
  return (
    <SesionContext.Provider value={valor}>
      {children}
      {Clerk && <Clerk onEstado={setEstado} />}
    </SesionContext.Provider>
  )
}

/** Entrada: la app · Proceso: Clerk bajo demanda si hay clave publicable; si no, invitado · Salida: contexto de sesión. */
export function ProveedorSesion({ children }: { children: ReactNode }) {
  return CLERK_KEY ? <SesionDiferida>{children}</SesionDiferida> : <>{children}</>
}
