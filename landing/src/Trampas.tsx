import { Encabezado } from './Encabezado'
import { PhoneDuel } from './PhoneDuel'

/** Demostración interactiva: tres engaños comunes de la percha con el motor real. */
export function Trampas() {
  return (
    <section aria-labelledby="trampas" className="bg-white py-14 md:py-24">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 lg:grid-cols-2 lg:gap-16">
        <Encabezado id="trampas" titulo="Descubre lo que la oferta no dice" bajada="Toca un ejemplo y mira cuál conviene." />
        <div data-aparece="derecha"><PhoneDuel /></div>
      </div>
    </section>
  )
}
