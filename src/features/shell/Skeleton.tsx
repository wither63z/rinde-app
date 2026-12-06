/** Siluetas de carga (DESIGN.md): se ven mientras llegan datos; el texto para lectores va en `etiqueta`. */
function Barra({ ancho, alto = 'h-3.5' }: { ancho: string; alto?: string }) {
  return <span className={`block ${alto} ${ancho} rounded-full bg-borde/70`} />
}

export function SkeletonTarjeta() {
  return (
    <div aria-hidden="true" className="space-y-3 rounded-2xl bg-white p-4 shadow-[0_0_0_1px_var(--color-borde)] motion-safe:animate-pulse">
      <Barra ancho="w-1/3" alto="h-3" />
      <Barra ancho="w-4/5" alto="h-5" />
      <Barra ancho="w-1/2" />
    </div>
  )
}

export function SkeletonLista({ filas = 3, etiqueta }: { filas?: number; etiqueta: string }) {
  return (
    <div role="status" className="space-y-3">
      <span className="sr-only">{etiqueta}</span>
      {Array.from({ length: filas }, (_, i) => <SkeletonTarjeta key={i} />)}
    </div>
  )
}

/** Silueta de una pantalla completa (para pestañas que se cargan bajo demanda). */
export function SkeletonPantalla() {
  return (
    <div role="status" className="space-y-5">
      <span className="sr-only">Cargando sección…</span>
      <div aria-hidden="true" className="h-8 w-1/2 rounded-full bg-borde/70 motion-safe:animate-pulse" />
      <SkeletonTarjeta />
      <SkeletonTarjeta />
    </div>
  )
}
