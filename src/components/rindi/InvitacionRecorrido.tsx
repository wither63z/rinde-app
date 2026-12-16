import Mapa from 'lucide-react/icons/map'
import { useState } from 'react'

/** Lo primero en Rindi: invitación al recorrido con confirmación para no empezarlo por accidente. Solo props. */
export function InvitacionRecorrido({ onEmpezar }: { onEmpezar: () => void }) {
  const [confirmar, setConfirmar] = useState(false)
  return (
    <section aria-labelledby="t-recorrido" className="rounded-2xl border-2 border-tinta bg-percha p-5">
      <h3 id="t-recorrido" className="titular flex items-center gap-2 text-2xl"><Mapa aria-hidden="true" size={24} /> Aprende Rinde en 1 minuto</h3>
      <p className="mt-1">Te muestro cada parte de la app en 6 pasos cortos. Puedes salir cuando quieras.</p>
      {confirmar ? (
        <div role="group" aria-label="Confirmar recorrido" className="mt-4 grid grid-cols-2 gap-2">
          <button type="button" onClick={() => setConfirmar(false)} className="min-h-12 rounded-xl border-2 border-tinta bg-white font-semibold">Ahora no</button>
          <button type="button" onClick={onEmpezar} autoFocus className="min-h-12 rounded-xl bg-tinta font-bold text-white">Sí, empezar</button>
        </div>
      ) : (
        <button type="button" onClick={() => setConfirmar(true)} className="mt-4 min-h-12 w-full rounded-xl bg-tinta px-5 font-bold text-white">
          Empezar el recorrido
        </button>
      )}
    </section>
  )
}
