import LoaderCircle from 'lucide-react/icons/loader-circle'
import { useEffect, useState } from 'react'
import type { VideoRinde } from './listaVideos'

/**
 * Entrada: video elegido · Proceso: lo descarga completo y lo entrega al reproductor desde la memoria
 * Salida: el video con sus controles, o un aviso para reintentar.
 * Safari de iPhone pide los videos por partes y el servidor solo los envía enteros: con la ruta directa no abren.
 */
export function Reproductor({ video }: { video: VideoRinde }) {
  const ruta = `/landing/videos/${video.id}`
  const [fuente, setFuente] = useState<string | null>(null)
  const [fallo, setFallo] = useState(false)
  const [intento, setIntento] = useState(0)

  useEffect(() => {
    const corte = new AbortController()
    let local = ''
    fetch(`${ruta}.mp4`, { signal: corte.signal })
      .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(`video ${r.status}`))))
      .then((datos) => {
        if (corte.signal.aborted) return
        local = URL.createObjectURL(new Blob([datos], { type: 'video/mp4' }))
        setFuente(local)
      })
      .catch(() => { if (!corte.signal.aborted) setFallo(true) })
    return () => {
      corte.abort()
      if (local) URL.revokeObjectURL(local)
    }
  }, [ruta, intento])

  if (fuente) return <video className="size-full" src={fuente} poster={`${ruta}.webp`} controls autoPlay playsInline aria-label={video.titulo} />
  return (
    <div className="relative size-full">
      <img src={`${ruta}.webp`} alt="" width={540} height={960} className="size-full object-cover" />
      <div role="status" className="absolute inset-x-4 bottom-4 rounded-lg bg-white px-4 py-3 font-semibold text-tinta">
        {fallo ? (
          <>
            <p>No se pudo cargar el video.</p>
            <button type="button" className="min-h-11 underline" onClick={() => { setFallo(false); setIntento((n) => n + 1) }}>Intentar otra vez</button>
          </>
        ) : (
          <p className="flex items-center gap-2"><LoaderCircle aria-hidden="true" size={20} className="motion-safe:animate-spin" /> Cargando video…</p>
        )}
      </div>
    </div>
  )
}
