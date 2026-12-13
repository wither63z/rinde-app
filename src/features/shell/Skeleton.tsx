/**
 * Siluetas de carga (DESIGN.md). Usan las mismas medidas que la pantalla real (paneles p-4,
 * controles h-11, rejillas por breakpoint) para que al cargar nada salte de lugar.
 */
const pulso = 'motion-safe:animate-pulse'

export function Barra({ ancho, alto = 'h-3.5', className = '' }: { ancho: string; alto?: string; className?: string }) {
  return <span className={`block ${alto} ${ancho} rounded-full bg-borde/70 ${className}`} />
}

/** Un control de formulario: etiqueta corta + caja de 44 px (h-11). */
export function Campo({ ancho = 'w-full', etiqueta = 'w-1/3' }: { ancho?: string; etiqueta?: string }) {
  return (
    <span className={`block min-w-0 space-y-1.5 ${ancho}`}>
      <Barra ancho={etiqueta} alto="h-3" />
      <span className="block h-11 w-full rounded-xl border border-borde-control bg-white" />
    </span>
  )
}

/** Contenedor con la misma caja que `panel-rinde`. */
export function Panel({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-borde bg-white p-4 ${className}`}>{children}</div>
}

export function SkeletonTarjeta() {
  return (
    <div aria-hidden="true" className={`space-y-3 rounded-2xl bg-white p-4 shadow-[0_0_0_1px_var(--color-borde)] ${pulso}`}>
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

/** Resultado del duelo mientras Gemini lee: veredicto, dos productos lado a lado y acciones. */
export function SkeletonResultado() {
  return (
    <div aria-hidden="true" className={`space-y-3 ${pulso}`}>
      <div className="rounded-2xl border-l-[6px] border-borde bg-white p-4"><Barra ancho="w-4/5" alto="h-7" /></div>
      <div className="grid grid-cols-2 gap-2">
        {[0, 1].map((i) => (
          <div key={i} className="space-y-2 rounded-2xl bg-white p-3 shadow-[0_0_0_1px_var(--color-borde)]">
            <Barra ancho="w-1/2" alto="h-3" />
            <Barra ancho="w-4/5" alto="h-4" />
            <Barra ancho="w-full" alto="h-4" />
          </div>
        ))}
      </div>
      <Panel><Barra ancho="w-1/2" alto="h-5" className="my-3" /></Panel>
      <div className="grid grid-cols-[1fr_auto] items-end gap-2">
        <Campo etiqueta="w-1/4" />
        <span className="block h-12 w-40 rounded-xl bg-borde/70" />
      </div>
    </div>
  )
}
