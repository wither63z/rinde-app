import { Camera } from 'lucide-react'
import { useEffect, useMemo } from 'react'
import type { Slot } from './useDuelScan'
import { enfocarFoto, idFoto } from './focoFoto'

interface Props {
  slot: Slot
  file: File | null
  disabled?: boolean
  onChange: (file: File | null) => void
}

/** Botón de cámara/galería con vista previa. En Android (Capacitor) abre la cámara trasera. */
export function PhotoSlot({ slot, file, disabled, onChange }: Props) {
  const id = idFoto(slot)
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file])
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview)
  }, [preview])

  return (
    <div className="flex flex-col gap-2">
      <label
        htmlFor={id}
        className={`relative flex aspect-[3/4] cursor-pointer lg:aspect-[4/3] lg:hover:shadow-[inset_0_0_0_2px_var(--color-tinta)] flex-col items-center justify-center gap-2 overflow-hidden rounded-[20px] bg-white text-center transition-shadow duration-150 focus-within:ring-3 focus-within:ring-tinta ${file ? 'shadow-[0_8px_24px_rgb(19_35_63/.14)]' : 'shadow-[inset_0_0_0_2px_var(--color-borde)]'} ${disabled ? 'pointer-events-none opacity-60' : ''}`}
      >
        <span className="precio absolute top-2.5 left-2.5 z-[1] rounded-md bg-percha px-2 py-1 text-sm">PRODUCTO {slot}</span>
        {preview ? (
          <img src={preview} alt={`Foto del producto ${slot}`} className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <>
            <span aria-hidden="true" className="grid size-14 place-items-center rounded-full bg-niebla text-tinta">
              <Camera size={26} strokeWidth={2.25} />
            </span>
            <span className="text-sm font-semibold text-gris">Tomar foto</span>
          </>
        )}
        <input
          id={id}
          type="file"
          accept="image/*"
          capture="environment"
          aria-label={file ? `Cambiar foto del producto ${slot}` : `Tomar foto del producto ${slot}`}
          className="sr-only"
          disabled={disabled}
          onChange={(e) => onChange(e.target.files?.[0] ?? null)}
        />
      </label>
      {file && !disabled && (
        <button type="button" onClick={() => { onChange(null); enfocarFoto(slot) }} className="min-h-11 text-sm font-medium text-gris underline underline-offset-4">
          Quitar foto {slot}
        </button>
      )}
    </div>
  )
}
