import ChevronRight from 'lucide-react/icons/chevron-right'

const RECORRIDO = [
  ['Foto', 'Se envía cifrada y no se guarda en Rinde'],
  ['Lectura', 'Gemini devuelve precio y cantidad'],
  ['Validación', 'Un dato incompleto o absurdo no pasa'],
  ['Cálculo', 'En tu teléfono, con reglas fijas'],
] as const

const PILARES = [
  ['App instalable', 'Web, Android y iPhone comparten el mismo código y el mismo motor de cálculo.'],
  ['Primero sin conexión', 'La app queda guardada en el teléfono. Los duelos y reportes hechos sin red se envían al volver la señal.'],
  ['Cuentas aisladas', 'La base de datos aplica las reglas de acceso fila por fila: cada persona lee solo su historial.'],
  ['Límites de uso', 'Las claves de IA viven en el servidor, con un cupo por hora para cada cuenta.'],
] as const

/** Ficha técnica para evaluadores e inversores: el recorrido de un dato y los pilares de la arquitectura. */
export function SolidezTecnica() {
  return (
    <div className="mt-12 rounded-2xl bg-tinta p-6 text-white md:mt-16 md:p-10">
      <h3 className="titular text-3xl md:text-4xl">Solidez técnica</h3>
      <p className="mt-3 max-w-[60ch] text-white/85">Así viaja un dato, desde la etiqueta hasta el veredicto.</p>
      <ol className="mt-7 grid gap-3 md:grid-cols-4">
        {RECORRIDO.map(([paso, texto], i) => (
          <li key={paso} className="relative rounded-lg border border-white/50 p-4">
            <p className="titular text-2xl text-percha">{paso}</p>
            <p className="mt-1.5 text-white/90">{texto}</p>
            {i < RECORRIDO.length - 1 && (
              <ChevronRight aria-hidden="true" size={22} strokeWidth={3} className="absolute -bottom-4 left-1/2 z-10 -translate-x-1/2 rotate-90 rounded-full bg-tinta text-percha md:top-1/2 md:-right-4 md:bottom-auto md:left-auto md:translate-x-0 md:-translate-y-1/2 md:rotate-0" />
            )}
          </li>
        ))}
      </ol>
      <dl className="mt-10 grid gap-x-10 gap-y-7 md:grid-cols-2">
        {PILARES.map(([titulo, texto]) => (
          <div key={titulo} className="border-t border-white/30 pt-4">
            <dt className="text-xl font-bold">{titulo}</dt>
            <dd className="mt-1 text-white/85">{texto}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
