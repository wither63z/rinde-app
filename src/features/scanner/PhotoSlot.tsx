import { useEffect, useId, useMemo } from 'react'
import type { Slot } from './useDuelScan'

interface Props {
  slot: Slot
  file: File | null
  disabled?: boolean
  onChange: (file: File | null) => void
}

/** Botón de cámara/galería con vista previa. En Android (Capacitor) abre la cámara trasera. */
export function PhotoSlot({ slot, file, disabled, onChange }: Props) {
  const id = useId()
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file])
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview)
  }, [preview])

  return (
    <div className="flex flex-col gap-2">
      <label
        htmlFor={id}
        className={`relative flex aspect-[3/4] min-h-11 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed bg-white text-center focus-within:ring-2 focus-within:ring-rinde-ink ${file ? 'border-slate-300' : 'border-slate-400'} ${disabled ? 'pointer-events-none opacity-60' : ''}`}
      >
        {preview ? (
          <img src={preview} alt={`Foto del producto ${slot}`} className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <span className="px-2 text-sm text-slate-600">
            <span className="block text-3xl font-bold text-rinde-ink">{slot}</span>
            Tomar foto
          </span>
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
        <button type="button" onClick={() => onChange(null)} className="min-h-11 text-sm text-slate-600 underline">
          Quitar foto {slot}
        </button>
      )}
    </div>
  )
}
