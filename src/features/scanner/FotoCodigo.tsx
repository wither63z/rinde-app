import Camera from 'lucide-react/icons/camera'
import { useEffect, useRef, useState } from 'react'
import { useEntornoExpo } from '../../contextos/entornoExpo'
import { hayEscaneoEnVivo, hayLectorNativo, iniciarEscaneoEnVivo, leerCodigoDeFoto } from '../../services/lectorBarras'

import { vibrar } from '../../services/vibracion'

/** Botón para fotografiar el código (solo si el navegador trae BarcodeDetector). Devuelve los dígitos. */
export function FotoCodigo({ onCodigo }: { onCodigo: (codigo: string) => void }) {
  const tomarFoto = useEntornoExpo()?.tomarFoto
  const [aviso, setAviso] = useState('')
  const [enVivo, abrir] = useState(false)
  if (!hayLectorNativo()) return <p className="text-sm text-gris">Este navegador no lee códigos con la cámara. Escribe los números de debajo de las barras.</p>

  async function procesar(foto: Blob | null) {
    setAviso('')
    if (!foto) return
    const codigo = await leerCodigoDeFoto(foto)
    if (codigo) onCodigo(codigo)
    else setAviso('No se encontró un código en la foto. Acércate a las barras o escríbelo.')
  }
  async function conExpo() {
    try {
      const img = await tomarFoto?.()
      if (img) await procesar(new Blob([Uint8Array.from(atob(img.base64), (c) => c.charCodeAt(0))], { type: img.mimeType }))
    } catch {
      setAviso('No se pudo abrir la cámara. Dale permiso a Rinde o escribe los números del código.')
    }
  }

  const clase = 'inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-tinta px-4 font-semibold text-white'
  return (
    <div className="space-y-2">
      {hayEscaneoEnVivo() && !enVivo && (
        <button type="button" className={clase} onClick={() => { setAviso(''); abrir(true) }}>Escanear en vivo</button>
      )}
      {enVivo && <VisorCodigoVivo onCerrar={() => abrir(false)} onError={() => {
        abrir(false)
        setAviso('No se pudo usar la cámara. Puedes elegir una foto o escribir los números.')
      }} onCodigo={codigo => { abrir(false); vibrar('exito'); onCodigo(codigo) }} />}
      {tomarFoto
        ? <button type="button" className={clase} onClick={() => void conExpo()}><Camera aria-hidden="true" size={18} /> Fotografiar el código</button>
        : <label className={clase}><Camera aria-hidden="true" size={18} /> Fotografiar el código
            <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={(e) => void procesar(e.target.files?.[0] ?? null)} />
          </label>}
      {aviso && <p role="alert" className="text-sm text-oferta">{aviso}</p>}
    </div>
  )
}

function VisorCodigoVivo({ onCerrar, onError, onCodigo }: {
  onCerrar: () => void; onError: () => void; onCodigo: (codigo: string) => void
}) {
  const video = useRef<HTMLVideoElement>(null)
  const eventos = useRef({ onError, onCodigo })
  useEffect(() => { eventos.current = { onError, onCodigo } }, [onError, onCodigo])
  useEffect(() => {
    if (!video.current) return
    const detener = iniciarEscaneoEnVivo(
      video.current,
      codigo => { detener(); eventos.current.onCodigo(codigo) },
      () => eventos.current.onError(),
    )
    const alOcultar = () => {
      if (document.hidden) { detener(); eventos.current.onError() }
    }
    document.addEventListener('visibilitychange', alOcultar)
    return () => { document.removeEventListener('visibilitychange', alOcultar); detener() }
  }, [])
  return (
    <div className="space-y-2">
      <div className="relative aspect-video overflow-hidden rounded-xl bg-tinta">
        <video ref={video} muted playsInline aria-label="Vista previa de la cámara" className="size-full object-cover" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-[12%] inset-y-[28%] rounded-lg border-2 border-acento-tinta" />
      </div>
      <p className="text-sm text-gris">Alinea el código dentro del marco.</p>
      <button type="button" className="min-h-11 rounded-xl border border-borde-control px-4 font-semibold" onClick={onCerrar}>Cerrar cámara</button>
    </div>
  )
}
