import RotateCcwSquare from 'lucide-react/icons/rotate-ccw-square'

/**
 * Aviso para teléfonos en horizontal; `.aviso-girar` (index.css) decide cuándo se ve.
 * No tapa la app: quien usa zoom o un soporte fijo puede seguir (WCAG 1.3.4).
 */
export function AvisoGirar() {
  return (
    <p className="aviso-girar sticky z-20 items-center gap-2 rounded-xl border border-aviso bg-aviso-fondo px-3 py-2 text-sm font-semibold text-aviso">
      <RotateCcwSquare aria-hidden="true" size={20} strokeWidth={2.25} className="shrink-0" /> Gira tu teléfono en vertical para usar Rinde
    </p>
  )
}
