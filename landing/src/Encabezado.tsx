/** Título de sección con una línea que explica para qué sirve. */
export function Encabezado({ titulo, bajada, id, oscuro = false }: { titulo: string; bajada: string; id: string; oscuro?: boolean }) {
  return (
    <div className="max-w-[44rem]">
      <h2 id={id} className="titular scroll-mt-8 text-[clamp(2.25rem,5vw,3.75rem)] text-balance">{titulo}</h2>
      <p className={`mt-4 text-lg ${oscuro ? 'text-white/85' : 'text-gris'}`}>{bajada}</p>
    </div>
  )
}
