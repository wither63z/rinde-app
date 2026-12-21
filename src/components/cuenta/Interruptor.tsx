/** Interruptor accesible (role="switch") con texto de apoyo; 44 px de alto mínimo. */
export function Interruptor({ id, etiqueta, ayuda, activo, onCambio }: {
  id: string; etiqueta: string; ayuda?: string; activo: boolean; onCambio: (v: boolean) => void
}) {
  return (
    <div className="flex min-h-11 items-center justify-between gap-3 py-1">
      <span className="min-w-0">
        <span id={`${id}-et`} className="block font-medium">{etiqueta}</span>
        {ayuda && <span id={`${id}-ay`} className="block text-sm text-gris">{ayuda}</span>}
      </span>
      <button id={id} type="button" role="switch" aria-checked={activo} aria-labelledby={`${id}-et`}
        aria-describedby={ayuda ? `${id}-ay` : undefined} onClick={() => onCambio(!activo)}
        className="grid min-h-11 shrink-0 place-items-center">
        <span aria-hidden="true" className={`relative h-7 w-12 shrink-0 rounded-full border-2 transition-colors ${activo ? 'border-rinde bg-rinde' : 'border-borde-control bg-niebla'}`}>
          <span className={`absolute top-0.5 left-0.5 size-5 rounded-full transition-transform ${activo ? 'translate-x-5 bg-white' : 'bg-gris'}`} />
        </span>
        <span className="sr-only">{activo ? 'Activado' : 'Desactivado'}</span>
      </button>
    </div>
  )
}

/** Grupo de opciones tipo segmento (radio) para 2–3 valores cortos. */
export function Segmento<T extends string | number>({ nombre, leyenda, opciones, valor, onCambio }: {
  nombre: string; leyenda: string; opciones: readonly (readonly [T, string])[]; valor: T; onCambio: (v: T) => void
}) {
  return (
    <fieldset>
      <legend className="text-sm font-medium">{leyenda}</legend>
      <div className="mt-1 grid gap-1 rounded-xl bg-niebla p-1" style={{ gridTemplateColumns: `repeat(${opciones.length}, minmax(0, 1fr))` }}>
        {opciones.map(([v, texto]) => (
          <label key={String(v)} className={`flex min-h-11 cursor-pointer items-center justify-center rounded-lg px-2 text-center text-sm font-semibold has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-tinta ${valor === v ? 'bg-tinta text-white' : 'text-tinta'}`}>
            <input type="radio" name={nombre} className="sr-only" checked={valor === v} onChange={() => onCambio(v)} />
            {texto}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
