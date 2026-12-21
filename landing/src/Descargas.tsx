import { BotonIphone } from './BotonIphone'
import { ENLACES, MOTIVO_SIN_APK } from './config'

const BASE = 'inline-flex min-h-12 items-center justify-center rounded-lg px-4 font-semibold whitespace-nowrap'

/** Los tres accesos a Rinde: una fila desde 640 px y apilados en el teléfono. Solo el navegador va relleno. */
export function Descargas({ pie = false }: { pie?: boolean }) {
  const motivo = pie ? 'motivo-apk-pie' : 'motivo-apk-inicio'
  return (
    <div className="flex flex-col gap-2">
      <div data-accesos className="grid gap-3 sm:flex">
        <a href={ENLACES.app} aria-label={pie ? 'Probar en el navegador (pie de página)' : undefined}
          className={`${BASE} bg-tinta text-white hover:bg-[#1f3560]`}>
          Probar en el navegador
        </a>
        {ENLACES.apk ? (
          <a href={ENLACES.apk} aria-label={pie ? 'Descargar APK Android (pie de página)' : undefined} className={`${BASE} border-2 border-tinta text-tinta hover:bg-white/60`}>
            Descargar APK Android
          </a>
        ) : (
          <button type="button" disabled aria-describedby={motivo}
            className={`${BASE} cursor-not-allowed border-2 border-dashed border-tinta text-tinta`}>
            APK Android: pronto
          </button>
        )}
        <BotonIphone pie={pie} />
      </div>
      {!ENLACES.apk && <p id={motivo} className="text-sm">{MOTIVO_SIN_APK}</p>}
    </div>
  )
}
