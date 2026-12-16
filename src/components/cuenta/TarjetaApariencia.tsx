import Palette from 'lucide-react/icons/palette'
import type { Apariencia, Preferencias } from '../../schemas/preferencias.schemas'
import { Interruptor, Segmento } from './Interruptor'

const OPCIONES: readonly (readonly [Apariencia, string])[] = [['claro', 'Claro'], ['oscuro', 'Oscuro'], ['sistema', 'Como el teléfono']]

/** Apariencia y accesibilidad: tema, texto grande, vibración y lugar de Rindi. Solo props. */
export function TarjetaApariencia({ prefs, onCambio }: { prefs: Preferencias; onCambio: (p: Partial<Preferencias>) => void }) {
  return (
    <section className="panel-rinde space-y-4" aria-labelledby="t-apariencia">
      <h2 id="t-apariencia" className="titular flex items-center gap-2 text-lg"><Palette aria-hidden="true" size={20} /> Apariencia y accesibilidad</h2>
      <Segmento nombre="apariencia" leyenda="Tema" opciones={OPCIONES} valor={prefs.apariencia} onCambio={(apariencia) => onCambio({ apariencia })} />
      <Interruptor id="texto-grande" etiqueta="Texto grande" ayuda="Agranda todos los textos para leer con comodidad."
        activo={prefs.textoGrande} onCambio={(textoGrande) => onCambio({ textoGrande })} />
      <Interruptor id="vibracion" etiqueta="Vibración al tocar" ayuda="El teléfono vibra un instante para confirmar que tocaste un botón."
        activo={prefs.vibracion} onCambio={(vibracion) => onCambio({ vibracion })} />
      <Interruptor id="rindi-en-barra" etiqueta="Rindi en la barra de abajo" ayuda="Si lo apagas, Rindi queda como un botón flotante sobre la pantalla."
        activo={prefs.rindiEnBarra} onCambio={(rindiEnBarra) => onCambio({ rindiEnBarra })} />
    </section>
  )
}
