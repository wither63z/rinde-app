import { Barra, Campo, Panel, pulso } from '../../components/Skeleton'

/** Pantallas que se cargan bajo demanda (React.lazy). */
export type PantallaDiferida = 'escaner' | 'manual' | 'radar' | 'rindi' | 'cuenta'

const Titulo = ({ ancho = 'w-1/2 sm:w-64' }: { ancho?: string }) => <Barra ancho={ancho} alto="h-8" />

/** Manual: título con 2 botones, dos productos (1 columna en móvil, 2 desde md) y guardado. */
function Manual() {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Titulo />
        <div className="flex gap-2"><span className="h-11 w-32 rounded-xl border border-borde bg-white" /><span className="h-11 w-24 rounded-xl" /></div>
      </div>
      <Barra ancho="w-3/4 sm:w-72" alto="h-11" />
      <div className="grid gap-4 md:grid-cols-2">
        {[0, 1].map((i) => (
          <Panel key={i} className="space-y-3">
            <div className="flex items-center justify-between"><span className="h-7 w-24 rounded-md bg-percha/50" /><Barra ancho="w-28" /></div>
            <Campo etiqueta="w-1/5" />
            <div className="grid grid-cols-2 gap-3"><Campo etiqueta="w-2/3" /><Campo etiqueta="w-1/2" /></div>
            <Barra ancho="w-full" alto="h-5" />
            <div className="grid grid-cols-3 gap-2">{Array.from({ length: 9 }, (_, i) => i).map(n => <Barra key={n} ancho="w-full" alto="h-11" />)}</div>
            <div className="grid grid-cols-2 gap-3"><Campo etiqueta="w-2/3" /><Campo etiqueta="w-2/3" /></div>
            <Campo etiqueta="w-2/3" />
            <span className="block h-[3.25rem] rounded-xl bg-niebla" />
          </Panel>
        ))}
      </div>
      <Panel className="space-y-3">
        <Campo etiqueta="w-2/5 sm:w-36" />
        <Barra ancho="w-full sm:w-3/4" alto="h-8" />
      </Panel>
      <Panel className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
        <Campo etiqueta="w-1/3" />
        <span className="block h-12 rounded-xl bg-borde/70 sm:w-52" />
      </Panel>
    </>
  )
}

/** Radar: resumen de la semana, buscador y lista de comparaciones. */
function Radar() {
  return (
    <>
      <Titulo ancho="w-2/5 sm:w-48" />
      <Barra ancho="w-3/4" />
      <div className="space-y-2">
        <Barra ancho="w-40" alto="h-5" />
        <div className="divide-y divide-borde rounded-2xl border border-borde bg-white">
          {[0, 1, 2].map((i) => <div key={i} className="space-y-2 p-3"><Barra ancho="w-1/2" /><Barra ancho="w-4/5" alto="h-3" /></div>)}
        </div>
      </div>
      <Campo etiqueta="w-1/3" />
      <div className="grid gap-3 sm:grid-cols-2">
        {[0, 1, 2, 3].map((i) => <Panel key={i} className="space-y-2"><Barra ancho="w-2/3" /><Barra ancho="w-1/3" alto="h-5" /></Panel>)}
      </div>
    </>
  )
}

/** Cuenta: presentación, tarjeta de perfil y acciones. */
function Cuenta() {
  return (
    <div className="mx-auto w-full max-w-lg space-y-4">
      <Panel className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="size-12 shrink-0 rounded-full bg-borde/70" />
          <div className="min-w-0 flex-1 space-y-2"><Barra ancho="w-1/2" alto="h-5" /><Barra ancho="w-2/3" alto="h-3" /></div>
          <span className="h-6 w-16 rounded-md bg-niebla" />
        </div>
        {[0, 1, 2].map((i) => <div key={i} className="flex items-center gap-3"><span className="size-5 rounded-md bg-borde/70" /><Barra ancho="w-3/4" /></div>)}
      </Panel>
      <span className="block h-12 rounded-xl bg-borde/70" />
    </div>
  )
}

/** Escáner: guía, una foto apaisada con ambos productos, cambio de modo, Comparar y bloques de inicio. */
function Escaner() {
  return (
    <>
      <div className="space-y-2"><Titulo ancho="w-3/5 sm:w-72" /><Barra ancho="w-4/5" /></div>
      <div className="grid grid-cols-3 gap-2">{[0, 1, 2].map((i) => <span key={i} className="block h-16 rounded-xl bg-white shadow-[inset_0_0_0_1px_var(--color-borde)]" />)}</div>
      <span className="block aspect-[4/3] rounded-[20px] bg-white shadow-[inset_0_0_0_2px_var(--color-borde)] lg:aspect-[16/9]" />
      <span className="block h-11 rounded-xl border border-borde bg-white" />
      <span className="block h-13 rounded-xl bg-borde/70" />
      <span className="block h-11 rounded-xl border border-borde bg-white" />
      <div className="grid gap-3 sm:grid-cols-2">
        {[0, 1].map((i) => <Panel key={i} className="space-y-2"><Barra ancho="w-1/2" alto="h-5" /><Barra ancho="w-1/3" alto="h-8" /></Panel>)}
      </div>
    </>
  )
}

/** Rindi: encabezado con avatar, preguntas rápidas y consulta corta. */
function Rindi() {
  return (
    <>
      <div className="flex items-start gap-3"><span className="size-14 rounded-[28%] bg-percha/50" /><div className="flex-1 space-y-2"><Titulo ancho="w-24" /><Barra ancho="w-4/5" /></div></div>
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel className="space-y-3"><Barra ancho="w-1/3" alto="h-5" /><Campo etiqueta="w-1/2" /><div className="flex flex-wrap gap-2">{[0, 1, 2, 3].map((i) => <span key={i} className="h-11 w-40 rounded-full border border-borde" />)}</div></Panel>
        <Panel className="space-y-3"><Barra ancho="w-1/3" alto="h-5" /><span className="block h-24 rounded-xl border border-borde" /><span className="ml-auto block h-11 w-32 rounded-xl bg-percha/50" /></Panel>
      </div>
    </>
  )
}

const FORMAS: Record<PantallaDiferida, () => React.ReactNode> = { escaner: Escaner, manual: Manual, radar: Radar, rindi: Rindi, cuenta: Cuenta }
const NOMBRE: Record<PantallaDiferida, string> = { escaner: 'el escáner', manual: 'la comparación manual', radar: 'el Radar', rindi: 'Rindi', cuenta: 'tu cuenta' }

/** Silueta de la pestaña que se está cargando, con su forma real en móvil y escritorio. */
export function SkeletonPantalla({ pantalla = 'escaner' }: { pantalla?: PantallaDiferida }) {
  const Forma = FORMAS[pantalla]
  return (
    <div role="status">
      <span className="sr-only">Cargando {NOMBRE[pantalla]}…</span>
      <div aria-hidden="true" className={`space-y-4 ${pulso}`}><Forma /></div>
    </div>
  )
}
