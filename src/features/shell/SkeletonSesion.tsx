import { Barra, Campo, Panel } from './Skeleton'

const pulso = 'motion-safe:animate-pulse'

/** Formulario de Clerk (SignIn): título, botón social, separador, correo, Continuar y pie. */
export function SkeletonIngreso({ etiqueta }: { etiqueta: string }) {
  return (
    <div role="status">
      <span className="sr-only">{etiqueta}</span>
      <div aria-hidden="true" className={`mx-auto w-full max-w-[25rem] space-y-5 rounded-2xl border border-borde bg-white p-8 ${pulso}`}>
        <div className="flex flex-col items-center gap-2"><Barra ancho="w-3/5" alto="h-5" /><Barra ancho="w-4/5" alto="h-3" /></div>
        <span className="block h-11 rounded-xl border border-borde-control" />
        <div className="flex items-center gap-3"><span className="h-px flex-1 bg-borde" /><Barra ancho="w-6" alto="h-3" /><span className="h-px flex-1 bg-borde" /></div>
        <Campo etiqueta="w-1/3" />
        <span className="block h-11 rounded-xl bg-tinta/25" />
        <div className="flex justify-center"><Barra ancho="w-1/2" alto="h-3" /></div>
      </div>
    </div>
  )
}

/** Tarjeta de perfil de Cuenta: avatar, nombre y correo, rol y Cerrar sesión. */
export function SkeletonPerfil() {
  return (
    <div role="status">
      <span className="sr-only">Cargando tu cuenta…</span>
      <Panel className={`space-y-4 ${pulso}`}>
        <div aria-hidden="true" className="flex items-center gap-3">
          <span className="size-12 shrink-0 rounded-full bg-borde/70" />
          <div className="min-w-0 flex-1 space-y-2"><Barra ancho="w-1/2" alto="h-5" /><Barra ancho="w-2/3" alto="h-3" /></div>
          <span className="h-6 w-16 shrink-0 rounded-md bg-niebla" />
        </div>
        <span aria-hidden="true" className="block h-11 w-40 rounded-xl border border-borde" />
      </Panel>
    </div>
  )
}

/** Historial del Radar: tarjetas de comparación con veredicto y dos filas de costo. */
export function SkeletonHistorial() {
  return (
    <div role="status" className="space-y-2">
      <span className="sr-only">Cargando Radar e historial…</span>
      {[0, 1].map((i) => (
        <div key={i} aria-hidden="true" className={`space-y-3 rounded-2xl border border-borde border-l-[6px] bg-white p-4 ${pulso}`}>
          <Barra ancho="w-3/4" alto="h-6" />
          {[0, 1].map((j) => <div key={j} className="flex justify-between gap-3"><Barra ancho="w-2/5" /><Barra ancho="w-1/4" /></div>)}
        </div>
      ))}
    </div>
  )
}
