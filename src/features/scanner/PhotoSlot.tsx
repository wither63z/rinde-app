import Camera from 'lucide-react/icons/camera'
import Images from 'lucide-react/icons/images'
import { useEffect, useMemo, useState } from 'react'
import { useEntornoExpo, type OrigenFoto } from '../../contextos/entornoExpo'
import type { Slot } from './useDuelScan'
import { enfocarFoto, idFoto } from './focoFoto'

interface Props {
  slot: Slot
  file: File | null
  disabled?: boolean
  onChange: (file: File | null) => void
  /** Modo «una foto con ambos productos»: otra etiqueta, nombre accesible y forma apaisada. */
  juntos?: boolean
}

const GALERIA = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-borde bg-white px-3 text-sm font-semibold text-tinta'

/** Captura con la cámara de Expo en móvil y con el selector de imágenes en web. */
export function PhotoSlot({ slot, file, disabled, onChange, juntos = false }: Props) {
  const nombre = juntos ? 'de los dos productos juntos' : `del producto ${slot}`
  const id = idFoto(slot)
  const tomarFoto = useEntornoExpo()?.tomarFoto
  const [aviso, setAviso] = useState('')
  const [abriendo, setAbriendo] = useState(false)

  async function capturar(origen: OrigenFoto = 'camara') {
    setAviso('')
    setAbriendo(true)
    try {
      const imagen = await tomarFoto?.(origen)
      if (!imagen) return
      const bytes = Uint8Array.from(atob(imagen.base64), (char) => char.charCodeAt(0))
      onChange(new File([bytes], 'etiqueta.jpg', { type: imagen.mimeType }))
    } catch {
      setAviso(origen === 'galeria' ? 'No se pudo abrir la galería. Intenta otra vez o toma una foto.' : 'No se pudo abrir la cámara. Dale permiso a Rinde o elige una foto de la galería.')
    } finally {
      setAbriendo(false)
    }
  }
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file])
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview)
  }, [preview])

  return (
    <div className="flex flex-col gap-2">
      <label
        htmlFor={tomarFoto ? undefined : id}
        onClick={tomarFoto && !disabled && !abriendo ? () => void capturar() : undefined}
        className={`relative flex ${juntos ? 'aspect-[4/3] lg:aspect-[16/9]' : 'aspect-[3/4] lg:aspect-[4/3]'} cursor-pointer lg:hover:shadow-[inset_0_0_0_2px_var(--color-tinta)] flex-col items-center justify-center gap-2 overflow-hidden rounded-[20px] bg-white text-center transition-shadow duration-150 focus-within:ring-3 focus-within:ring-tinta ${file ? 'shadow-[0_8px_24px_rgb(19_35_63/.14)]' : 'shadow-[inset_0_0_0_2px_var(--color-borde)]'} ${disabled ? 'pointer-events-none opacity-60' : ''}`}
      >
        <span className="precio absolute top-2.5 left-2.5 z-[1] rounded-md bg-percha text-tinta px-2 py-1 text-sm">{juntos ? 'LOS DOS PRODUCTOS' : `PRODUCTO ${slot}`}</span>
        {preview ? (
          <img src={preview} alt={`Foto ${nombre}`} className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <>
            <span aria-hidden="true" className="grid size-14 place-items-center rounded-full bg-niebla text-tinta">
              <Camera size={26} strokeWidth={2.25} />
            </span>
            <span className="text-sm font-semibold text-gris">Tomar foto</span>
          </>
        )}
        {tomarFoto ? <button type="button" id={id} className="absolute inset-x-0 bottom-0 top-14 min-h-11 w-full" disabled={disabled || abriendo}
          aria-label={`Tomar foto ${nombre}`} onClick={(event) => { event.stopPropagation(); void capturar() }} /> : <input
          id={id}
          type="file"
          accept="image/*"
          capture="environment"
          aria-label={file ? `Cambiar foto ${nombre}` : `Tomar foto ${nombre}`}
          className="sr-only"
          disabled={disabled}
          onChange={(e) => onChange(e.target.files?.[0] ?? null)}
        />}
      </label>
      {!disabled && !file && (tomarFoto ? (
        <button type="button" data-tour="galeria" aria-label={`Elegir de la galería la foto ${nombre}`} disabled={abriendo} onClick={() => void capturar('galeria')} className={GALERIA}>
          <Images aria-hidden="true" size={18} /> Elegir de la galería
        </button>
      ) : (
        <label data-tour="galeria" className={`${GALERIA} cursor-pointer focus-within:ring-3 focus-within:ring-tinta`}>
          <Images aria-hidden="true" size={18} /> Elegir de la galería
          <input type="file" accept="image/*" aria-label={`Elegir de la galería la foto ${nombre}`} className="sr-only"
            onChange={(e) => onChange(e.target.files?.[0] ?? null)} />
        </label>
      ))}
      {aviso && <p role="alert" className="text-sm text-oferta">{aviso}</p>}
      {file && !disabled && (
        <button type="button" onClick={() => { onChange(null); enfocarFoto(slot) }} className="min-h-11 text-sm font-medium text-gris underline underline-offset-4">
          {juntos ? 'Quitar foto' : `Quitar foto ${slot}`}
        </button>
      )}
    </div>
  )
}
