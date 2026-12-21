import type { AvisoSlot, Slot } from './duelSlots'

interface Props {
  avisos: AvisoSlot[]
  conFoto: { A: boolean; B: boolean }
  onRepetir: (slot: Slot) => void
}

/** Qué producto y qué dato revisar tras una lectura incompleta; ofrece repetir la foto de ese espacio. */
export function AvisosLectura({ avisos, conFoto, onRepetir }: Props) {
  if (avisos.length === 0) return null
  return (
    <ul aria-live="polite" className="space-y-2">
      {avisos.map((a) => (
        <li key={a.mensaje} className="flex items-center justify-between gap-3 rounded-xl bg-[#fff4d6] [[data-theme=dark]_&]:bg-white p-3 text-sm font-medium text-aviso">
          <span>{a.mensaje}</span>
          {a.repetir && conFoto[a.slot] && (
            <button
              type="button"
              onClick={() => onRepetir(a.slot)}
              className="min-h-11 shrink-0 rounded-lg bg-white px-3 font-medium shadow-[0_0_0_1px_#e8cf8a]"
            >
              Repetir foto {a.slot}
            </button>
          )}
        </li>
      ))}
    </ul>
  )
}
