import type { AvisoSlot, Slot } from './duelSlots'

interface Props {
  juntos: boolean
  avisos: AvisoSlot[]
  conFoto: { A: boolean; B: boolean }
  onRepetir: (slot: Slot) => void
}

/** Qué producto y qué dato revisar tras una lectura incompleta; ofrece repetir la foto de ese espacio. */
export function AvisosLectura({ juntos, avisos, conFoto, onRepetir }: Props) {
  if (avisos.length === 0) return null
  const primeraRepetible = avisos.find((aviso) => aviso.repetir)
  return (
    <ul aria-live="polite" className="space-y-2">
      {avisos.map((a) => (
        <li key={a.mensaje} className="flex items-center justify-between gap-3 rounded-xl bg-aviso-fondo p-3 text-sm font-medium text-aviso">
          <span>{a.mensaje}</span>
          {(juntos ? a === primeraRepetible : a.repetir && conFoto[a.slot]) && (
            <button
              type="button"
              onClick={() => onRepetir(juntos ? 'A' : a.slot)}
              className="min-h-11 shrink-0 rounded-lg bg-white px-3 font-medium shadow-[0_0_0_1px_var(--color-aviso)]"
            >
              Repetir foto {juntos ? 'conjunta' : a.slot}
            </button>
          )}
        </li>
      ))}
    </ul>
  )
}
