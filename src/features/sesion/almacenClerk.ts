import type { SignIn, SignOutButton, UserButton } from '@clerk/react'
import type { ComponentProps } from 'react'

/** Widget de Clerk que una pantalla pide y el nodo donde se pinta. */
export type Hueco = { nodo: HTMLElement } & (
  | { tipo: 'SignIn'; props: ComponentProps<typeof SignIn> }
  | { tipo: 'UserButton'; props: ComponentProps<typeof UserButton> }
  | { tipo: 'SignOutButton'; props: ComponentProps<typeof SignOutButton> }
)

export interface EstadoClerk {
  /** Alguien necesita Clerk: ya no vuelve a false. */
  activo: boolean
  /** El módulo no se pudo descargar (sin red). */
  fallo: boolean
  huecos: ReadonlyMap<string, Hueco>
}

/** Almacén externo (useSyncExternalStore): une los huecos de las pantallas con el árbol de Clerk, que se carga aparte. */
export function crearAlmacenClerk() {
  let estado: EstadoClerk = { activo: false, fallo: false, huecos: new Map() }
  const oyentes = new Set<() => void>()
  const cambiar = (parcial: Partial<EstadoClerk>) => {
    estado = { ...estado, ...parcial }
    for (const avisar of oyentes) avisar()
  }
  return {
    leer: () => estado,
    suscribir(avisar: () => void) {
      oyentes.add(avisar)
      return () => { oyentes.delete(avisar) }
    },
    marcarFallo() { cambiar({ fallo: true }) },
    /** Publicar un hueco ya pide Clerk. */
    poner(id: string, hueco: Hueco) { cambiar({ activo: true, huecos: new Map(estado.huecos).set(id, hueco) }) },
    quitar(id: string) {
      if (!estado.huecos.has(id)) return
      const huecos = new Map(estado.huecos)
      huecos.delete(id)
      cambiar({ huecos })
    },
  }
}

export const almacenClerk = crearAlmacenClerk()
