import { EcosistemaTabs } from './EcosistemaTabs'
import { Encabezado } from './Encabezado'

export function Funciones() {
  return (
    <section aria-labelledby="ecosistema" className="bg-niebla py-14 md:py-24">
      <div className="mx-auto max-w-7xl px-5">
        <Encabezado titulo="Toda la compra en una sola app" id="ecosistema" />
        <EcosistemaTabs />
        <p className="mt-8 text-sm text-gris">Datos de ejemplo. La noticia del boletín es real.</p>
      </div>
    </section>
  )
}
