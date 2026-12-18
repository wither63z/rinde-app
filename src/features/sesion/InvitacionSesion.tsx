import CloudUpload from 'lucide-react/icons/cloud-upload'

const MOTIVOS = {
  cuenta: 'Tu historial se guarda en este dispositivo. Inicia sesión si quieres respaldarlo en la nube, publicar en el Radar o leer más etiquetas con IA.',
  radar: 'Para publicar un reporte en el Radar necesitas una cuenta. Así los inspectores pueden revisarlo.',
} as const

/** Invitación a iniciar sesión, solo donde la cuenta aporta algo; nunca bloquea Escáner ni Manual. */
export function InvitacionSesion({ motivo, onIngresar }: { motivo: keyof typeof MOTIVOS; onIngresar?: () => void }) {
  return (
    <section className="panel-rinde flex items-start gap-3">
      <CloudUpload aria-hidden="true" size={22} className="mt-0.5 shrink-0 text-tinta" />
      <div className="space-y-3">
        <p className="text-gris">{MOTIVOS[motivo]}</p>
        {onIngresar && <button type="button" className="boton-rinde" onClick={onIngresar}>Iniciar sesión</button>}
      </div>
    </section>
  )
}
