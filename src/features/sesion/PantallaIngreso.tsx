import { SignIn } from '@clerk/react'
import { Presentacion } from '../../components/PresentacionCuenta'
import { SkeletonTarjeta } from '../shell/Skeleton'
import { aparienciaRinde } from './apariencia'

/** Puerta de entrada a /app/: inicio de sesión o registro con Clerk, con la marca de Rinde. */
export function PantallaIngreso({ cargando }: { cargando: boolean }) {
  return (
    <div className="min-h-screen bg-niebla">
      <div className="mx-auto grid max-w-md gap-5 px-4 py-6 lg:max-w-5xl lg:grid-cols-2 lg:items-center lg:py-16">
        <div className="space-y-5">
          <a href="/" className="flex items-center gap-2">
            <img src="/icons/icono-192.png" alt="" width="36" height="36" className="size-9 rounded-lg" />
            <span className="titular text-2xl">Rinde</span>
          </a>
          <Presentacion />
        </div>
        <main className="min-w-0">
          <h1 className="sr-only">Ingresar a Rinde</h1>
          {cargando ? (
            <div role="status"><span className="sr-only">Cargando inicio de sesión…</span><SkeletonTarjeta /></div>
          ) : (
            <SignIn routing="hash" withSignUp appearance={aparienciaRinde} />
          )}
        </main>
      </div>
    </div>
  )
}
