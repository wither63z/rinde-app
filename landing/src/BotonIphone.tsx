import { useId, useRef } from 'react'
import { ENLACES } from './config'

const PASOS = [
  <>Abre Rinde en <strong>Safari</strong> (el botón de abajo).</>,
  <>Toca <strong>Compartir</strong> (el cuadrito con la flecha hacia arriba).</>,
  <>Elige <strong>Añadir a pantalla de inicio</strong>.</>,
  <>Si aparece, activa <strong>Abrir como app web</strong>.</>,
  <>Toca <strong>Añadir</strong>. Rinde queda con su ícono, como una app.</>,
]

/**
 * «Instalar en iPhone»: mientras no haya app en TestFlight o App Store, abre una guía para
 * añadir Rinde desde Safari. Si ENLACES.iphone tiene una dirección, el botón lleva allí sin rediseñar nada.
 */
export function BotonIphone({ claro = false }: { claro?: boolean }) {
  const guia = useRef<HTMLDialogElement>(null)
  const titulo = useId()
  const etiqueta = claro ? 'Instalar en iPhone (pie de página)' : undefined
  const clase = `inline-flex min-h-12 items-center justify-center rounded-lg border-2 px-4 font-semibold whitespace-nowrap ${claro ? 'border-white text-white hover:bg-white/10 focus-visible:outline-percha' : 'border-tinta text-tinta hover:bg-niebla'}`
  if (ENLACES.iphone) return <a href={ENLACES.iphone} aria-label={etiqueta} className={clase}>Instalar en iPhone</a>
  return (
    <>
      <button type="button" aria-haspopup="dialog" onClick={() => guia.current?.showModal()} aria-label={etiqueta} className={clase}>
        Instalar en iPhone
      </button>
      <dialog ref={guia} aria-labelledby={titulo}
        className="fixed inset-0 m-auto max-h-[90dvh] w-[min(26rem,92vw)] overflow-y-auto rounded-2xl bg-white p-5 text-left text-tinta shadow-xl backdrop:bg-tinta/60">
        <h2 id={titulo} className="titular text-3xl">Rinde en tu iPhone</h2>
        <p className="mt-2 text-gris">Gratis y sin App Store. Funciona también sin internet después de abrirla una vez.</p>
        <ol className="my-5 list-decimal space-y-3 pl-5 text-base">
          {PASOS.map((p, i) => <li key={i}>{p}</li>)}
        </ol>
        <div className="flex flex-wrap gap-3">
          <a href={ENLACES.app} className="inline-flex min-h-12 flex-1 items-center justify-center rounded-lg bg-percha px-4 font-bold text-tinta">Abrir Rinde</a>
          <button type="button" onClick={() => guia.current?.close()} className="min-h-12 px-4 font-semibold underline">Cerrar</button>
        </div>
      </dialog>
    </>
  )
}
