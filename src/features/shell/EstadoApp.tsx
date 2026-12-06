/** Punto de estado discreto: el usuario solo necesita saber si puede escanear. */
export function EstadoApp({ online, iaLista }: { online: boolean; iaLista: boolean }) {
  const [color, texto] = !online
    ? ['bg-amber-500', 'Sin conexión']
    : iaLista
      ? ['bg-rinde', 'Listo']
      : ['bg-gris', 'Solo manual']
  return (
    <p role="status" className="flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-sm font-medium shadow-[0_0_0_1px_var(--color-borde)]">
      <span aria-hidden="true" className={`size-2.5 rounded-full ${color}`} />
      {texto}
    </p>
  )
}
