import { EcosistemaTabs } from './EcosistemaTabs'
import { Encabezado } from './Encabezado'

export function Funciones() {
  return (
    <section aria-labelledby="ecosistema" className="bg-white py-14 md:py-24">
      <div className="mx-auto max-w-7xl px-5">
        <Encabezado titulo="Toda la compra en una sola app" bajada="Antes de salir, en el pasillo y al llegar a la caja." id="ecosistema" />
        <EcosistemaTabs />
        <p className="mt-8 text-sm text-gris">Productos, precios y alertas de ejemplo. La noticia del boletín es real.</p>
      </div>
    </section>
  )
}
