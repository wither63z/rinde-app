import Play from 'lucide-react/icons/play'
import { useState } from 'react'
import { Encabezado } from './Encabezado'
import { VIDEOS, type VideoRinde } from './listaVideos'

/**
 * Entrada: un video corto · Proceso: muestra la portada y solo descarga el video cuando alguien lo pide
 * Salida: el reproductor del navegador, con sus controles y su sonido. Nada empieza solo.
 */
function Tarjeta({ video, activo, onVer }: { video: VideoRinde; activo: boolean; onVer: () => void }) {
  const ruta = `/landing/videos/${video.id}`
  return (
    <li className="w-[min(72vw,17rem)] shrink-0 snap-start md:w-auto">
      <div className="aspect-[9/16] overflow-hidden rounded-2xl bg-tinta">
        {activo ? (
          <video className="size-full" src={`${ruta}.mp4`} poster={`${ruta}.webp`} controls autoPlay playsInline aria-label={video.titulo} />
        ) : (
          <button type="button" onClick={onVer} aria-label={`Ver «${video.titulo}», ${video.segundos} segundos`} className="group relative block size-full">
            <img src={`${ruta}.webp`} alt="" width={540} height={960} loading="lazy" decoding="async" className="size-full object-cover" />
            <span aria-hidden="true" className="absolute bottom-4 left-4 inline-flex min-h-12 items-center gap-2 rounded-lg bg-white px-4 font-semibold text-tinta group-hover:bg-tinta group-hover:text-white">
              <Play size={20} fill="currentColor" /> Ver · {video.segundos} s
            </span>
          </button>
        )}
      </div>
      <h3 className="titular mt-4 text-2xl">{video.titulo}</h3>
      <p className="mt-1 text-gris">{video.texto}</p>
    </li>
  )
}

/** Cuatro videos en vertical. En el teléfono se deslizan de lado; se reproduce uno a la vez. */
export function Videos() {
  const [activo, setActivo] = useState<string | null>(null)
  return (
    <section aria-labelledby="videos" className="bg-white pb-14 md:pb-24">
      <div className="mx-auto max-w-7xl px-5">
        <Encabezado titulo="Míralo en video" id="videos" bajada="Tienen sonido y se entienden también sin él." />
        <ul data-aparece="" className="-mx-5 mt-10 flex snap-x scroll-px-5 gap-5 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:grid-cols-4 md:gap-6 md:overflow-visible md:px-0">
          {VIDEOS.map((v) => <Tarjeta key={v.id} video={v} activo={activo === v.id} onVer={() => setActivo(v.id)} />)}
        </ul>
      </div>
    </section>
  )
}
