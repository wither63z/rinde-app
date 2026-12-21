import { BotonIphone } from './BotonIphone'
import { ENLACES, MOTIVO_SIN_APK } from './config'

const BASE = 'inline-flex min-h-12 items-center justify-center rounded-lg px-4 font-semibold whitespace-nowrap'

/** Los tres accesos a Rinde: una fila desde 640 px y apilados en el teléfono. Solo el navegador va relleno. */
export function Descargas({ claro = false }: { claro?: boolean }) {
  const motivo = claro ? 'motivo-apk-pie' : 'motivo-apk-inicio'
  const secundario = claro ? 'border-white text-white hover:bg-white/10 focus-visible:outline-percha' : 'border-tinta text-tinta hover:bg-niebla'
  return (
    <div className="flex flex-col gap-2">
      <div data-accesos className="grid gap-3 sm:flex">
        <a href={ENLACES.app} aria-label={claro ? 'Probar en el navegador (pie de página)' : undefined}
          className={`${BASE} ${claro ? 'bg-percha text-tinta hover:bg-[#ffe27a] focus-visible:outline-percha' : 'bg-tinta text-white hover:bg-[#1f3560]'}`}>
          Probar en el navegador
        </a>
        {ENLACES.apk ? (
          <a href={ENLACES.apk} aria-label={claro ? 'Descargar APK Android (pie de página)' : undefined} className={`${BASE} border-2 ${secundario}`}>
            Descargar APK Android
          </a>
        ) : (
          <button type="button" disabled aria-describedby={motivo}
            className={`${BASE} cursor-not-allowed border-2 border-dashed ${claro ? 'border-white/70 text-white/85' : 'border-gris text-gris'}`}>
            APK Android: pronto
          </button>
        )}
        <BotonIphone claro={claro} />
      </div>
      {!ENLACES.apk && <p id={motivo} className={`text-sm ${claro ? 'text-white/80' : 'text-gris'}`}>{MOTIVO_SIN_APK}</p>}
    </div>
  )
}
