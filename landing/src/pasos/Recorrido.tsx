import { useEffect, useRef, useState, type ReactNode } from 'react'
import { PANTALLAS } from './Pantallas'

const PASOS = [
  ['Toma una foto', 'De los dos productos con su precio.'],
  ['Revisa los datos', 'Rinde lee precio y cantidad. Tú confirmas.'],
  ['Elige el que rinde más', 'Ves cuál conviene y cuánto ahorras.'],
] as const

function Telefono({ children }: { children: ReactNode }) {
  return (
    <div aria-hidden="true" className="mx-auto w-full max-w-[340px] rounded-[2.6rem] bg-tinta p-2.5 shadow-[0_32px_64px_-24px_rgb(19_35_63/.55)]">
      <div className="relative h-[29.5rem] lg:h-[37rem] lg:max-h-[78svh] lg:min-h-[33rem] overflow-hidden rounded-[2rem]">{children}</div>
    </div>
  )
}

/** Desde 1024 px el teléfono queda fijo y cambia con el paso que se lee; en pantallas menores cada paso lleva su pantalla. */
export function Recorrido() {
  const [activo, setActivo] = useState(0)
  const pasos = useRef<(HTMLLIElement | null)[]>([])

  useEffect(() => {
    const observador = new IntersectionObserver((entradas) => {
      for (const e of entradas) if (e.isIntersecting) setActivo(pasos.current.indexOf(e.target as HTMLLIElement))
    }, { rootMargin: '-50% 0px -50% 0px' })
    for (const li of pasos.current) if (li) observador.observe(li)
    return () => observador.disconnect()
  }, [])

  return (
    <div className="mt-10 grid gap-16 lg:mt-0 lg:grid-cols-2">
      <ol className="space-y-16 lg:space-y-0">
        {PASOS.map(([titulo, texto], i) => {
          const Pantalla = PANTALLAS[i]
          return (
            <li key={titulo} ref={(el) => { pasos.current[i] = el }} className="flex flex-col justify-center lg:min-h-[78vh]">
              <span aria-hidden="true" className={`precio grid size-20 place-items-center rounded-2xl bg-principal text-6xl text-white transition-transform duration-300 motion-reduce:transition-none lg:size-28 lg:text-8xl ${i === activo ? 'lg:-rotate-3' : 'lg:scale-75'}`}>{i + 1}</span>
              <h3 className="titular mt-6 text-5xl text-balance lg:text-7xl">{titulo}</h3>
              <p className="mt-4 max-w-[30ch] text-xl text-gris">{texto}</p>
              {Pantalla && <div data-aparece="" className="mt-7 lg:hidden"><Telefono><Pantalla /></Telefono></div>}
            </li>
          )
        })}
      </ol>
      <div className="hidden lg:block">
        <div className="sticky top-[8vh]">
          <Telefono>
            {PANTALLAS.map((Pantalla, i) => (
              <div key={i} className={`absolute inset-0 transition-[opacity,translate] duration-500 motion-reduce:transition-none ${i === activo ? 'opacity-100' : `opacity-0 ${i > activo ? 'translate-y-8' : '-translate-y-8'}`}`}><Pantalla /></div>
            ))}
          </Telefono>
        </div>
      </div>
    </div>
  )
}
