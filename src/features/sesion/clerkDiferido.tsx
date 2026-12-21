import type { SignIn as SignInClerk, SignOutButton as SalirClerk, UserButton as UsuarioClerk } from '@clerk/react'
import { useId, useLayoutEffect, useRef, useSyncExternalStore, type ComponentProps } from 'react'
import { almacenClerk, type Hueco } from './almacenClerk'

/**
 * Sustituye a `@clerk/react` en src/pages y src/components (web): lo redirigen metro.config.js y vite.config.ts.
 * Cada widget deja un hueco vacío; ClerkSesion lo rellena con un portal cuando termina de cargar.
 */
type Pedido = Hueco extends infer H ? (H extends Hueco ? Omit<H, 'nodo'> : never) : never

function useHueco(pedido: Pedido) {
  const id = useId()
  const nodo = useRef<HTMLDivElement>(null)
  // Sin dependencias: las props (p. ej. el botón hijo) cambian en cada render de la pantalla.
  useLayoutEffect(() => {
    if (nodo.current) almacenClerk.poner(id, { ...pedido, nodo: nodo.current } as Hueco)
  })
  useLayoutEffect(() => () => almacenClerk.quitar(id), [id])
  return nodo
}

// Solo `fallo`: suscribirse a todo el almacén volvería a publicar el hueco en cada cambio, sin fin.
const leerFallo = () => almacenClerk.leer().fallo

export function SignIn(props: ComponentProps<typeof SignInClerk>) {
  const nodo = useHueco({ tipo: 'SignIn', props })
  const fallo = useSyncExternalStore(almacenClerk.suscribir, leerFallo, leerFallo)
  return (
    <>
      <div ref={nodo} />
      {fallo && (
        <div role="alert" className="panel-rinde space-y-3">
          <p>No se pudo cargar el inicio de sesión. Revisa tu conexión; el Escáner y el Manual siguen funcionando.</p>
          <button type="button" className="boton-rinde" onClick={() => window.location.reload()}>Volver a intentar</button>
        </div>
      )}
    </>
  )
}

export function UserButton(props: ComponentProps<typeof UsuarioClerk>) {
  return <div ref={useHueco({ tipo: 'UserButton', props })} className="size-12 shrink-0" />
}

export function SignOutButton(props: ComponentProps<typeof SalirClerk>) {
  return <div ref={useHueco({ tipo: 'SignOutButton', props })} className="contents" />
}
