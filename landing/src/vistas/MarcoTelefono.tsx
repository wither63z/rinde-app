import type { ReactNode } from 'react'

/** Pantalla de teléfono para las vistas previas del ecosistema. El contenido es una imagen: se describe con `descripcion`. */
export function MarcoTelefono({ titulo, descripcion, children }: { titulo: string; descripcion: string; children: ReactNode }) {
  return (
    <div role="img" aria-label={descripcion} className="mx-auto w-full max-w-[380px] rounded-[2rem] bg-tinta p-2.5 text-tinta shadow-[0_24px_48px_-20px_rgb(16_41_28/.5)]">
      <div aria-hidden="true" className="min-h-[30rem] rounded-[1.5rem] bg-niebla px-4 pt-5 pb-5">
        <p className="titular text-2xl">{titulo}</p>
        <div className="mt-4 space-y-3">{children}</div>
      </div>
    </div>
  )
}
